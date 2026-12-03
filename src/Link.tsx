"use client";

import React, { useCallback } from "react";
import { useFullScreenScrollContext } from "./FullScreenScroll";
import type { LinkProps } from "./types";

export const Link = React.forwardRef<HTMLDivElement, LinkProps>(
  ({ to, duration, ease, children, className = "", style, onClick, ...otherProps }, ref) => {
    const { scrollToTarget } = useFullScreenScrollContext();

    const handleClick = useCallback(() => {
      scrollToTarget(to, duration, ease);
      onClick?.();
    }, [scrollToTarget, to, duration, ease, onClick]);

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        handleClick();
      }
    }, [handleClick]);

    return (
      <div
        ref={ref}
        {...otherProps}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        role="button"
        tabIndex={0}
        aria-label={`Scroll to ${to}`}
        className={className}
        style={{ ...style, cursor: "pointer" }}
      >
        {children}
      </div>
    );
  }
);

Link.displayName = "Link";