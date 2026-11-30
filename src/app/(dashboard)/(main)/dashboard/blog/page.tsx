import BlogPostList from "@/components/blog/blog-post-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function BlogPage() {
  await connection();
  await requireContentManager();
  return <BlogPostList />;
}
