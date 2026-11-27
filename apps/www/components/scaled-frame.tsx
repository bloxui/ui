"use client";

import * as React from "react";
import { cn } from "@blox-ui/ui";

/**
 * An iframe that renders its page at a fixed width (like a real screen) and scales it down
 * to fit the box it sits in, so a desktop layout stays a desktop layout in a small card.
 */
export const ScaledFrame = React.forwardRef<
  HTMLIFrameElement,
  { src: string; title: string; width: number; className?: string; interactive?: boolean; onLoad?: () => void }
>(function ScaledFrame({ src, title, width, className, interactive = true, onLoad }, ref) {
  const box = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState<{ width: number; height: number } | null>(null);

  React.useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const scale = size ? Math.min(1, size.width / width) : 1;
  const frameWidth = scale < 1 ? width : Math.min(width, size?.width ?? width);

  return (
    <div ref={box} className={cn("relative overflow-hidden", className)}>
      {size ? (
        <iframe
          ref={ref}
          src={src}
          title={title}
          loading="lazy"
          onLoad={onLoad}
          tabIndex={interactive ? undefined : -1}
          // A thumbnail can't be scrolled, so it shouldn't show a scrollbar.
          scrolling={interactive ? undefined : "no"}
          className={cn("absolute top-0 left-1/2 origin-top border-0 bg-bg", !interactive && "pointer-events-none")}
          style={{ width: frameWidth, height: size.height / scale, transform: `translateX(-50%) scale(${scale})` }}
        />
      ) : null}
    </div>
  );
});
