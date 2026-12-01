export function PageHero({ eyebrow, title, intro, telugu }: { eyebrow?: string; title: React.ReactNode; intro?: React.ReactNode; telugu?: string }) {
  return (
    <section className="grain border-b border-line bg-cream">
      <div className="container-x max-w-4xl py-16 text-center sm:py-20">
        {telugu && <p className="font-telugu text-lg text-gold">{telugu}</p>}
        {eyebrow && <p className="eyebrow mt-2">{eyebrow}</p>}
        <h1 className="mt-4 text-[2.6rem] leading-[1.04] sm:text-[3.8rem]">{title}</h1>
        {intro && <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-brown-soft">{intro}</p>}
      </div>
    </section>
  );
}
