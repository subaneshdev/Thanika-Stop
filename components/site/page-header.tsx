import { Kolam, RouteBoard } from "@/components/kolathur-vectors";
import { cn } from "@/lib/utils";

/** Paper page header with an MTC route board eyebrow, used on inner pages. */
export function PageHeader({
  title,
  intro,
  routeFrom,
  routeTo,
  className,
  children,
}: {
  title: string;
  intro?: string;
  routeFrom?: string;
  routeTo?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header
      className={cn(
        "paper-grain kolam-texture relative overflow-hidden border-b border-border pt-[calc(var(--header-h)+32px)] pb-10",
        className,
      )}
    >
      <Kolam aria-hidden className="absolute -top-6 -right-10 h-56 w-56 opacity-15" />
      <div className="relative mx-auto max-w-5xl space-y-4 px-4 sm:px-6">
        {routeFrom && routeTo ? <RouteBoard from={routeFrom} to={routeTo} /> : null}
        <h1 className="font-display text-[clamp(36px,7vw,72px)] text-tvk-maroon">{title}</h1>
        {intro ? <p className="max-w-2xl text-lg text-charcoal">{intro}</p> : null}
        {children}
      </div>
    </header>
  );
}
