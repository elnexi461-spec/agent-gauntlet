import { createFileRoute, Link, notFound } from "@tanstack/react-router";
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

function PostPage() {
  const post = Route.useLoaderData();

  return (
    <article className="max-w-2xl">
      <Link
        to="/blog"
        className="link-sweep text-[11.5px] text-white/40 transition-colors hover:text-white/80"
      >
        ← All notes
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-2.5 text-[10px] uppercase tracking-[0.16em] text-white/30">
        <span>{formatDate(post.date)}</span>
        <span className="text-white/15">·</span>
        <span>{post.minutes} min read</span>
      </div>

      <h1 className="mt-4 font-display text-[34px] leading-[1.1] text-white sm:text-[44px]">
        {post.title}
      </h1>
      <p className="mt-5 text-[13.5px] leading-[1.85] text-white/45">{post.excerpt}</p>

      <div className="mt-6 border-t border-white/[0.08] pt-2">
        {post.body.map((block, i) =>
          block.type === "h2" ? (
            <h2 key={i} className="mt-10 font-display text-[24px] leading-[1.25] text-white">
              {block.text}
            </h2>
          ) : (
            <p key={i} className="mt-5 text-[13.5px] leading-[1.9] text-white/55">
              {block.text}
            </p>
          ),
        )}
      </div>

      <div className="mt-12 border-t border-white/[0.08] pt-8">
        <Link
          to="/test"
          className="inline-flex rounded-full bg-white px-6 py-2.5 text-[13px] font-medium text-black transition duration-200 hover:-translate-y-px hover:opacity-85 active:scale-[0.97]"
        >
          Test your agent
        </Link>
      </div>
    </article>
  );
}