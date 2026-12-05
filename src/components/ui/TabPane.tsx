import { ReactNode } from "react";
import Card from "@/components/ui/Card";

/**
 * Content region beside a `VerticalTabNav`. It grows with its content (the
 * page scrolls, the tabs stick), and every tab's content sits directly on
 * the page background, so all tabs share the same frame.
 */
export default function TabPane({ children }: { children: ReactNode }) {
  return (
    <div className="flex-1 min-w-0 pt-4 sm:pt-0 sm:pl-6 sm:pb-6">
      <Card.Plain>{children}</Card.Plain>
    </div>
  );
}
