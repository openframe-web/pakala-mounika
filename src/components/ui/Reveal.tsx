/**
 * Scroll reveal using CSS scroll-driven animations. Content is always
 * rendered visible (good for SEO, no-JS and slow devices); browsers that
 * support `animation-timeline: view()` add a gentle fade-up.
 */
export function Reveal({ children, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  return <div className={`reveal ${className}`}>{children}</div>;
}
