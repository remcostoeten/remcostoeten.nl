import Link from "next/link";
import { PostList } from "@/core/components/blog/post-list";
import { BLOG_DESCRIPTION, getPosts, getTopics } from "@/core/components/blog/posts";
import { PageHeader } from "@/core/components/ui/page-header";
import { SectionBand } from "@/core/components/ui/section-band";
import { pageSEO } from "@/core/lib/seo";

export const metadata = pageSEO({
  title: "Blog",
  description:
    "Posts by Remco Stoeten on TypeScript, React, Next.js, Postgres, Docker, CLI tools and the things he builds and ships.",
  path: "/blog",
});

export default function Blog() {
  const posts = getPosts();
  const topics = getTopics();

  return (
    <>
      <PageHeader
        lead={BLOG_DESCRIPTION}
        meta={`${posts.length} posts`}
        title="Blog"
        trail={[{ href: "/blog", label: "Blog" }]}
      />
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>All posts</h2>
          <span className="ps-meta">newest first</span>
        </header>
        <div className="ps-body">
          <PostList posts={posts} />
        </div>
      </section>
      <SectionBand />
      <section className="ps-sec" data-shown="">
        <header className="ps-head">
          <h2>Topics</h2>
          <Link className="ps-meta ps-crumb" href="/blog/topics">
            all topics
          </Link>
        </header>
        <div className="ps-body">
          <ul className="flex flex-wrap gap-2">
            {topics.map((topic) => (
              <li key={topic.slug}>
                <Link className="tag py-1" href={`/blog/topics/${topic.slug}`}>
                  {topic.name}
                  <span className="font-mono text-[11px] text-muted-foreground">{topic.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
