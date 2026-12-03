"use client";

export interface SnapConfig {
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

export interface SectionData {
  element: HTMLElement;
  config: SnapConfig;
  index: number;
  target?: string;
}

export interface FullScreenScrollContextValue {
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

export interface LoopConfig {
  enabled: boolean;
  from?: number;
  to?: number;
}

export interface FullScreenScrollProps {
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

export interface SectionProps {
  children: React.ReactNode;
  snapconfig?: SnapConfig;
  className?: string;
  style?: React.CSSProperties;
  id?: string;
  "data-target"?: string;
  [key: string]: unknown;
}

export interface LinkProps {
  to: string;
  duration?: number;
  ease?: string;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export interface HorizontalScrollProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  snapconfig?: SnapConfig;
  options?: {
    freeScroll?: boolean;
    snapThreshold?: number;
  };
}

export interface HoSectionProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}