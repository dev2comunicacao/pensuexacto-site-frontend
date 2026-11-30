import { cn } from "@/utils";

interface TitleProps {
  tag?: string;
  className?: string;
  title: string;
  subtitle?: string;
}

export function Title({ tag, className, title, subtitle }: TitleProps) {
  return (
    <div className={cn("section-title", className)}>
      <span className="tag">{tag}</span>
      <h2 dangerouslySetInnerHTML={{ __html: title }} />
      {subtitle && <p>{subtitle}</p>}
    </div>
  )
}
