import TestimonialForm from "@/components/testimonials/testimonial-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  await requireContentManager();
  const { id } = await params;
  return <TestimonialForm testimonialId={id} />;
}
