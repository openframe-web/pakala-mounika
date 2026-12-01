import Image from "next/image";
import { ProductArt } from "./ProductArt";

export function ProductImage({
  image,
  art,
  alt,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw",
  priority = false,
  className = "",
}: {
  image: string | null;
  art: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className={`object-cover ${className}`}
        unoptimized={image.startsWith("/media/")}
      />
    );
  }
  return <ProductArt art={art} title={alt} priority={priority} className={`absolute inset-0 h-full w-full ${className}`} />;
}
