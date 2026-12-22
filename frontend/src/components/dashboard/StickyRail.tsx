import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  className?: string;
  /** Distance from the top of the scroll area once pinned. A getter is
   *  re-read on every resize (e.g. to clear a sticky page header). */
  offset?: number | (() => number);
  /** Below this viewport width the rail is never pinned. */
  minWidth?: number;
  "aria-label"?: string;
};

const BOTTOM_GAP = 24;

/**
 * The side column of a two-column dashboard page.
 *
 * - Pins below the top while the main column scrolls, so it never leaves an
 *   empty column beside a long feed.
 * - Is its own scroll area when taller than the viewport.
 * - Swallows the wheel while pinned, so scrolling with the cursor over the
 *   rail never moves the main column behind it.
 * - When the layout stacks (the rail wraps below the main column), it is a
 *   plain block again.
 */
const StickyRail = ({ children, className, offset = 28, minWidth = 1024, ...rest }: Props) => {
  const ref = useRef<HTMLElement>(null);
  const [pin, setPin] = useState<{ top: number; maxHeight: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    const scrollEl = el?.closest("main");
    if (!el || !scrollEl) return;

    const readOffset = () => (typeof offset === "function" ? offset() : offset);

    const update = () => {
      const prev = el.previousElementSibling as HTMLElement | null;
      const stacked = prev ? el.offsetTop > prev.offsetTop + 20 : false;
      if (window.innerWidth < minWidth || stacked) {
        setPin(null);
        return;
      }
      const top = readOffset();
      setPin({ top, maxHeight: scrollEl.clientHeight - top - BOTTOM_GAP });
    };

    const onWheel = (e: WheelEvent) => {
      const pinned =
        el.getBoundingClientRect().top <=
        scrollEl.getBoundingClientRect().top + readOffset() + 1;
      if (!pinned || getComputedStyle(el).position !== "sticky") return;
      const canScroll =
        e.deltaY > 0
          ? el.scrollTop + el.clientHeight < el.scrollHeight - 1
          : el.scrollTop > 0;
      if (!canScroll) e.preventDefault();
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(scrollEl);
    ro.observe(el);
    if (el.parentElement) ro.observe(el.parentElement);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      ro.disconnect();
      el.removeEventListener("wheel", onWheel);
    };
  }, [offset, minWidth]);

  return (
    <aside
      ref={ref}
      {...rest}
      style={pin ? { top: pin.top, maxHeight: pin.maxHeight } : undefined}
      className={cn(
        "min-w-0",
        // Padding + negative margin so card shadows aren't clipped by the
        // scroll area.
        pin && "sticky self-start overflow-y-auto overscroll-contain scrollbar-hide -m-2 p-2",
        className,
      )}
    >
      {children}
    </aside>
  );
};

export default StickyRail;
