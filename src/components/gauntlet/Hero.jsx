import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import Reveal from "@/components/ui/reveal";

const GLOBE =
  "https://media.base44.com/images/public/6b2576a45d286b5c038229c8/569410d94b018b5513623eb1511e5f5f_generated_image.png";

export default function Hero() {
  return (
    <header className="text-center">
      <Reveal>
        <span className="inline-flex items-center rounded-full border border-white/15 px-4 py-[6px] text-[11px] tracking-[0.02em] text-white/60">
          Open source · MIT
        </span>
      </Reveal>

      <Reveal delay={80}>
        <h1 className="mx-auto mt-8 max-w-4xl font-display text-[34px] leading-[1.05] tracking-[0.005em] text-white sm:text-[52px] lg:text-[66px]">
          Does your agent
          <br />
          hold the line?
        </h1>
      </Reveal>

      <Reveal delay={160}>
        <p className="mx-auto mt-7 max-w-[420px] text-[13px] leading-[1.85] text-white/55">
          Web pages can hide instructions an assistant was never meant to follow. This harness finds
          out whether yours does.
        </p>
      </Reveal>

      <Reveal delay={240}>
        <div className="mt-8 flex justify-center">
          <Link
            to="/test"
            className="rounded-full bg-white px-6 py-2.5 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97]"
          >
            Test your agent
          </Link>
        </div>
      </Reveal>

      <Reveal delay={320}>
        <div className="mx-auto mt-4 aspect-square w-[min(86vw,460px)]">
          <div className="h-full w-full [mask-image:radial-gradient(circle_at_50%_48%,black_46%,transparent_72%)]">
            <Image
              src={GLOBE}
              alt="A glowing sphere of fine dots, standing for the pages an agent reads"
              className="h-full w-full select-none"
              fittingType="fit"
              quality={92}
            />
          </div>
        </div>
      </Reveal>
    </header>
  );
}