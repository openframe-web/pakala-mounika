"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ProductArt } from "../ProductArt";

export function ProductGallery({ images, art, name }: { images: { url: string; alt: string | null }[]; art: string | null; name: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const current = images[i];
  return (
    <div className="lg:sticky lg:top-28">
      <div
        className="relative aspect-square overflow-hidden rounded-[2rem] bg-sand shadow-soft"
        onMouseMove={(e) => {
          if (!current) return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {current ? (
          <Image
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-300"
            style={zoom ? { transform: "scale(1.8)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            unoptimized={current.url.startsWith("/media/")}
          />
        ) : (
          <ProductArt art={art} title={name} className="h-full w-full" />
        )}
      </div>
      {current?.url.startsWith("/photos/") && (
        <p className="mt-3 text-xs text-muted">
          Representative photo of {name}, not of our own batch.{" "}
          <Link href="/photo-credits" className="underline underline-offset-2 hover:text-cocoa">Photo credit</Link>
        </p>
      )}
      {images.length > 1 && (
        <div className="mt-4 grid grid-cols-5 gap-3">
          {images.map((img, k) => (
            <button
              key={img.url}
              onClick={() => setI(k)}
              aria-label={`Show image ${k + 1}`}
              aria-current={k === i}
              className={`relative aspect-square overflow-hidden rounded-2xl border-2 transition ${k === i ? "border-cocoa" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={img.url} alt="" fill sizes="120px" className="object-cover" unoptimized={img.url.startsWith("/media/")} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
