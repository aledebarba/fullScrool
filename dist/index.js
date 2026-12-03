'use strict';

var React2 = require('react');
var react = require('@use-gesture/react');
var gsap = require('gsap');
var all = require('gsap/all');
var jsxRuntime = require('react/jsx-runtime');
var usehooks = require('@uidotdev/usehooks');
var web = require('@react-spring/web');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var React2__default = /*#__PURE__*/_interopDefault(React2);

// src/FullScreenScroll.tsx
if (typeof window !== "undefined") {
  gsap.gsap.registerPlugin(all.ScrollToPlugin);
}
var SECTIONS_SELECTOR = "[data-section]";
function useFullScreenScroll({
  options = {},
  onPageChange,
  onScrollStart,
  onScrollComplete
} = {}) {
  const {
    allowNativeScroll = false,
    keyboardNavigation = true,
    touchThreshold = 50,
    wheelThreshold = 1,
    loop = { enabled: false }
  } = options;
  const loopConfig = React2.useMemo(() => {
    if (typeof loop === "boolean") {
      return loop ? { enabled: true, from: 0, to: -1 } : { enabled: false, from: 0, to: -1 };
    }
    return {
      enabled: loop.enabled ?? false,
      from: loop.from ?? 0,
      to: loop.to ?? -1
    };
  }, [loop]);
  const mainRef = React2.useRef(null);
  const sectionsRef = React2.useRef([]);
  const currentPageRef = React2.useRef(0);
  const scrollAttemptsRef = React2.useRef(0);
  const isScrollingRef = React2.useRef(false);
  const scrollPositionRef = React2.useRef([0, 0]);
  const scrollTargetRef = React2.useRef({ target: null, duration: 0, active: false });
  const animationFrameRef = React2.useRef(null);
  const mountedRef = React2.useRef(false);
  React2.useRef(null);
  const [isScrolling, setIsScrolling] = React2.useState(false);
  const [currentPage, setCurrentPage] = React2.useState(0);
  const [totalPages, setTotalPages] = React2.useState(0);
  const [reducedMotion, setReducedMotion] = React2.useState(false);
  React2.useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);
  React2.useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    return () => {
      if ("scrollRestoration" in history) {
        history.scrollRestoration = "auto";
      }
    };
  }, []);
  const getSections = React2.useCallback(() => {
    if (!mainRef.current) return [];
    const elements = Array.from(mainRef.current.querySelectorAll(SECTIONS_SELECTOR));
    return elements.map((el, index) => ({
      element: el,
      config: {},
      index,
      target: el.getAttribute("data-target") || void 0
    }));
  }, []);
  const refreshSections = React2.useCallback(() => {
    const sections = getSections();
    sectionsRef.current = sections;
    setTotalPages(sections.length);
    return sections;
  }, [getSections]);
  const registerSection = React2.useCallback((element, config) => {
    const existingIndex = sectionsRef.current.findIndex((s) => s.element === element);
    const sectionData = { element, config, index: existingIndex >= 0 ? existingIndex : sectionsRef.current.length, target: element.getAttribute("data-target") || void 0 };
    if (existingIndex >= 0) {
      sectionsRef.current[existingIndex] = sectionData;
    } else {
      sectionsRef.current.push(sectionData);
    }
    setTotalPages(sectionsRef.current.length);
  }, []);
  const unregisterSection = React2.useCallback((element) => {
    sectionsRef.current = sectionsRef.current.filter((s) => s.element !== element);
    sectionsRef.current.forEach((s, i) => {
      s.index = i;
    });
    setTotalPages(sectionsRef.current.length);
  }, []);
  const cPage = React2.useCallback((page) => {
    if (page === void 0) return currentPageRef.current;
    currentPageRef.current = page;
    return page;
  }, []);
  const waitScrollEnding = React2.useCallback(() => {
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
  const scrollToSection = React2.useCallback((targetIndex, direction, options2) => {
    const sections = sectionsRef.current;
    if (targetIndex < 0 || targetIndex >= sections.length) return;
    if (targetIndex === cPage()) return;
    if (isScrollingRef.current) return;
    if (scrollAttemptsRef.current > 0) return;
    const isLoop = options2?.isLoop ?? false;
    scrollAttemptsRef.current += 1;
    isScrollingRef.current = true;
    setIsScrolling(true);
    onScrollStart?.(cPage(), targetIndex, isLoop);
    const section = sections[targetIndex];
    const currentSection = sections[cPage()];
    const duration = reducedMotion ? 0 : options2?.duration ?? (direction === 1 ? currentSection?.config.duration ?? 0.5 : section.config.duration ?? 0.5);
    const ease = reducedMotion ? "none" : options2?.ease ?? (direction === 1 ? currentSection?.config.ease ?? "power0" : section.config.ease ?? "power0");
    const wait = reducedMotion ? 0 : options2?.wait ?? section.config.wait ?? 0.2;
    const onEnter = options2?.onEnter ?? section.config.onEnter;
    const onLeave = options2?.onLeave ?? currentSection?.config.onLeave;
    const onComplete = options2?.onComplete ?? section.config.onComplete;
    scrollPositionRef.current = [0, section.element.offsetTop];
    if (section.config.once === true) {
      section.config.once = "done";
    }
    onEnter?.();
    onLeave?.();
    gsap.gsap.to(window, {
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
        }, wait * 1e3);
      },
      overwrite: "auto"
    });
  }, [cPage, onPageChange, onScrollStart, onScrollComplete, reducedMotion, waitScrollEnding]);
  const scrollIfPossible = React2.useCallback((state) => {
    if (!mountedRef.current) return;
    const { direction, dragging } = state;
    if (direction[1] === 0 && !dragging) {
      scrollAttemptsRef.current = 0;
      return;
    }
    let scrollDirection = direction[1] === 1 ? 1 : -1;
    if (dragging) scrollDirection *= -1;
    const currentPage2 = cPage();
    const sections = sectionsRef.current;
    const maxPage = sections.length - 1;
    const loopFrom = loopConfig.enabled ? Math.max(0, Math.min(loopConfig.from, maxPage)) : 0;
    const loopTo = loopConfig.enabled ? loopConfig.to >= 0 ? Math.min(loopConfig.to, maxPage) : maxPage : maxPage;
    let nextPage = currentPage2 + scrollDirection;
    let isLoop = false;
    if (scrollDirection === 1) {
      if (currentPage2 >= loopTo) {
        nextPage = loopFrom;
        isLoop = true;
      } else if (nextPage > maxPage) {
        if (loopConfig.enabled) {
          nextPage = loopFrom;
          isLoop = true;
        } else {
          nextPage = maxPage;
        }
      }
    } else if (scrollDirection === -1) {
      if (currentPage2 <= loopFrom) {
        nextPage = loopTo;
        isLoop = true;
      } else if (nextPage < 0) {
        if (loopConfig.enabled) {
          nextPage = loopTo;
          isLoop = true;
        } else {
          nextPage = 0;
        }
      }
    }
    if (nextPage === currentPage2) {
      scrollAttemptsRef.current = 0;
      return;
    }
    scrollToSection(nextPage, scrollDirection, { isLoop });
  }, [cPage, scrollToSection, loopConfig]);
  const handleScrollToTarget = React2.useCallback((target, duration, ease) => {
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
    gsap.gsap.to(window, {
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
      overwrite: "auto"
    });
  }, [cPage, onPageChange, onScrollComplete]);
  const scrollToTop = React2.useCallback((duration, ease) => {
    const docLength = document.body.scrollHeight;
    const screens = Math.floor(docLength / window.innerHeight);
    const durationPerScreen = duration ? duration * screens : 0.5 * screens;
    gsap.gsap.to(window, {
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
      overwrite: "auto"
    });
  }, [cPage, onPageChange, onScrollComplete]);
  const scrollToPage = React2.useCallback((page, duration, ease) => {
    const sections = sectionsRef.current;
    if (page < 0 || page >= sections.length) return;
    const direction = page > cPage() ? 1 : -1;
    const dist = Math.abs(sections[page].element.offsetTop - window.scrollY);
    const screens = Math.floor(dist / window.innerHeight);
    const dur = duration ? duration * screens : 0.5 * screens;
    isScrollingRef.current = true;
    setIsScrolling(true);
    gsap.gsap.to(window, {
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
      overwrite: "auto"
    });
  }, [cPage, onPageChange, onScrollComplete]);
  const gestureHandlers = React2.useMemo(() => ({
    onWheel: (state) => {
      if (wheelThreshold > 0 && Math.abs(state.direction[1]) < wheelThreshold) return;
      scrollIfPossible(state);
    },
    onWheelEnd: () => waitScrollEnding(),
    onDrag: (state) => {
      if (touchThreshold > 0 && Math.abs(state.movement[1]) < touchThreshold) return;
      scrollIfPossible(state);
    },
    onDragEnd: () => waitScrollEnding()
  }), [scrollIfPossible, waitScrollEnding, wheelThreshold, touchThreshold]);
  const gestureOptions = React2.useMemo(() => ({
    target: mainRef,
    eventOptions: { passive: !allowNativeScroll },
    wheel: { preventDefault: !allowNativeScroll, enabled: true },
    drag: {
      preventDefault: !allowNativeScroll,
      enabled: true,
      threshold: touchThreshold,
      axis: "y",
      filterTaps: true
    }
  }), [allowNativeScroll, touchThreshold]);
  React2.useEffect(() => {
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
  React2.useEffect(() => {
    if (!keyboardNavigation) return;
    const handleKeyDown = (e) => {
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
  React2.useEffect(() => {
    if (allowNativeScroll) return;
    const onScroll = (e) => {
      if (scrollTargetRef.current.active) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      window.scrollTo(...scrollPositionRef.current);
    };
    const onMouseDown = (e) => {
      e.preventDefault();
    };
    window.addEventListener("scroll", onScroll, { passive: false });
    window.addEventListener("mousedown", onMouseDown, { passive: false });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousedown", onMouseDown);
    };
  }, [allowNativeScroll]);
  const contextValue = React2.useMemo(() => ({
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
    loopConfig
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
    loopConfig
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
    loopConfig
  };
}
var FullScreenScrollContext = React2.createContext(null);
function FullScreenScroll({
  children,
  className = "",
  style,
  options = {},
  onPageChange,
  onScrollStart,
  onScrollComplete,
  ...otherProps
}) {
  const {
    mainRef,
    contextValue,
    gestureHandlers,
    gestureOptions
  } = useFullScreenScroll({ options, onPageChange, onScrollStart, onScrollComplete });
  react.useGesture(gestureHandlers, gestureOptions);
  return /* @__PURE__ */ jsxRuntime.jsx(FullScreenScrollContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      className,
      ...otherProps,
      ref: mainRef,
      style: {
        ...style,
        touchAction: "none",
        overflow: "hidden"
      },
      role: "region",
      "aria-roledescription": "slide container",
      "aria-label": `Slide ${contextValue.currentPage + 1} of ${contextValue.totalPages}`,
      children
    }
  ) });
}
function useFullScreenScrollContext() {
  const context = React2.useContext(FullScreenScrollContext);
  if (!context) {
    throw new Error("useFullScreenScrollContext must be used within a FullScreenScroll provider");
  }
  return context;
}
var Section = React2__default.default.forwardRef(
  (props, ref) => {
    const { children, snapconfig = {}, className = "", style, id, ...otherProps } = props;
    const { registerSection, unregisterSection, totalPages, currentPage, reducedMotion } = useFullScreenScrollContext();
    const sectionRef = React2.useRef(null);
    const sectionId = React2.useId();
    const mountedRef = React2.useRef(false);
    const [observerRef, entry] = usehooks.useIntersectionObserver({
      threshold: 0.85,
      root: null,
      rootMargin: "0px"
    });
    const combinedRef = React2.useCallback((node) => {
      sectionRef.current = node;
      if (ref) {
        if (typeof ref === "function") {
          ref(node);
        } else if (typeof ref === "object" && ref !== null) {
          ref.current = node;
        }
      }
      if (observerRef) observerRef(node);
    }, [observerRef, ref]);
    React2.useEffect(() => {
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
      element.setAttribute("aria-label", `Slide ${snapconfig.target || [...element.parentElement?.querySelectorAll("[data-section]") || []].indexOf(element) + 1} of ${totalPages}`);
      registerSection(element, snapconfig);
      return () => {
        if (mountedRef.current) {
          unregisterSection(element);
        }
      };
    }, [registerSection, unregisterSection, snapconfig, entry?.isIntersecting, totalPages]);
    React2.useEffect(() => {
      const element = sectionRef.current;
      if (!element) return;
      element.setAttribute("data-visibility", entry?.isIntersecting ? "visible" : "hidden");
    }, [entry?.isIntersecting]);
    const handleNext = React2.useCallback(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    }, []);
    const handlePrev = React2.useCallback(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    }, []);
    const isActive = entry?.isIntersecting;
    return /* @__PURE__ */ jsxRuntime.jsxs(
      "section",
      {
        ref: combinedRef,
        id: id || sectionId,
        "data-visibility": isActive ? "visible" : "hidden",
        "data-target": snapconfig.target,
        "data-section": true,
        className,
        style: { ...style, position: "relative" },
        "aria-current": isActive ? "true" : "false",
        "aria-hidden": !isActive && reducedMotion ? "true" : "false",
        ...otherProps,
        children: [
          children,
          snapconfig.Next && /* @__PURE__ */ jsxRuntime.jsx(
            "div",
            {
              onClick: handleNext,
              role: "button",
              tabIndex: 0,
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") handleNext();
              },
              "aria-label": "Next slide",
              className: "fullscreen-scroll-next",
              children: snapconfig.Next
            }
          ),
          snapconfig.Prev && /* @__PURE__ */ jsxRuntime.jsx(
            "div",
            {
              onClick: handlePrev,
              role: "button",
              tabIndex: 0,
              onKeyDown: (e) => {
                if (e.key === "Enter" || e.key === " ") handlePrev();
              },
              "aria-label": "Previous slide",
              className: "fullscreen-scroll-prev",
              children: snapconfig.Prev
            }
          )
        ]
      }
    );
  }
);
Section.displayName = "Section";
var Link = React2__default.default.forwardRef(
  ({ to, duration, ease, children, className = "", style, onClick, ...otherProps }, ref) => {
    const { scrollToTarget } = useFullScreenScrollContext();
    const handleClick = React2.useCallback(() => {
      scrollToTarget(to, duration, ease);
      onClick?.();
    }, [scrollToTarget, to, duration, ease, onClick]);
    const handleKeyDown = React2.useCallback((e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    }, [handleClick]);
    return /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        ref,
        ...otherProps,
        onClick: handleClick,
        onKeyDown: handleKeyDown,
        role: "button",
        tabIndex: 0,
        "aria-label": `Scroll to ${to}`,
        className,
        style: { ...style, cursor: "pointer" },
        children
      }
    );
  }
);
Link.displayName = "Link";
gsap.gsap.registerPlugin(all.ScrollToPlugin);
var HorizontalScrollContext = React2.createContext(null);
function useHorizontalScrollContext() {
  const context = React2.useContext(HorizontalScrollContext);
  if (!context) {
    throw new Error("useHorizontalScrollContext must be used within a HorizontalScroll provider");
  }
  return context;
}
var HorizontalScroll = ({
  className,
  style,
  children,
  snapconfig,
  options = {},
  ...props
}) => {
  const { freeScroll = false, snapThreshold = 10 } = options;
  const hoScrollRef = React2.useRef(null);
  const [maxX, setMaxX] = React2.useState(0);
  const currentSection = React2.useRef(0);
  const hoSections = React2.useRef([]);
  React2.useLayoutEffect(() => {
    if (!hoScrollRef.current) return;
    const updateDimensions = () => {
      setMaxX(hoScrollRef.current.scrollWidth - hoScrollRef.current.getBoundingClientRect().width);
      hoSections.current = Array.from(hoScrollRef.current.querySelectorAll("[data-hosection]"));
    };
    updateDimensions();
    const ro = new ResizeObserver(updateDimensions);
    ro.observe(hoScrollRef.current);
    return () => ro.disconnect();
  }, []);
  const [{ x, y, cursor }, api] = web.useSpring(() => ({
    x: 0,
    y: 0,
    cursor: "grab",
    config: { tension: 120, friction: 14 },
    immediate: freeScroll
  }));
  const bindFreeScroll = react.useDrag(
    ({ active, movement: [mx], offset: [x2, y2], cancel }) => {
      if (freeScroll) {
        api.start({ x: x2, y: 0 });
      }
    },
    {
      axis: "lock",
      bounds: { left: -maxX, right: 0 },
      eventOptions: { passive: false },
      preventDefault: true,
      threshold: snapThreshold,
      enabled: freeScroll
    }
  );
  const bindSnapScroll = react.useDrag(
    ({ active, movement: [mx], offset: [x2, y2], direction, cancel }) => {
      if (!active) {
        const targetPage = currentSection.current + direction[0] * -1;
        const nextPage = Math.max(0, Math.min(hoSections.current.length - 1, targetPage));
        const nextX = hoSections.current[nextPage]?.getAttribute("data-position");
        if (nextX !== null) {
          currentSection.current = nextPage;
          api.start({
            x: -parseFloat(nextX),
            y: 0,
            cursor: "grab",
            immediate: false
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
      enabled: !freeScroll
    }
  );
  const bind = freeScroll ? bindFreeScroll : bindSnapScroll;
  return /* @__PURE__ */ jsxRuntime.jsx(HorizontalScrollContext.Provider, { value: { horizontalScroll: true }, children: /* @__PURE__ */ jsxRuntime.jsx(Section, { snapconfig, children: /* @__PURE__ */ jsxRuntime.jsx(
    "div",
    {
      "data-id": "horizontal-scroll-container",
      className: "relative w-screen h-screen overflow-hidden isolate",
      style: { touchAction: "none" },
      children: /* @__PURE__ */ jsxRuntime.jsx(
        web.animated.div,
        {
          ...bind(),
          "data-id": "horizontal-scroll-content",
          ref: hoScrollRef,
          className: "absolute top-0 left-0 flex flex-row w-auto h-full bottom-full flex-nowrap",
          style: { width: "100%!important", touchAction: "none", transform: x.interpolate((v) => `translate3d(${v}px, 0, 0)`), cursor },
          ...props,
          children
        }
      )
    }
  ) }) });
};
var HoSection = React2__default.default.forwardRef(
  ({ children, className = "", style, ...props }, ref) => {
    const hoSectionRef = React2.useRef(null);
    React2.useLayoutEffect(() => {
      if (hoSectionRef.current) {
        hoSectionRef.current.setAttribute("data-position", hoSectionRef.current.getBoundingClientRect().left.toString());
      }
    }, []);
    const setRef = (node) => {
      hoSectionRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref && typeof ref === "object") {
        ref.current = node;
      }
    };
    return /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        ref: setRef,
        "data-hosection": true,
        className: `${className} flex-grow-0 flex-shrink-0`,
        style: { width: "100vw !important", ...style },
        ...props,
        children
      }
    );
  }
);
HoSection.displayName = "HoSection";

exports.FullScreenScroll = FullScreenScroll;
exports.FullScreenScrollContext = FullScreenScrollContext;
exports.HoSection = HoSection;
exports.HorizontalScroll = HorizontalScroll;
exports.Link = Link;
exports.Section = Section;
exports.useFullScreenScroll = useFullScreenScroll;
exports.useFullScreenScrollContext = useFullScreenScrollContext;
exports.useHorizontalScrollContext = useHorizontalScrollContext;
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map