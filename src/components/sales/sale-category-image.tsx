type SaleCategoryImageProps = {
  src: string;
  alt: string;
  isSvg?: boolean;
  className?: string;
};

export default function SaleCategoryImage({ src, alt, isSvg, className }: SaleCategoryImageProps) {
  const svg = isSvg ?? /\.svg(?:$|[?#])/i.test(src);
  const [inlineSvg, setInlineSvg] = useState<{ src: string; content: string } | null>(null);

  useEffect(() => {
    if (!svg || src.startsWith("blob:")) return;
    const controller = new AbortController();
    void fetch(src, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Não foi possível carregar o SVG.");
        return response.text();
      })
      .then((content) => {
        if (/<svg\b/i.test(content)) setInlineSvg({ src, content });
      })
      .catch(() => {
        if (!controller.signal.aborted) setInlineSvg(null);
      });
    return () => controller.abort();
  }, [src, svg]);

  if (svg) {
    if (inlineSvg?.src === src) {
      return (
        <span
          role="img"
          aria-label={alt}
          className={`inline-grid m-0! place-items-center overflow-hidden text-gray-700 dark:text-gray-200 [&_svg]:h-full [&_svg]:w-full ${className ?? ""}`}
          dangerouslySetInnerHTML={{ __html: inlineSvg.content }}
        />
      );
    }

    if (!src.startsWith("blob:")) {
      return <span role="img" aria-label={alt} className={`inline-block ${className ?? ""}`} />;
    }

    return (
      <span
        role="img"
        aria-label={alt}
        className={`inline-grid place-items-center overflow-hidden text-gray-700 dark:text-gray-200 ${className ?? ""}`}
      >
        <span
          className="size-full bg-current"
          style={{
            maskImage: `url("${src}")`,
            maskRepeat: "no-repeat",
            maskPosition: "center",
            maskSize: "contain",
            WebkitMaskImage: `url("${src}")`,
            WebkitMaskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            WebkitMaskSize: "contain",
          }}
        />
      </span>
    );
  }

  return <img src={src} alt={alt} width={640} height={480} className={className} />;
}
import { useEffect, useState } from "react";
