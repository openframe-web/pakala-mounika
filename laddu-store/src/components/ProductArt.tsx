/**
 * Illustrated stand-in shown when a product has no uploaded photograph.
 * The SVG is served as a cacheable file (/art/<kind>.<variant>.svg) so it
 * stays out of the page DOM and loads lazily.
 */
export const artUrl = (art: string | null) => `/art/${(art ?? "mix:mixture").replace(":", ".")}.svg`;

export function ProductArt({
  art,
  title,
  className,
  priority = false,
}: {
  art: string | null;
  title?: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={artUrl(art)}
      alt={title ?? ""}
      width={400}
      height={400}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={`object-cover ${className ?? ""}`}
    />
  );
}

export function HeroArt({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/art/hero.svg"
      alt="A brass plate piled high with golden boondi laddus, sesame laddus and marigolds"
      width={400}
      height={400}
      fetchPriority="high"
      className={`object-contain ${className ?? ""}`}
    />
  );
}
