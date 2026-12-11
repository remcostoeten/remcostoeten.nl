import Link from "next/link";
import { getTopic, getTopics } from "@/core/components/blog/posts";
import { PageHeader } from "@/core/components/ui/page-header";
import { SectionBand } from "@/core/components/ui/section-band";
import { pageSEO } from "@/core/lib/seo";

export const metadata = pageSEO({
  title: "Blog topics",
  description:
    "Browse Remco Stoeten's blog by topic: engineering write-ups, step-by-step guides and personal posts about tools he builds.",
  path: "/blog/topics",
});

export default function TopicsPage() {
  const topics = getTopics();

  return (
    <>
      <PageHeader
        lead="Every post is filed under one topic. Pick one to see everything in it."
        meta={`${topics.length} topics`}
        title="Topics"
        trail={[
          { href: "/blog", label: "Blog" },
          { href: "/blog/topics", label: "Topics" },
        ]}
      />
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <div className="ps-body grid gap-3 sm:grid-cols-3">
          {topics.map((topic) => {
            const latest = getTopic(topic.slug)?.posts.slice(0, 3) ?? [];
            return (
              <Link
                className="ps-card block outline-none focus-visible:border-foreground/40"
                href={`/blog/topics/${topic.slug}`}
                key={topic.slug}
                prefetch
              >
                <span className="ps-card-in block h-full px-4 py-3">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="font-reckless text-[19px] font-light text-foreground">
                      {topic.name}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {topic.count} {topic.count === 1 ? "post" : "posts"}
                    </span>
                  </span>
                  <span className="mt-3 block space-y-1.5">
                    {latest.map((post) => (
                      <span
                        className="line-clamp-1 block text-[13px] text-muted-foreground"
                        key={post.slug}
                      >
                        {post.title}
                      </span>
                    ))}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
