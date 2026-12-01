import Image from "next/image";
import { photo } from "@/lib/photos";
import { ProductArt } from "./ProductArt";

/** A real photograph from the photo registry, or the illustration fallback. */
export function Picture({
  k,
  art,
  className = "",
  sizes = "(min-width: 1024px) 33vw, 50vw",
  priority = false,
  title,
}: {
  k: string;
  art: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  title?: string;
}) {
  const p = photo(k);
  if (p) return <Image src={p.src} alt={p.alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />;
  return <ProductArt art={art} title={title} priority={priority} className={`absolute inset-0 h-full w-full ${className}`} />;
}
