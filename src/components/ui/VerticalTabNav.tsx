"use client";

import { ReactNode, useState } from "react";

export interface VerticalTabNavItem {
  tab: string;
  labelKey: string;
  icon: ReactNode;
}

interface Props {
  items: VerticalTabNavItem[];
  activeTab: string;
  onSelect: (tab: string) => void;
  t: (key: string) => string;
}

interface ScrollHint {
  left: boolean;
  right: boolean;
}

export default function VerticalTabNav({
  items,
  activeTab,
  onSelect,
  t,
}: Props) {
  const [scrollHint, setScrollHint] = useState<ScrollHint>({
    left: false,
    right: false,
  });

  const updateScrollHint = (el: HTMLElement) => {
    const next: ScrollHint = {
      left: el.scrollLeft > 1,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    };

    // The ref callback below re-runs on every render (its identity changes
    // each time), so bail out with the same object when nothing changed —
    // otherwise a fresh object every render defeats React's Object.is bailout
    // and this loops forever ("Maximum update depth exceeded").
    setScrollHint((prev) =>
      prev.left === next.left && prev.right === next.right ? prev : next
    );
  };

  return (
    // The page scrolls as a whole and the tabs stay in view: a bar stuck to
    // the top on small screens (opaque, content passes under it), a rail
    // stuck beside the content from `sm`. A rail taller than the screen
    // scrolls on its own.
    // (`sm:w-44`: the 10px the stable scrollbar gutter takes, on top of w-40.)
    <div className="sticky top-0 z-10 shrink-0 bg-background sm:top-4 sm:w-44 sm:self-start sm:bg-transparent sm:max-h-[calc(100dvh-2rem)] sm:overflow-y-auto scrollbar">
      {/* Desktop left rail, mobile top bar */}
      <nav
        ref={(node) => {
          if (node) updateScrollHint(node);
        }}
        onScroll={(e) => updateScrollHint(e.currentTarget)}
        className="flex flex-row sm:flex-col gap-1 sm:pr-3 border-b sm:border-b-0 sm:border-r border-border overflow-x-auto sm:overflow-x-visible scrollbar"
      >
        {items.map(({ tab, labelKey, icon }) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelect(tab)}
              className={[
                "flex items-center gap-2 px-3 py-2 text-sm whitespace-nowrap sm:whitespace-normal transition-colors shrink-0 sm:w-full text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                "border-b-2 sm:border-b-0 sm:rounded-md",
                isActive
                  ? "border-primary sm:border-transparent text-brand-800 dark:text-brand-100 bg-card shadow-card font-medium [&_svg]:text-primary dark:[&_svg]:text-infra-400"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:bg-card/70 dark:hover:bg-surface-800",
              ].join(" ")}
            >
              <span className="shrink-0">{icon}</span>
              <span>{t(labelKey)}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile-only scroll affordance — the shared `.scrollbar` utility only
          reveals its thumb on hover, which touch devices never trigger, so
          without this there's no cue that more tabs sit off-screen. */}
      {scrollHint.left && (
        <div className="sm:hidden pointer-events-none absolute left-0 top-0 bottom-0 w-6 bg-linear-to-r from-white dark:from-surface-950 to-transparent" />
      )}
      {scrollHint.right && (
        <div className="sm:hidden pointer-events-none absolute right-0 top-0 bottom-0 w-6 bg-linear-to-l from-white dark:from-surface-950 to-transparent" />
      )}
    </div>
  );
}
