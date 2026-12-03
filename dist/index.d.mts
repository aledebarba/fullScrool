import * as React$1 from 'react';
import React__default from 'react';

interface SnapConfig {
    target?: string;
    duration?: number;
    ease?: string;
    wait?: number;
    once?: boolean | "done";
    onEnter?: () => void;
    onLeave?: () => void;
    onComplete?: () => void;
    Next?: React.ReactNode;
    Prev?: React.ReactNode;
}
interface SectionData {
    element: HTMLElement;
    config: SnapConfig;
    index: number;
    target?: string;
}
interface FullScreenScrollContextValue {
    currentPage: number;
    totalPages: number;
    scrollToTarget: (target: string, duration?: number, ease?: string) => void;
    scrollToPage: (page: number, duration?: number, ease?: string) => void;
    scrollToTop: (duration?: number, ease?: string) => void;
    registerSection: (element: HTMLElement, config: SnapConfig) => void;
    unregisterSection: (element: HTMLElement) => void;
    mainRef: React.RefObject<HTMLDivElement | null>;
    isScrolling: boolean;
    reducedMotion: boolean;
    loopConfig: LoopConfig;
}
interface LoopConfig {
    enabled: boolean;
    from?: number;
    to?: number;
}
interface FullScreenScrollProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    options?: {
        allowNativeScroll?: boolean;
        keyboardNavigation?: boolean;
        touchThreshold?: number;
        wheelThreshold?: number;
        loop?: LoopConfig | boolean;
    };
    onPageChange?: (page: number, direction: "up" | "down", isLoop: boolean) => void;
    onScrollStart?: (fromPage: number, toPage: number, isLoop: boolean) => void;
    onScrollComplete?: (page: number, isLoop: boolean) => void;
}
interface SectionProps {
    children: React.ReactNode;
    snapconfig?: SnapConfig;
    className?: string;
    style?: React.CSSProperties;
    id?: string;
    "data-target"?: string;
    [key: string]: unknown;
}
interface LinkProps {
    to: string;
    duration?: number;
    ease?: string;
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: () => void;
}
interface HorizontalScrollProps$1 {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    snapconfig?: SnapConfig;
    options?: {
        freeScroll?: boolean;
        snapThreshold?: number;
    };
}
interface HoSectionProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

declare const FullScreenScrollContext: React__default.Context<FullScreenScrollContextValue | null>;
declare function FullScreenScroll({ children, className, style, options, onPageChange, onScrollStart, onScrollComplete, ...otherProps }: FullScreenScrollProps): React__default.JSX.Element;
declare function useFullScreenScrollContext(): FullScreenScrollContextValue;

declare const Section: React__default.ForwardRefExoticComponent<Omit<SectionProps, "ref"> & React__default.RefAttributes<HTMLElement>>;

declare const Link: React__default.ForwardRefExoticComponent<LinkProps & React__default.RefAttributes<HTMLDivElement>>;

declare function useHorizontalScrollContext(): {
    horizontalScroll: boolean;
};
interface HorizontalScrollProps {
    children: React__default.ReactNode;
    className?: string;
    style?: React__default.CSSProperties;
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
declare const HorizontalScroll: ({ className, style, children, snapconfig, options, ...props }: HorizontalScrollProps) => React__default.JSX.Element;
declare const HoSection: React__default.ForwardRefExoticComponent<React__default.HTMLAttributes<HTMLDivElement> & React__default.RefAttributes<HTMLDivElement>>;

declare function useFullScreenScroll({ options, onPageChange, onScrollStart, onScrollComplete, }?: Pick<FullScreenScrollProps, "options" | "onPageChange" | "onScrollStart" | "onScrollComplete">): {
    mainRef: React$1.RefObject<HTMLDivElement>;
    contextValue: FullScreenScrollContextValue;
    gestureHandlers: {
        onWheel: (state: {
            direction: [number, number];
            dragging?: boolean;
        }) => void;
        onWheelEnd: () => void;
        onDrag: (state: {
            direction: [number, number];
            dragging?: boolean;
            movement: [number, number];
        }) => void;
        onDragEnd: () => void;
    };
    gestureOptions: {
        target: React$1.RefObject<HTMLDivElement>;
        eventOptions: {
            passive: boolean;
        };
        wheel: {
            preventDefault: boolean;
            enabled: boolean;
        };
        drag: {
            preventDefault: boolean;
            enabled: boolean;
            threshold: number;
            axis: "y";
            filterTaps: boolean;
        };
    };
    currentPage: number;
    totalPages: number;
    isScrolling: boolean;
    reducedMotion: boolean;
    loopConfig: {
        enabled: boolean;
        from: number;
        to: number;
    };
};

export { FullScreenScroll, FullScreenScrollContext, type FullScreenScrollContextValue, type FullScreenScrollProps, HoSection, type HoSectionProps, HorizontalScroll, type HorizontalScrollProps$1 as HorizontalScrollProps, Link, type LinkProps, Section, type SectionData, type SectionProps, type SnapConfig, useFullScreenScroll, useFullScreenScrollContext, useHorizontalScrollContext };
