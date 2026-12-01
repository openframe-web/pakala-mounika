import { ImageResponse } from "next/og";
import { brand } from "@/lib/brand";

export const alt = `${brand.name}: handmade laddus and Telugu sweets`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#2e1a10", color: "#fffcf6", padding: 80, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 700 }}>
          <div style={{ fontSize: 28, letterSpacing: 8, color: "#d8b571", textTransform: "uppercase" }}>{brand.descriptor}</div>
          <div style={{ fontSize: 96, marginTop: 20, fontFamily: "serif" }}>{brand.name}</div>
          <div style={{ fontSize: 36, marginTop: 24, color: "#f1e4cc" }}>Hand-rolled laddus and Telugu treats, made fresh after you order.</div>
        </div>
        <div style={{ width: 300, height: 300, borderRadius: 300, background: "radial-gradient(circle at 38% 32%, #ffd57e, #e3891f 60%, #a8510c)", display: "flex" }} />
      </div>
    ),
    size,
  );
}
