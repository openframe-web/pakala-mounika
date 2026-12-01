import { Star } from "lucide-react";

export function VegMark({ veg, className = "" }: { veg: boolean; className?: string }) {
  return (
    <span
      title={veg ? "Vegetarian" : "Non-vegetarian"}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${veg ? "border-leaf" : "border-chilli"} ${className}`}
    >
      {veg ? (
        <span className="h-2 w-2 rounded-full bg-leaf" />
      ) : (
        <span className="h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-chilli" />
      )}
      <span className="sr-only">{veg ? "Vegetarian" : "Non-vegetarian"}</span>
    </span>
  );
}

export function Stars({ value, size = 14, className = "" }: { value: number; size?: number; className?: string }) {
  return (
    <span role="img" className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={i <= Math.round(value) ? "fill-turmeric text-turmeric" : "fill-sand text-sand"}
          aria-hidden
        />
      ))}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
  telugu,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  align?: "center" | "left";
  telugu?: string;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {telugu && <p className="mb-2 font-telugu text-base text-gold">{telugu}</p>}
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="mt-3 text-[2rem] leading-[1.08] text-cocoa sm:text-[2.6rem]">{title}</h2>
      {intro && <p className="mt-4 text-[1.02rem] leading-relaxed text-brown-soft">{intro}</p>}
    </div>
  );
}
