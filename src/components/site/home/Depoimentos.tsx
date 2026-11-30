"use client";

import { publicImageUrl } from "@/lib/public-image-url";
import Image from "next/image";
import { useState } from "react";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import { Swiper, SwiperSlide } from "swiper/react";
import { Title } from "../Title";

export type PublicTestimonial = {
  id: string;
  title: string;
  subtitle: string;
  content: string;
  imageUrl: string;
  sortOrder: number;
  updatedAt: string;
};

function plainText(content: string) {
  return content
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export function Depoimentos({ testimonials }: { testimonials: PublicTestimonial[] }) {
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <section className="container px-4 py-10 sm:px-6 sm:py-15 lg:px-0">
      <Title
        tag="DEPOIMENTOS"
        title="Nosso <strong>cartão de visitas</strong> é a satisfação dos <span>nossos clientes</span>"
        className="mx-auto max-w-[535px] text-center"
      />

      {testimonials.length > 0 && (
        <div className="mt-8 sm:mt-10">
          <Swiper
            slidesPerView={1}
            spaceBetween={16}
            breakpoints={{
              640: { spaceBetween: 24 },
            }}
            onSwiper={(instance) => {
              setSwiper(instance);
              setActiveIndex(instance.activeIndex);
            }}
            onSlideChange={(instance) => setActiveIndex(instance.activeIndex)}
            watchOverflow
            aria-label="Depoimentos de clientes"
          >
            {testimonials.map((testimonial) => {
              const image = publicImageUrl(
                testimonial.imageUrl,
                `/api/public/testimonials/${encodeURIComponent(testimonial.id)}/image`,
              );
              return (
                <SwiperSlide key={testimonial.id}>
                  <div className="grid grid-cols-1 items-start gap-5 sm:gap-7 md:grid-cols-[minmax(0,1fr)_262px] md:gap-12">
                    <p className="text-lg leading-7 font-light text-[#1F2D3D] sm:text-[22px] sm:leading-8 md:text-[26px] md:leading-[34px]">
                      &quot;{plainText(testimonial.content)}&quot;
                    </p>
                    <div className="flex min-h-[112px] w-full max-w-[262px] items-center justify-center justify-self-center bg-white px-6 py-5 shadow-[0px_2px_4px_#00000029] sm:min-h-[137px] sm:px-9 sm:py-[25px] md:justify-self-auto">
                      {image && (
                        <div className="relative h-[72px] w-full sm:h-[87px]">
                          <Image
                            src={image}
                            alt={testimonial.title}
                            fill
                            sizes="(min-width: 640px) 262px, 100vw"
                            loading="lazy"
                            className="object-contain"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="font-archivo text-project-navy mt-[31px] text-base leading-6 font-light sm:text-[20px] sm:leading-[26px]">
                    <span className="font-medium text-[#222222]">{testimonial.title}</span>
                    {", "}
                    {testimonial.subtitle}
                  </p>
                </SwiperSlide>
              );
            })}
          </Swiper>

          <div
            className="mt-4 flex justify-end gap-2 sm:mt-5 sm:gap-5"
            aria-label="Navegação dos depoimentos"
          >
            <button
              type="button"
              onClick={() => swiper?.slidePrev()}
              disabled={!swiper || activeIndex === 0}
              aria-label="Depoimento anterior"
              className="flex size-11 items-center justify-center text-[#1F2D3D] transition-colors hover:text-[#526477] disabled:cursor-default disabled:text-[#E2E8EE]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="24" viewBox="0 0 30 24">
                <path
                  id="Caminho_2722"
                  data-name="Caminho 2722"
                  d="M12,4l2.115,2.115L5.745,14.5H30v3H5.745l8.37,8.385L12,28,0,16Z"
                  transform="translate(0 -4)"
                  fill="currentColor"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => swiper?.slideNext()}
              disabled={!swiper || activeIndex >= testimonials.length - 1}
              aria-label="Próximo depoimento"
              className="flex size-11 items-center justify-center text-[#1F2D3D] transition-colors hover:text-[#526477] disabled:cursor-default disabled:text-[#E2E8EE]"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="30" height="24" viewBox="0 0 30 24">
                <path
                  id="Caminho_1536"
                  data-name="Caminho 1536"
                  d="M18,4,15.885,6.115l8.37,8.385H0v3H24.255l-8.37,8.385L18,28,30,16Z"
                  transform="translate(0 -4)"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
