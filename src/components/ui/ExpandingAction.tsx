import { VariantProps } from "class-variance-authority";
import { MouseEvent, ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { buttonStyles } from "./button-styles";

interface Props extends Pick<VariantProps<typeof buttonStyles>, "intent"> {
  /** A 16px icon. */
  icon: ReactNode;
  label: string;
  /** Longer hint for the tooltip; defaults to the label. */
  title?: string;
  /** Renders a link instead of a button. */
  to?: string;
  onClick?: (event: MouseEvent) => void;
  /**
   * The edge the action stays anchored to while it expands: `end` grows to the
   * left (actions at the right of a row), `start` grows to the right.
   */
  anchor?: "start" | "end";
}

/**
 * A compact action: from `sm` up it shows only its icon and reveals the label
 * on hover or keyboard focus. The label grows over the neighbouring content
 * instead of pushing it, so the row never reflows. On touch-sized screens,
 * where there is no hover, the label is always visible.
 */
export default function ExpandingAction({
  icon,
  label,
  title,
  to,
  onClick,
  intent = "secondary",
  anchor = "end",
}: Props) {
  const className = cn(
    buttonStyles({ intent, size: "xs", padding: "none" }),
    "group/expand h-7 gap-0 px-[5px]!"
  );

  const content = (
    <>
      {icon}
      <span className="overflow-hidden pl-1.5 pr-1 transition-[max-width,opacity,padding] duration-200 sm:max-w-0 sm:px-0 sm:opacity-0 sm:group-hover/expand:max-w-72 sm:group-hover/expand:pl-1.5 sm:group-hover/expand:pr-1 sm:group-hover/expand:opacity-100 sm:group-focus-visible/expand:max-w-72 sm:group-focus-visible/expand:pl-1.5 sm:group-focus-visible/expand:pr-1 sm:group-focus-visible/expand:opacity-100">
        {label}
      </span>
    </>
  );

  return (
    // The slot keeps the icon-only footprint; the action itself is lifted out
    // of the flow so that expanding it cannot move anything around it.
    <span className="relative inline-flex h-7 shrink-0 sm:w-7">
      {/* Opaque backing: tonal fills are translucent in dark mode and would
          let the covered content show through. */}
      <span
        className={cn(
          "inline-flex rounded-md bg-card sm:absolute sm:top-0 sm:z-10 sm:hover:z-20",
          anchor === "end" ? "sm:right-0" : "sm:left-0"
        )}
      >
        {to ? (
          <Link
            to={to}
            title={title ?? label}
            aria-label={label}
            onClick={onClick}
            className={className}
          >
            {content}
          </Link>
        ) : (
          <button
            type="button"
            title={title ?? label}
            aria-label={label}
            onClick={onClick}
            className={className}
          >
            {content}
          </button>
        )}
      </span>
    </span>
  );
}
