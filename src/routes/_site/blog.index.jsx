import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import PageHead from "@/components/gauntlet/PageHead";
import Reveal from "@/components/ui/reveal";
import { formatDate, posts } from "@/lib/blog";

export const Route = createFileRoute("/_site/blog/")({
  head: () => ({
    meta: [
      { title: "Notes · EL-VERIFY" },
      {
        name: "description",
        content:
          "Short notes on prompt injection, agent behaviour and how to test a browsing assistant honestly.",
      },
    ],
  }),
  component: BlogPage,
});

function Meta({ post, latest }) {
  return (
    <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-white/30">
      {latest && (
        <span className="rounded-full border border-white/15 px-2.5 py-1 text-white/55">Latest</span>
      )}
      <span>{formatDate(post.date)}</span>
      <span className="text-white/15">/</span>
      <span>{post.minutes} min read</span>
    </div>
  );
}

function BlogPage() {
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const [featured, ...rest] = ordered;

  return (
    <>
      <PageHead
        eyebrow="Blog"
        title="Notes from the lab"
        intro="Short pieces on prompt injection, agent behaviour, and what a test result is actually worth."
      />

      <Reveal delay={100} className="mt-12">
        <Link
          to="/blog/$slug"
          params={{ slug: featured.slug }}
          className="group block rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.04] sm:p-9"
        >
          <Meta post={featured} latest />
          <h2 className="mt-6 max-w-[24ch] font-display text-[30px] leading-[1.1] text-white sm:text-[40px]">
            {featured.title}
          </h2>
          <p className="mt-4 max-w-xl text-[13.5px] leading-[1.85] text-white/45">
            {featured.excerpt}
          </p>
          <span className="mt-7 inline-flex items-center gap-2 text-[12px] text-white/70 transition-all duration-300 group-hover:gap-3 group-hover:text-white">
            Read the piece
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
      </Reveal>

      <div className="mt-6 divide-y divide-white/[0.08] border-y border-white/[0.08]">
        {rest.map((p, i) => (
          <Reveal key={p.slug} delay={i * 70}>
            <Link
              to="/blog/$slug"
              params={{ slug: p.slug }}
              className="group grid gap-3 py-7 transition-colors hover:bg-white/[0.015] sm:grid-cols-[150px_minmax(0,1fr)_20px] sm:items-baseline sm:gap-8"
            >
              <div className="text-[10px] uppercase leading-[1.9] tracking-[0.16em] text-white/30">
                {formatDate(p.date)}
                <span className="mt-1 block normal-case tracking-normal text-white/20">
                  {p.minutes} min read
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-[22px] leading-[1.25] text-white transition-colors duration-300 group-hover:text-white/75">
                  {p.title}
                </h3>
                <p className="mt-2 max-w-xl text-[12.5px] leading-[1.8] text-white/40">
                  {p.excerpt}
                </p>
              </div>
              <ArrowUpRight className="hidden h-4 w-4 text-white/25 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white sm:block" />
            </Link>
          </Reveal>
        ))}
      </div>

      <Reveal delay={100}>
        <p className="mt-8 max-w-[52ch] text-[12px] leading-[1.85] text-white/30">
          Written while building the harness. If a claim here stops being true, the note changes with
          it.
        </p>
      </Reveal>
    </>
  );
}