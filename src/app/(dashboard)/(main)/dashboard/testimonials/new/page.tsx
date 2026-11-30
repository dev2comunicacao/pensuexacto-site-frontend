import TestimonialForm from "@/components/testimonials/testimonial-form";
import { requireContentManager } from "@/lib/session";

export const instant = false;

export default async function NewTestimonialPage() {
  await requireContentManager();
  return <TestimonialForm />;
}
