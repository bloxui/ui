import type { Metadata } from "next";
import { BlogPostsBlock } from "@/components/blocks/blog-posts";
import { posts } from "@/lib/content";

export const metadata: Metadata = {
  title: "Blog",
  description: "Ideas and lessons on building products people love.",
};

export default function BlogPage() {
  return (
    <BlogPostsBlock
      title="Blog"
      description="Ideas and lessons on building products people love, from our team and our customers."
      posts={posts}
      headingLevel="h1"
      viewAllHref={null}
    />
  );
}
