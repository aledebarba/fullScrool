"use client";

import React, { createContext, useContext } from "react";
import { useGesture } from "@use-gesture/react";
import { useFullScreenScroll } from "./useFullScreenScroll";
import type { FullScreenScrollProps, FullScreenScrollContextValue } from "./types";

export const FullScreenScrollContext = createContext<FullScreenScrollContextValue | null>(null);

export function FullScreenScroll({
  children,
  className = "",
  style,
  options = {},
  onPageChange,
  onScrollStart,
  onScrollComplete,
  ...otherProps
}: FullScreenScrollProps) {
  const {
    mainRef,
    contextValue,
    gestureHandlers,
    gestureOptions,
  } = useFullScreenScroll({ options, onPageChange, onScrollStart, onScrollComplete });

  useGesture(gestureHandlers, gestureOptions);

  return (
    <FullScreenScrollContext.Provider value={contextValue}>
      <div
        className={className}
        {...otherProps}
        ref={mainRef}
        style={{
          ...style,
          touchAction: "none",
          overflow: "hidden",
        }}
        role="region"
        aria-roledescription="slide container"
        aria-label={`Slide ${contextValue.currentPage + 1} of ${contextValue.totalPages}`}
      >
        {children}
      </div>
    </FullScreenScrollContext.Provider>
  );
}

export function useFullScreenScrollContext(): FullScreenScrollContextValue {
  const context = useContext(FullScreenScrollContext);
  if (!context) {
    throw new Error("useFullScreenScrollContext must be used within a FullScreenScroll provider");
  }
  return context;
}