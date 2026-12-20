import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/reveal";
import { formatDate, posts } from "@/lib/blog";

export const Route = createFileRoute("/_site/blog/$slug")({
  loader: ({ params }) => {
    const found = posts.find((p) => p.slug === params.slug);
    if (!found) throw notFound();
    return found;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.title ?? "Note"} · EL-VERIFY` },
      { name: "description", content: loaderData?.excerpt ?? "" },
    ],
  }),
  component: PostPage,
});

function nextNote(slug) {
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const at = ordered.findIndex((p) => p.slug === slug);
  return at === -1 ? ordered[0] : ordered[(at + 1) % ordered.length];
}

function PostPage() {
  const post = Route.useLoaderData();
  const next = nextNote(post.slug);

  return (
    <article className="mx-auto max-w-3xl">
      <Reveal>
        <Link
          to="/blog"
          className="group inline-flex items-center gap-2 text-[11.5px] text-white/40 transition-colors hover:text-white/80"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5" />
          All notes
        </Link>
      </Reveal>

      <Reveal delay={60}>
        <div className="mt-7 flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.16em] text-white/30">
          <span>{formatDate(post.date)}</span>
          <span className="text-white/15">/</span>
          <span>{post.minutes} min read</span>
        </div>

        <h1 className="mt-5 font-display text-[32px] leading-[1.08] text-white sm:text-[46px]">
          {post.title}
        </h1>
        <p className="mt-5 max-w-[58ch] border-l border-white/20 pl-5 text-[14px] leading-[1.9] text-white/55">
          {post.excerpt}
        </p>
      </Reveal>

      <div className="mt-10 border-t border-white/[0.08]">
        {post.body.map((block, i) =>
          block.type === "h2" ? (
            <Reveal key={i} delay={40}>
              <h2 className="mt-11 flex items-baseline gap-4 font-display text-[23px] leading-[1.3] text-white">
                <span className="h-px w-6 shrink-0 translate-y-[-4px] bg-white/25" />
                {block.text}
              </h2>
            </Reveal>
          ) : (
            <Reveal key={i} delay={40}>
              <p
                className={`mt-5 max-w-[64ch] text-[14px] leading-[1.95] text-white/55 ${
                  i === 0
                    ? "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-display first-letter:text-[40px] first-letter:leading-[0.8] first-letter:text-white"
                    : ""
                }`}
              >
                {block.text}
              </p>
            </Reveal>
          ),
        )}
      </div>

      <Reveal delay={60}>
        <Link
          to="/blog/$slug"
          params={{ slug: next.slug }}
          className="group mt-14 block rounded-2xl border border-white/10 bg-white/[0.02] p-6 transition duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.04]"
        >
          <p className="text-[10px] uppercase tracking-[0.16em] text-white/30">Next note</p>
          <div className="mt-3 flex items-start justify-between gap-4">
            <h2 className="font-display text-[22px] leading-[1.25] text-white">{next.title}</h2>
            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-white/25 transition-all duration-300 group-hover:translate-x-1 group-hover:text-white" />
          </div>
          <p className="mt-2 max-w-xl text-[12.5px] leading-[1.8] text-white/40">{next.excerpt}</p>
        </Link>
      </Reveal>

      <Reveal delay={80}>
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/[0.08] pt-8">
          <Link
            to="/test"
            className="rounded-full bg-white px-6 py-2.5 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97]"
          >
            Test your agent
          </Link>
          <Link
            to="/faq"
            className="rounded-full border border-white/15 px-6 py-2.5 text-[13px] text-white/80 transition duration-200 hover:-translate-y-px hover:border-white/35 hover:text-white active:scale-[0.97]"
          >
            Common questions
          </Link>
        </div>
      </Reveal>
    </article>
  );
}