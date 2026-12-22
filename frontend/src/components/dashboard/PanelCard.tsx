import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PanelCardProps {
  title: string;
  /** Sits under the title, e.g. "Based on your batch and branch". */
  subtitle?: string;
  /** Right of the header — usually a "View all" link. */
  action?: ReactNode;
  /** Centred strip along the bottom edge, e.g. "Browse directory". */
  footer?: ReactNode;
  className?: string;
  /** Override the body padding when rows need to bleed to the card edge. */
  bodyClassName?: string;
  children: ReactNode;
}

// The shell every Home rail module shares. Graphite keeps it flat: no card,
// no shadow — a heading, the rows, and an optional footer link, sitting
// straight on the white page sheet.
export const PanelCard = ({
  title,
  subtitle,
  action,
  footer,
  className,
  bodyClassName,
  children,
}: PanelCardProps) => (
  <section
    className={cn(
      "flex flex-col",
      className
    )}
  >
    <header className="flex items-baseline justify-between gap-4 pb-3">
      <div className="min-w-0">
        <h2 className="dash-h2">{title}</h2>
        {subtitle && (
          <p className="text-body-sm text-muted-foreground">{subtitle}</p>
        )}
      </div>
      {action}
    </header>

    <div className={cn("flex-1", bodyClassName)}>{children}</div>

    {footer && (
      <div className="pt-3">
        {footer}
      </div>
    )}
  </section>
);

export default PanelCard;
