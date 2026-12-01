import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-cream px-6 text-center">
      <div>
        <p className="font-telugu text-xl text-gold">అయ్యో!</p>
        <h1 className="mt-3 text-5xl">This page wandered off</h1>
        <p className="mt-4 text-brown-soft">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">Go home</Link>
          <Link href="/shop" className="btn btn-outline">Visit the shop</Link>
        </div>
      </div>
    </div>
  );
}
