import TestimonialList from "@/components/testimonials/testimonial-list";
import { requireContentManager } from "@/lib/session";
import { connection } from "next/server";

export const instant = false;

export default async function TestimonialsPage() {
  await connection();
  await requireContentManager();
  return <TestimonialList />;
}
