"use client";

import React, { useCallback, useEffect, useRef, useId } from "react";
import { useIntersectionObserver } from "@uidotdev/usehooks";
import { useFullScreenScrollContext } from "./FullScreenScroll";
import type { SectionProps, SnapConfig } from "./types";

export const Section = React.forwardRef<HTMLElement, SectionProps>(
  (props, ref) => {
    const { children, snapconfig = {}, className = "", style, id, ...otherProps } = props as SectionProps & { snapconfig: SnapConfig };
    const { registerSection, unregisterSection, totalPages, currentPage, reducedMotion } = useFullScreenScrollContext();
    const sectionRef = useRef<HTMLElement | null>(null);
    const sectionId = useId();
    const mountedRef = useRef(false);

    const [observerRef, entry] = useIntersectionObserver({
      threshold: 0.85,
      root: null,
      rootMargin: "0px",
    });

    const combinedRef = useCallback((node: HTMLElement | null) => {
      sectionRef.current = node;
      if (ref) {
        if (typeof ref === "function") {
          ref(node);
        } else if (typeof ref === "object" && ref !== null) {
          (ref as React.MutableRefObject<HTMLElement | null>).current = node;
        }
      }
      if (observerRef) observerRef(node);
    }, [observerRef, ref]);

    useEffect(() => {
      mountedRef.current = true;
      const element = sectionRef.current;
      if (!element) return;

      element.setAttribute("data-visibility", entry?.isIntersecting ? "visible" : "hidden");
      if (snapconfig.target) {
        element.setAttribute("data-target", snapconfig.target);
      }
      element.setAttribute("data-section", "true");
      element.setAttribute("role", "group");
      element.setAttribute("aria-roledescription", "slide");
      element.setAttribute("aria-label", `Slide ${snapconfig.target || [...(element.parentElement?.querySelectorAll("[data-section]") || [])].indexOf(element) + 1} of ${totalPages}`);

      registerSection(element, snapconfig);

      return () => {
        if (mountedRef.current) {
          unregisterSection(element);
        }
      };
    }, [registerSection, unregisterSection, snapconfig, entry?.isIntersecting, totalPages]);

    useEffect(() => {
      const element = sectionRef.current;
      if (!element) return;
      element.setAttribute("data-visibility", entry?.isIntersecting ? "visible" : "hidden");
    }, [entry?.isIntersecting]);

    const handleNext = useCallback(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    }, []);

    const handlePrev = useCallback(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    }, []);

    const isActive = entry?.isIntersecting;

    return (
      <section
        ref={combinedRef}
        id={id || sectionId}
        data-visibility={isActive ? "visible" : "hidden"}
        data-target={snapconfig.target}
        data-section={true}
        className={className}
        style={{ ...style, position: "relative" }}
        aria-current={isActive ? "true" : "false"}
        aria-hidden={!isActive && reducedMotion ? "true" : "false"}
        {...otherProps}
      >
        {children}
        {snapconfig.Next && (
          <div
            onClick={handleNext}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handleNext(); }}
            aria-label="Next slide"
            className="fullscreen-scroll-next"
          >
            {snapconfig.Next}
          </div>
        )}
        {snapconfig.Prev && (
          <div
            onClick={handlePrev}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") handlePrev(); }}
            aria-label="Previous slide"
            className="fullscreen-scroll-prev"
          >
            {snapconfig.Prev}
          </div>
        )}
      </section>
    );
  }
);

Section.displayName = "Section";