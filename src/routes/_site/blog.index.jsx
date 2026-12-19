import { createFileRoute, Link } from "@tanstack/react-router";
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

function BlogPage() {
  return (
    <>
      <PageHead
        eyebrow="Blog"
        title="Notes from the lab"
        intro="Short pieces on prompt injection, agent behaviour, and what a test result is actually worth."
      />

      <div className="mt-12 border-y border-white/[0.08]">
        {posts.map((p, i) => (
          <Reveal
            key={p.slug}
            delay={i * 70}
            className="border-b border-white/[0.08] last:border-0"
          >
            <article className="py-7">
              <div className="flex flex-wrap items-center gap-2.5 text-[10px] uppercase tracking-[0.16em] text-white/30">
                <span>{formatDate(p.date)}</span>
                <span className="text-white/15">·</span>
                <span>{p.minutes} min read</span>
              </div>
              <h2 className="mt-3 font-display text-[24px] leading-[1.2] text-white">{p.title}</h2>
              <p className="mt-2.5 max-w-xl text-[12.5px] leading-[1.8] text-white/45">{p.excerpt}</p>
              <Link
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="link-sweep mt-4 inline-flex text-[12px] text-white/70 transition-colors hover:text-white"
              >
                Read the piece
              </Link>
            </article>
          </Reveal>
        ))}
      </div>
    </>
  );
}