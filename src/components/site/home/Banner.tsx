"use client";

import { publicImageUrl } from "@/lib/public-image-url";
import Image from "next/image";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";

export type PublicBanner = {
  id: string;
  title: string;
  link: string | null;
  image: string;
};

const bannerBenefits = [
  "Calibrações\nAcreditadas RBC",
  "Calibrações\nRastreadas",
  "Conformidade\ne Precisão",
  "Certificados\nReconhecidos",
  "Documentação\nRastreável",
];

export function Banner({ banners }: { banners: PublicBanner[] }) {
  if (banners.length === 0) return null;

  return (
    <>
      <section aria-label="Banners principais" className="w-full">
        <Swiper
          modules={[Autoplay, Pagination]}
          slidesPerView={1}
          loop={banners.length > 1}
          autoplay={
            banners.length > 1
              ? { delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }
              : false
          }
          pagination={{ clickable: true }}
          className="site-banner-swiper h-[120px] w-full sm:h-[260px] lg:h-[460px]"
        >
          {banners.map((banner, index) => {
            const image = (
              <Image
                src={
                  publicImageUrl(
                    banner.image,
                    `/api/public/banners/${encodeURIComponent(banner.id)}/image`,
                  ) ?? "/images/logo.png"
                }
                alt={banner.title}
                fill
                sizes="100vw"
                quality={80}
                className="object-cover"
                {...(index === 0 ? { preload: true } : { loading: "lazy" as const })}
                decoding="async"
              />
            );

            return (
              <SwiperSlide key={banner.id} className="relative">
                {banner.link ? (
                  <a
                    href={banner.link}
                    target="_blank"
                    rel="noreferrer"
                    className="relative block h-full w-full"
                  >
                    {image}
                  </a>
                ) : (
                  image
                )}
              </SwiperSlide>
            );
          })}
        </Swiper>
      </section>

      <div className="bg-project-steel rounded-[0px_0px_40px_40px] py-4 sm:rounded-[0px_0px_60px_60px] sm:py-5 lg:rounded-[0px_0px_80px_80px]">
        <div className="container flex flex-wrap items-center justify-center gap-5 gap-y-3 px-3 sm:gap-y-4 lg:flex lg:justify-between lg:gap-0 lg:px-0">
          {bannerBenefits.map((benefit, index) => (
            <div
              key={benefit}
              className="relative flex min-h-10 items-center justify-center last:col-span-2 lg:flex-1"
            >
              <p className="font-archivo text-center text-[14px] leading-4 font-normal whitespace-pre-line text-white sm:text-[16px] sm:leading-5 lg:text-[18px]">
                {benefit}
              </p>

              {index < bannerBenefits.length - 1 && (
                <span
                  aria-hidden="true"
                  className="bg-project-sky absolute top-1/2 right-0 hidden h-[30px] w-[2px] -translate-y-1/2 lg:block"
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
