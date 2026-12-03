"use client";

import React, { useRef, useState, useLayoutEffect, createContext, useContext } from "react";
import { gsap } from "gsap";
import { ScrollToPlugin } from "gsap/all";
import { useDrag } from "@use-gesture/react";
import { useSpring, animated } from "@react-spring/web";
import { Section } from "./Section";

gsap.registerPlugin(ScrollToPlugin);

export const HorizontalScrollContext = createContext<{ horizontalScroll: boolean } | null>(null);

export function useHorizontalScrollContext() {
  const context = useContext(HorizontalScrollContext);
  if (!context) {
    throw new Error("useHorizontalScrollContext must be used within a HorizontalScroll provider");
  }
  return context;
}

interface HorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  snapconfig?: {
    target?: string;
    duration?: number;
    ease?: string;
  };
  options?: {
    freeScroll?: boolean;
    snapThreshold?: number;
  };
  [key: string]: unknown;
}

export const HorizontalScroll = ({
  className,
  style,
  children,
  snapconfig,
  options = {},
  ...props
}: HorizontalScrollProps) => {
  const { freeScroll = false, snapThreshold = 10 } = options;
  const hoScrollRef = useRef<HTMLDivElement>(null);
  const [maxX, setMaxX] = useState(0);
  const currentSection = useRef(0);
  const hoSections = useRef<HTMLDivElement[]>([]);

  useLayoutEffect(() => {
    if (!hoScrollRef.current) return;
    const updateDimensions = () => {
      setMaxX(hoScrollRef.current!.scrollWidth - hoScrollRef.current!.getBoundingClientRect().width);
      hoSections.current = Array.from(hoScrollRef.current!.querySelectorAll("[data-hosection]")) as HTMLDivElement[];
    };
    updateDimensions();
    const ro = new ResizeObserver(updateDimensions);
    ro.observe(hoScrollRef.current!);
    return () => ro.disconnect();
  }, []);

  const [{ x, y, cursor }, api] = useSpring(() => ({
    x: 0,
    y: 0,
    cursor: "grab",
    config: { tension: 120, friction: 14 },
    immediate: freeScroll,
  }));

  const bindFreeScroll = useDrag(
    ({ active, movement: [mx], offset: [x, y], cancel }) => {
      if (freeScroll) {
        api.start({ x, y: 0 });
      }
    },
    {
      axis: "lock",
      bounds: { left: -maxX, right: 0 },
      eventOptions: { passive: false },
      preventDefault: true,
      threshold: snapThreshold,
      enabled: freeScroll,
    }
  );

  const bindSnapScroll = useDrag(
    ({ active, movement: [mx], offset: [x, y], direction, cancel }) => {
      if (!active) {
        const targetPage = currentSection.current + (direction[0] * -1);
        const nextPage = Math.max(0, Math.min(hoSections.current.length - 1, targetPage));
        const nextX = hoSections.current[nextPage]?.getAttribute("data-position");
        if (nextX !== null) {
          currentSection.current = nextPage;
          api.start({
            x: -parseFloat(nextX),
            y: 0,
            cursor: "grab",
            immediate: false,
          });
        }
      }
    },
    {
      axis: "x",
      bounds: { left: -maxX, right: 0 },
      eventOptions: { passive: false },
      preventDefault: true,
      threshold: snapThreshold,
      enabled: !freeScroll,
    }
  );

  const bind = freeScroll ? bindFreeScroll : bindSnapScroll;

  return (
    <HorizontalScrollContext.Provider value={{ horizontalScroll: true }}>
      <Section snapconfig={snapconfig}>
        <div
          data-id="horizontal-scroll-container"
          className="relative w-screen h-screen overflow-hidden isolate"
          style={{ touchAction: "none" }}
        >
          <animated.div
            {...bind()}
            data-id="horizontal-scroll-content"
            ref={hoScrollRef}
            className="absolute top-0 left-0 flex flex-row w-auto h-full bottom-full flex-nowrap"
            style={{ width: "100%!important", touchAction: "none", transform: x.interpolate((v) => `translate3d(${v}px, 0, 0)`), cursor }}
            {...props}
          >
            {children}
          </animated.div>
        </div>
      </Section>
    </HorizontalScrollContext.Provider>
  );
};

export const HoSection = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className = "", style, ...props }, ref) => {
    const hoSectionRef = useRef<HTMLDivElement | null>(null);

    useLayoutEffect(() => {
      if (hoSectionRef.current) {
        hoSectionRef.current.setAttribute("data-position", hoSectionRef.current.getBoundingClientRect().left.toString());
      }
    }, []);

    const setRef = (node: HTMLDivElement | null) => {
      hoSectionRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    };

    return (
      <div
        ref={setRef}
        data-hosection={true}
        className={`${className} flex-grow-0 flex-shrink-0`}
        style={{ width: "100vw !important", ...style }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

HoSection.displayName = "HoSection";