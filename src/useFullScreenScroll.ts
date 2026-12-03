"use client";

import { useRef, useCallback, useEffect, useState, useMemo, useLayoutEffect } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/all";
import { useGesture } from "@use-gesture/react";
import type {
  SnapConfig,
  SectionData,
  FullScreenScrollContextValue,
  FullScreenScrollProps,
} from "./types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollToPlugin);
}

const SECTIONS_SELECTOR = "[data-section]";

export function useFullScreenScroll({
  options = {},
  onPageChange,
  onScrollStart,
  onScrollComplete,
}: Pick<FullScreenScrollProps, "options" | "onPageChange" | "onScrollStart" | "onScrollComplete"> = {}) {
  const {
    allowNativeScroll = false,
    keyboardNavigation = true,
    touchThreshold = 50,
    wheelThreshold = 1,
    loop = { enabled: false },
  } = options;

  const loopConfig = useMemo(() => {
    if (typeof loop === "boolean") {
      return loop ? { enabled: true, from: 0, to: -1 } : { enabled: false, from: 0, to: -1 };
    }
    return {
      enabled: loop.enabled ?? false,
      from: loop.from ?? 0,
      to: loop.to ?? -1,
    };
  }, [loop]);

  const mainRef = useRef<HTMLDivElement>(null);
  const sectionsRef = useRef<SectionData[]>([]);
  const currentPageRef = useRef(0);
  const scrollAttemptsRef = useRef(0);
  const isScrollingRef = useRef(false);
  const scrollPositionRef = useRef<[number, number]>([0, 0]);
  const scrollTargetRef = useRef({ target: null as string | null, duration: 0, active: false });
  const animationFrameRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [isScrolling, setIsScrolling] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    return () => {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "auto";
      }
    };
  }, []);

  const getSections = useCallback((): SectionData[] => {
    if (!mainRef.current) return [];
    const elements = Array.from(mainRef.current.querySelectorAll(SECTIONS_SELECTOR)) as HTMLElement[];
    return elements.map((el, index) => ({
      element: el,
      config: {},
      index,
      target: el.getAttribute("data-target") || undefined,
    }));
  }, []);

  const refreshSections = useCallback(() => {
    const sections = getSections();
    sectionsRef.current = sections;
    setTotalPages(sections.length);
    return sections;
  }, [getSections]);

  const registerSection = useCallback((element: HTMLElement, config: SnapConfig) => {
    const existingIndex = sectionsRef.current.findIndex((s) => s.element === element);
    const sectionData: SectionData = { element, config, index: existingIndex >= 0 ? existingIndex : sectionsRef.current.length, target: element.getAttribute("data-target") || undefined };
    if (existingIndex >= 0) {
      sectionsRef.current[existingIndex] = sectionData;
    } else {
      sectionsRef.current.push(sectionData);
    }
    setTotalPages(sectionsRef.current.length);
  }, []);

  const unregisterSection = useCallback((element: HTMLElement) => {
    sectionsRef.current = sectionsRef.current.filter((s) => s.element !== element);
    sectionsRef.current.forEach((s, i) => { s.index = i; });
    setTotalPages(sectionsRef.current.length);
  }, []);

  const cPage = useCallback((page?: number): number => {
    if (page === undefined) return currentPageRef.current;
    currentPageRef.current = page;
    return page;
  }, []);

  const waitScrollEnding = useCallback(() => {
    if (animationFrameRef.current) return;
    const check = () => {
      if (!isScrollingRef.current) {
        scrollAttemptsRef.current = 0;
        animationFrameRef.current = null;
      } else {
        animationFrameRef.current = requestAnimationFrame(check);
      }
    };
    animationFrameRef.current = requestAnimationFrame(check);
  }, []);

  const scrollToSection = useCallback((
    targetIndex: number,
    direction: 1 | -1,
    options?: { 
      duration?: number; 
      ease?: string; 
      wait?: number; 
      onEnter?: () => void; 
      onLeave?: () => void; 
      onComplete?: () => void;
      isLoop?: boolean;
    }
  ) => {
    const sections = sectionsRef.current;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    if (targetIndex === cPage()) return;
    if (isScrollingRef.current) return;
    if (scrollAttemptsRef.current > 0) return;

    const isLoop = options?.isLoop ?? false;

    scrollAttemptsRef.current += 1;
    isScrollingRef.current = true;
    setIsScrolling(true);
    onScrollStart?.(cPage(), targetIndex, isLoop);

    const section = sections[targetIndex];
    const currentSection = sections[cPage()];
    const duration = reducedMotion ? 0 : (options?.duration ?? (direction === 1 ? currentSection?.config.duration ?? 0.5 : section.config.duration ?? 0.5));
    const ease = reducedMotion ? "none" : (options?.ease ?? (direction === 1 ? currentSection?.config.ease ?? "power0" : section.config.ease ?? "power0"));
    const wait = reducedMotion ? 0 : (options?.wait ?? section.config.wait ?? 0.2);
    const onEnter = options?.onEnter ?? section.config.onEnter;
    const onLeave = options?.onLeave ?? currentSection?.config.onLeave;
    const onComplete = options?.onComplete ?? section.config.onComplete;

    scrollPositionRef.current = [0, section.element.offsetTop];

    if (section.config.once === true) {
      section.config.once = "done";
    }

    onEnter?.();
    onLeave?.();

    gsap.to(window, {
      duration,
      scrollTo: section.element.offsetTop,
      ease,
      onStart: () => {
        setCurrentPage(targetIndex);
      },
      onUpdate: () => {
        isScrollingRef.current = true;
      },
      onComplete: () => {
        setTimeout(() => {
          isScrollingRef.current = false;
          setIsScrolling(false);
          cPage(targetIndex);
          scrollPositionRef.current = [0, section.element.offsetTop];
          onComplete?.();
          onScrollComplete?.(targetIndex, isLoop);
          onPageChange?.(targetIndex, direction === 1 ? "down" : "up", isLoop);
          waitScrollEnding();
        }, wait * 1000);
      },
      overwrite: "auto",
    });
  }, [cPage, onPageChange, onScrollStart, onScrollComplete, reducedMotion, waitScrollEnding]);

  const scrollIfPossible = useCallback((state: { direction: [number, number]; dragging: boolean; movement?: [number, number] }) => {
    if (!mountedRef.current) return;

    const { direction, dragging } = state;
    if (direction[1] === 0 && !dragging) {
      scrollAttemptsRef.current = 0;
      return;
    }

    let scrollDirection: 1 | -1 = direction[1] === 1 ? 1 : -1;
    if (dragging) scrollDirection *= -1;

    const currentPage = cPage();
    const sections = sectionsRef.current;
    const maxPage = sections.length - 1;
    const loopFrom = loopConfig.enabled ? Math.max(0, Math.min(loopConfig.from, maxPage)) : 0;
    const loopTo = loopConfig.enabled ? (loopConfig.to >= 0 ? Math.min(loopConfig.to, maxPage) : maxPage) : maxPage;

    let nextPage = currentPage + scrollDirection;
    let isLoop = false;

    // Handle loop forward (down)
    if (scrollDirection === 1) {
      if (currentPage >= loopTo) {
        // At or past loopTo, loop back to loopFrom
        nextPage = loopFrom;
        isLoop = true;
      } else if (nextPage > maxPage) {
        // Past last section
        if (loopConfig.enabled) {
          nextPage = loopFrom;
          isLoop = true;
        } else {
          nextPage = maxPage;
        }
      }
    }
    // Handle loop backward (up)
    else if (scrollDirection === -1) {
      if (currentPage <= loopFrom) {
        // At or before loopFrom, loop to loopTo
        nextPage = loopTo;
        isLoop = true;
      } else if (nextPage < 0) {
        // Before first section
        if (loopConfig.enabled) {
          nextPage = loopTo;
          isLoop = true;
        } else {
          nextPage = 0;
        }
      }
    }

    if (nextPage === currentPage) {
      scrollAttemptsRef.current = 0;
      return;
    }

    scrollToSection(nextPage, scrollDirection as 1 | -1, { isLoop });
  }, [cPage, scrollToSection, loopConfig]);

  const handleScrollToTarget = useCallback((target: string, duration?: number, ease?: string) => {
    if (target === "top") {
      scrollToTop(duration, ease);
      return;
    }

    const sections = sectionsRef.current;
    const targetIndex = sections.findIndex((s) => s.target === target);
    if (targetIndex === -1) return;

    const currentIndex = cPage();
    const direction = targetIndex > currentIndex ? 1 : -1;
    const distance = Math.abs(sections[targetIndex].element.offsetTop - window.scrollY);
    const screens = Math.floor(distance / window.innerHeight);
    const durationPerScreen = duration ? duration * screens : 0.5 * screens;

    scrollTargetRef.current = { target, duration: durationPerScreen, active: true };
    isScrollingRef.current = true;
    setIsScrolling(true);

    gsap.to(window, {
      duration: durationPerScreen,
      scrollTo: sections[targetIndex].element.offsetTop,
      ease: ease || "ease.inOut",
      onComplete: () => {
        scrollPositionRef.current = [0, sections[targetIndex].element.offsetTop];
        scrollTargetRef.current.active = false;
        isScrollingRef.current = false;
        setIsScrolling(false);
        cPage(targetIndex);
        setCurrentPage(targetIndex);
        onScrollComplete?.(targetIndex, false);
        onPageChange?.(targetIndex, direction === 1 ? "down" : "up", false);
      },
      overwrite: "auto",
    });
  }, [cPage, onPageChange, onScrollComplete]);

  const scrollToTop = useCallback((duration?: number, ease?: string) => {
    const docLength = document.body.scrollHeight;
    const screens = Math.floor(docLength / window.innerHeight);
    const durationPerScreen = duration ? duration * screens : 0.5 * screens;

    gsap.to(window, {
      duration: durationPerScreen,
      scrollTo: 0,
      ease: ease || "ease.inOut",
      onComplete: () => {
        scrollPositionRef.current = [0, 0];
        scrollTargetRef.current.active = false;
        isScrollingRef.current = false;
        setIsScrolling(false);
        cPage(0);
        setCurrentPage(0);
        onScrollComplete?.(0, false);
        onPageChange?.(0, "up", false);
      },
      overwrite: "auto",
    });
  }, [cPage, onPageChange, onScrollComplete]);

  const scrollToPage = useCallback((page: number, duration?: number, ease?: string) => {
    const sections = sectionsRef.current;
    if (page < 0 || page >= sections.length) return;
    const direction = page > cPage() ? 1 : -1;
    const dist = Math.abs(sections[page].element.offsetTop - window.scrollY);
    const screens = Math.floor(dist / window.innerHeight);
    const dur = duration ? duration * screens : 0.5 * screens;

    isScrollingRef.current = true;
    setIsScrolling(true);

    gsap.to(window, {
      duration: dur,
      scrollTo: sections[page].element.offsetTop,
      ease: ease || "ease.inOut",
      onComplete: () => {
        scrollPositionRef.current = [0, sections[page].element.offsetTop];
        isScrollingRef.current = false;
        setIsScrolling(false);
        cPage(page);
        setCurrentPage(page);
        onScrollComplete?.(page, false);
        onPageChange?.(page, direction === 1 ? "down" : "up", false);
      },
      overwrite: "auto",
    });
  }, [cPage, onPageChange, onScrollComplete]);

  const gestureHandlers = useMemo(() => ({
    onWheel: (state: { direction: [number, number]; dragging?: boolean }) => {
      if (wheelThreshold > 0 && Math.abs(state.direction[1]) < wheelThreshold) return;
      scrollIfPossible(state as { direction: [number, number]; dragging: boolean });
    },
    onWheelEnd: () => waitScrollEnding(),
    onDrag: (state: { direction: [number, number]; dragging?: boolean; movement: [number, number] }) => {
      if (touchThreshold > 0 && Math.abs(state.movement[1]) < touchThreshold) return;
      scrollIfPossible(state as { direction: [number, number]; dragging: boolean; movement: [number, number] });
    },
    onDragEnd: () => waitScrollEnding(),
  }), [scrollIfPossible, waitScrollEnding, wheelThreshold, touchThreshold]);

  const gestureOptions = useMemo(() => ({
    target: mainRef,
    eventOptions: { passive: !allowNativeScroll },
    wheel: { preventDefault: !allowNativeScroll, enabled: true },
    drag: {
      preventDefault: !allowNativeScroll,
      enabled: true,
      threshold: touchThreshold,
      axis: "y" as const,
      filterTaps: true,
    },
  }), [allowNativeScroll, touchThreshold]);

  useEffect(() => {
    mountedRef.current = true;
    refreshSections();

    const handleResize = () => {
      refreshSections();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      mountedRef.current = false;
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [refreshSections]);

  useEffect(() => {
    if (!keyboardNavigation) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopImmediatePropagation();
        scrollIfPossible({ direction: [0, 1], dragging: false });
        waitScrollEnding();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopImmediatePropagation();
        scrollIfPossible({ direction: [0, -1], dragging: false });
        waitScrollEnding();
      }
      if (e.key === "Home") {
        e.preventDefault();
        scrollToPage(0);
      }
      if (e.key === "End") {
        e.preventDefault();
        scrollToPage(sectionsRef.current.length - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown, { passive: false });
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardNavigation, scrollIfPossible, waitScrollEnding, scrollToPage]);

  useEffect(() => {
    if (allowNativeScroll) return;

    const onScroll = (e: Event) => {
      if (scrollTargetRef.current.active) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.scrollTo(...scrollPositionRef.current);
    };

    const onMouseDown = (e: MouseEvent) => {
      e.preventDefault();
    };

    window.addEventListener("scroll", onScroll, { passive: false });
    window.addEventListener("mousedown", onMouseDown, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [allowNativeScroll]);

  const contextValue = useMemo<FullScreenScrollContextValue>(() => ({
    currentPage,
    totalPages,
    scrollToTarget: handleScrollToTarget,
    scrollToPage,
    scrollToTop,
    registerSection,
    unregisterSection,
    mainRef,
    isScrolling,
    reducedMotion,
    loopConfig,
  }), [
    currentPage,
    totalPages,
    handleScrollToTarget,
    scrollToPage,
    scrollToTop,
    registerSection,
    unregisterSection,
    isScrolling,
    reducedMotion,
    loopConfig,
  ]);

  return {
    mainRef,
    contextValue,
    gestureHandlers,
    gestureOptions,
    currentPage,
    totalPages,
    isScrolling,
    reducedMotion,
    loopConfig,
  };
}