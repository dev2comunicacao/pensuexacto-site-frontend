import BlogPostForm from "@/components/blog/blog-post-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function NewBlogPostPage() {
  await requireContentManager();
  return <BlogPostForm />;
}
