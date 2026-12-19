export default function PageHead({ eyebrow, title, intro, children }) {
  return (
    <header className="max-w-2xl">
      <p className="animate-rise text-[10.5px] uppercase tracking-[0.22em] text-white/40">
        {eyebrow}
      </p>
      <h1 className="mt-4 animate-rise font-display text-[38px] leading-[1.05] text-white [animation-delay:60ms] sm:text-[52px]">
        {title}
      </h1>
      {intro && (
        <p className="mt-5 animate-rise text-[13.5px] leading-[1.85] text-white/55 [animation-delay:120ms]">
          {intro}
        </p>
      )}
      {children && <div className="animate-rise [animation-delay:180ms]">{children}</div>}
    </header>
  );
}