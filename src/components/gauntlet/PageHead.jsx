import Reveal from "@/components/ui/reveal";

export default function PageHead({ eyebrow, title, intro, children }) {
  return (
    <header className="max-w-2xl">
      <Reveal>
        <p className="text-[10.5px] uppercase tracking-[0.22em] text-white/40">{eyebrow}</p>
      </Reveal>
      <Reveal delay={60}>
        <h1 className="mt-4 font-display text-[38px] leading-[1.05] text-white sm:text-[52px]">
          {title}
        </h1>
      </Reveal>
      {intro && (
        <Reveal delay={120}>
          <p className="mt-5 text-[13.5px] leading-[1.85] text-white/55">{intro}</p>
        </Reveal>
      )}
      {children && <Reveal delay={180}>{children}</Reveal>}
    </header>
  );
}