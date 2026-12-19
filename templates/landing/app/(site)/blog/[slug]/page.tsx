import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BlogPostsBlock } from "@/components/blocks/blog-posts";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { posts } from "@/lib/content";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  return post ? { title: post.title, description: post.excerpt } : {};
}

const longDate = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export default async function PostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();
  const others = posts.filter((item) => item.slug !== slug);

  return (
    <>
      <article className="bg-bg px-4 pt-12 pb-16 sm:px-6 sm:pt-16">
        <div className="mx-auto max-w-2xl">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-sm text-sm text-muted outline-none hover:text-fg focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ArrowLeft aria-hidden="true" className="size-4" /> All posts
          </Link>
          <header className="mt-8 space-y-5 border-b border-border pb-8">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
              <Badge tone="brand" size="sm">{post.category}</Badge>
              <time dateTime={post.date}>{longDate.format(new Date(post.date))}</time>
              {post.readingTime ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{post.readingTime}</span>
                </>
              ) : null}
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">{post.title}</h1>
            <p className="text-lg text-pretty text-muted">{post.excerpt}</p>
            <div className="flex items-center gap-3">
              <Avatar name={post.author.name} src={post.author.avatar} />
              <p className="text-sm font-medium">{post.author.name}</p>
            </div>
          </header>
          <div className="mt-8 space-y-5 text-base leading-8 text-fg/90">
            {post.body.map((paragraph) =>
              paragraph.startsWith("## ") ? (
                <h2 key={paragraph} className="pt-4 text-2xl font-semibold tracking-tight text-fg">
                  {paragraph.slice(3)}
                </h2>
              ) : (
                <p key={paragraph}>{paragraph}</p>
              ),
            )}
          </div>
        </div>
      </article>
      {others.length ? (
        <div className="border-t border-border">
          <BlogPostsBlock id="more" title="Keep reading" description="" posts={others} viewAllHref="/blog" />
        </div>
      ) : null}
    </>
  );
}
