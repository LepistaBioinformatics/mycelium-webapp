import { useEffect, useId, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Boxes,
  Fingerprint,
  MonitorSmartphone,
  ShieldCheck,
} from "lucide-react";
import Typography from "@/components/ui/Typography";
import { cn } from "@/lib/utils";

const WIDTH = 1000;
const HEIGHT = 240;
const Y = HEIGHT / 2;
const START = 110;
const END = 890;
const RADIUS = 44;
const ICON = 38;

const STEPS = [
  { key: "request", x: START, icon: MonitorSmartphone, tone: "infra" },
  { key: "identity", x: 390, icon: Fingerprint, tone: "infra" },
  { key: "policy", x: 610, icon: ShieldCheck, tone: "brand" },
  { key: "service", x: END, icon: Boxes, tone: "brand" },
] as const;

const TONES = {
  infra: "text-infra-600 dark:text-infra-400",
  brand: "text-brand-500 dark:text-brand-300",
};

// How much of the pinned scroll moves the request; the rest holds the last step.
const TRAVEL = 0.8;

const tKey = "screens.HomePage.features";

/**
 * "Why" section of the landing page: the path of one request through the
 * gateway. The section is taller than the screen and its content is pinned, so
 * scrolling moves the request along the line instead of moving the page.
 */
export default function FlowDiagram() {
  const { t } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const gradientId = useId();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const span = rect.height - window.innerHeight;
      const scrolled = span > 0 ? -rect.top / span : 1;
      const progress = Math.min(1, Math.max(0, scrolled / TRAVEL));

      section.style.setProperty("--flow", progress.toFixed(4));
      setStage(
        STEPS.reduce(
          (reached, step, index) =>
            progress >= (step.x - START) / (END - START) - 0.02
              ? index
              : reached,
          0
        )
      );
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-10 h-[260vh] shrink-0 border-t border-border bg-muted/70 backdrop-blur-sm dark:bg-surface-900/80"
    >
      <div className="sticky top-0 flex h-dvh flex-col justify-center gap-6 px-6 py-10 sm:gap-10">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 text-center">
          <Typography as="h2" center decoration="bold">
            {t(`${tKey}.title`)}
          </Typography>
          <p className="font-display text-lg leading-snug tracking-tight text-muted-foreground sm:text-xl">
            {t(`${tKey}.lead`)}
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-3xl">
          <span className="absolute left-1/2 top-0 -translate-x-1/2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:text-xs">
            {t(`${tKey}.gateway`)}
          </span>

          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="block w-full"
            aria-hidden
          >
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1={START}
                x2={END}
              >
                <stop offset="0" className="[stop-color:var(--color-infra-500)]" />
                <stop offset="1" className="[stop-color:var(--color-brand-400)]" />
              </linearGradient>
            </defs>

            {/* The gateway: identity and policy live inside it */}
            <rect
              x={280}
              y={40}
              width={440}
              height={160}
              rx={28}
              className="fill-card/60 stroke-foreground/20"
              strokeWidth={1.5}
              strokeDasharray="6 8"
            />

            {/* Other downstream services, reached the same way */}
            <g
              className={cn(
                "fill-none transition-opacity duration-500 motion-reduce:transition-none",
                TONES.brand,
                stage === 3 ? "opacity-70" : "opacity-15"
              )}
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d={`M760 ${Y} C 800 ${Y}, 800 28, 850 28`} />
              <path d={`M760 ${Y} C 800 ${Y}, 800 ${HEIGHT - 28}, 850 ${HEIGHT - 28}`} />
              <circle cx={862} cy={28} r={12} />
              <circle cx={862} cy={HEIGHT - 28} r={12} />
            </g>

            {/* Track, then the part the request has already travelled */}
            <line
              x1={START}
              x2={END}
              y1={Y}
              y2={Y}
              className="stroke-foreground/15"
              strokeWidth={2}
            />
            <line
              x1={START}
              x2={END}
              y1={Y}
              y2={Y}
              pathLength={1}
              stroke={`url(#${gradientId})`}
              strokeWidth={4}
              strokeLinecap="round"
              strokeDasharray={1}
              style={{ strokeDashoffset: "calc(1 - var(--flow, 0))" }}
            />

            {STEPS.map((step, index) => {
              const Icon = step.icon;
              const reached = index <= stage;

              return (
                <g
                  key={step.key}
                  className={cn(
                    "transition-colors duration-500 motion-reduce:transition-none",
                    reached ? TONES[step.tone] : "text-foreground/30"
                  )}
                >
                  <circle
                    cx={step.x}
                    cy={Y}
                    r={RADIUS}
                    className="fill-card"
                    stroke="currentColor"
                    strokeWidth={reached ? 3 : 2}
                  />
                  <Icon
                    x={step.x - ICON / 2}
                    y={Y - ICON / 2}
                    width={ICON}
                    height={ICON}
                    strokeWidth={1.75}
                  />
                </g>
              );
            })}

            {/* The request itself; it is absorbed by the service on arrival */}
            <g
              className={cn(
                "transition-opacity duration-300 motion-reduce:transition-none",
                stage === 3 && "opacity-0"
              )}
              style={{
                transform: `translateX(calc(var(--flow, 0) * ${END - START}px))`,
              }}
            >
              <circle
                cx={START}
                cy={Y}
                r={16}
                fill={`url(#${gradientId})`}
                opacity={0.25}
              />
              <circle cx={START} cy={Y} r={7} fill={`url(#${gradientId})`} />
            </g>
          </svg>

          <div className="relative mt-2 h-5">
            {STEPS.map((step, index) => (
              <span
                key={step.key}
                style={{ left: `${(step.x / WIDTH) * 100}%` }}
                className={cn(
                  "absolute -translate-x-1/2 whitespace-nowrap font-mono text-[10px] uppercase tracking-widest transition-colors duration-500 motion-reduce:transition-none sm:text-xs",
                  index <= stage ? "text-foreground" : "text-muted-foreground/60"
                )}
              >
                {t(`${tKey}.steps.${step.key}.label`)}
              </span>
            ))}
          </div>
        </div>

        {/* Every step stays in the document; only the current one is shown */}
        <ol className="mx-auto grid w-full max-w-xl text-center">
          {STEPS.map((step, index) => (
            <li
              key={step.key}
              className={cn(
                "col-start-1 row-start-1 flex flex-col gap-2 transition-opacity duration-500 motion-reduce:transition-none",
                index === stage ? "opacity-100" : "opacity-0"
              )}
            >
              <Typography as="h5" center decoration="semibold">
                {t(`${tKey}.steps.${step.key}.title`)}
              </Typography>
              <Typography as="p" center decoration="smooth">
                {t(`${tKey}.steps.${step.key}.description`)}
              </Typography>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
