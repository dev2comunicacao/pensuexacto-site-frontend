"use client";

import { publicImageUrl } from "@/lib/public-image-url";
import Image from "next/image";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Title } from "../Title";

export type PublicPartner = {
  id: string;
  title: string;
  link: string | null;
  image: string;
};

export function Parceiros({ partners: receivedPartners }: { partners?: PublicPartner[] | null }) {
  const partners = Array.isArray(receivedPartners) ? receivedPartners : [];

  return (
    <section className="bg-project-border px-3 py-15 lg:px-0">
      <div className="container">
        <Title
          tag="PRINCIPAIS PARCEIROS"
          title="Contribuímos para os <strong>melhores resultados</strong> nas <span>organizações</span>"
          className="mx-auto max-w-[599px] text-center"
        />

        {partners.length > 0 && (
          <div className="mt-10">
            <Swiper
              modules={[FreeMode]}
              slidesPerView={1.5}
              spaceBetween={20}
              freeMode={{
                enabled: true,
                momentum: true,
                momentumRatio: 0.6,
                momentumVelocityRatio: 0.6,
              }}
              grabCursor
              watchOverflow
              breakpoints={{
                480: { slidesPerView: 2, spaceBetween: 20 },
                640: { slidesPerView: 3, spaceBetween: 24 },
                900: { slidesPerView: 4, spaceBetween: 24 },
                1200: { slidesPerView: 5, spaceBetween: 24 },
              }}
              aria-label="Parceiros Pensu Exactu"
            >
              {partners.map((partner) => {
                const logo = (
                  <div className="relative mx-auto h-[86px] w-full max-w-[220px]">
                    <Image
                      src={
                        publicImageUrl(
                          partner.image,
                          `/api/public/partners/${encodeURIComponent(partner.id)}/image`,
                        ) ?? "/images/logo.png"
                      }
                      alt={partner.title}
                      fill
                      sizes="(min-width: 1200px) 220px, (min-width: 640px) 30vw, 60vw"
                      loading="lazy"
                      className="object-contain"
                    />
                  </div>
                );

                return (
                  <SwiperSlide
                    key={partner.id}
                    className="flex h-[120px] items-center justify-center"
                  >
                    {partner.link ? (
                      <a
                        href={partner.link}
                        target="_blank"
                        rel="noreferrer"
                        className="block w-full"
                      >
                        {logo}
                      </a>
                    ) : (
                      logo
                    )}
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        )}
      </div>
    </section>
  );
}
