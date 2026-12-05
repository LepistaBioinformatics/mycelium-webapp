import { cva, VariantProps } from "class-variance-authority";
import {
  projectVariants,
  projectDefaultVariants,
} from "@/constants/shared-component-styles";
import { ComponentProps, createContext, ReactNode, useContext } from "react";

const { width, height, padding, margin } = projectVariants;

// ? ---------------------------------------------------------------------------
// ? Card Container
// ? ---------------------------------------------------------------------------

// Where the nearest card is drawn: as a box of its own, or straight on the
// page (see `Plain` below).
const SurfaceContext = createContext<"card" | "plain">("card");

const cardContainerStyles = cva("text-muted-foreground", {
    variants: {
      surface: {
        card: "p-2 rounded-xl border border-brand-600/25 dark:border-brand-400/20 shadow-card bg-card",
        plain: "",
      },
      height,
      padding,
      margin,
      textAlign: {
        left: "text-left",
        center: "text-center",
        right: "text-right",
      },
      width: {
        ...width,
        full: "w-full md:w-fit lg:min-w-3/4 2xl:min-w-2/4",
        alwaysFull: "w-full",
        gridSpan: "grid-cols-1 md:grid-cols-2",
      },
      dashed: {
        true: "border-dashed",
        false: "",
      },
      flex1: {
        true: "flex-none sm:flex-1",
        false: "",
      },
      flex: {
        col: "flex flex-col",
        row: "flex flex-row",
        none: "",
      },
      group: {
        true: "group",
      },
      // Wide content (tables) scrolls sideways inside the card. The card
      // never caps its own height: the page region around it is the one
      // vertical scroller, so there is no scroll inside a scroll.
      scroll: {
        true: "overflow-auto scrollbar max-h-fit",
        false: "",
      },
    },
    defaultVariants: {
      ...projectDefaultVariants,
      surface: "card",
      padding: "md",
      textAlign: "left",
      group: false,
      scroll: true,
    },
});

interface CardContainerProps
  extends BaseProps,
    Omit<VariantProps<typeof cardContainerStyles>, "surface"> {}

function CardContainer({
  height,
  width,
  padding,
  flex,
  textAlign,
  dashed,
  flex1,
  group,
  scroll,
  ...props
}: CardContainerProps) {
  const surface = useContext(SurfaceContext);

  // A plain card has no box, so the size and padding its caller asked for
  // do not apply: it is as wide as its region and as tall as its content.
  const className =
    surface === "plain"
      ? cardContainerStyles({
          surface,
          height: "fit",
          width: "alwaysFull",
          padding: "none",
          flex,
          textAlign,
          group,
          scroll,
        })
      : cardContainerStyles({
          height,
          width,
          padding,
          flex,
          textAlign,
          dashed,
          flex1,
          group,
          scroll,
        });

  return (
    // Cards nested inside this one are boxes again
    <SurfaceContext.Provider value="card">
      <div id="CardContainer" className={className} {...props} />
    </SurfaceContext.Provider>
  );
}

/**
 * Draws the cards directly inside it without a box (no border, background
 * or shadow), for regions that already frame their content, such as a tab
 * pane.
 */
function Plain({ children }: { children: ReactNode }) {
  return (
    <SurfaceContext.Provider value="plain">{children}</SurfaceContext.Provider>
  );
}

// ? ---------------------------------------------------------------------------
// ? Header Container
// ? ---------------------------------------------------------------------------

const headerStyles = cva("font-display text-xl font-semibold tracking-tight text-card-foreground py-3", {
  variants: {},
});

interface HeaderCardProps
  extends BaseProps,
    VariantProps<typeof headerStyles> {}

function Header({ ...props }: HeaderCardProps) {
  return <div id="CardHeader" className={headerStyles({})} {...props} />;
}

// ? ---------------------------------------------------------------------------
// ? Body Container
// ? ---------------------------------------------------------------------------

const bodyStyles = cva("py-2 text-zinc-700 dark:text-zinc-300 scrollbar", {
  variants: {
    flex: {
      col: "flex flex-col",
      row: "flex flex-row",
      center: "flex justify-center items-center",
      around: "flex justify-around items-around",
      between: "flex justify-between items-between",
      start: "flex justify-start items-start",
      end: "flex justify-end items-end",
      none: "",
    },
    gap: {
      1: "gap-1",
      2: "gap-2",
      3: "gap-3",
      4: "gap-4",
      8: "gap-8",
      16: "gap-16",
    },
    justify: {
      start: "justify-start",
      center: "justify-center",
      end: "justify-end",
      between: "justify-between",
      around: "justify-around",
    },
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
    },
    width: {
      full: "w-full",
      min: "w-min",
      max: "w-max",
      fit: "w-fit",
    },
  },
  defaultVariants: {
    flex: "none",
    justify: "start",
    width: "full",
    align: "start",
  },
});

interface BodyCardProps
  extends BaseProps,
    ComponentProps<"div">,
    VariantProps<typeof bodyStyles> {}

function Body({ flex, gap, justify, width, align, ...props }: BodyCardProps) {
  return (
    <div
      id="CardBody"
      className={bodyStyles({ flex, gap, justify, width, align })}
      {...props}
    />
  );
}

// ? ---------------------------------------------------------------------------
// ? Composite Container
// ? ---------------------------------------------------------------------------

const Card = Object.assign(CardContainer, { Header, Body, Plain });

export default Card;
