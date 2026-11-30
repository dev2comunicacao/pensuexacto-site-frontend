import BlogPostForm from "@/components/blog/blog-post-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <BlogPostForm postId={id} />;
}
