'use client';

import Image from 'next/image';
import { useState } from 'react';
import { publicImageUrl } from '@/lib/public-image-url';

interface LogoProps {
  width?: number;
  height?: number;
  className?: string;
}

export function Logo({
  logoUrl,
  width = 77,
  height = 78,
  className,
}: LogoProps & { logoUrl: string | null }) {
  const [imageFailed, setImageFailed] = useState(false);
  const configuredSrc = publicImageUrl(logoUrl, '/api/public/site-header/logo');
  const src = !imageFailed && configuredSrc ? configuredSrc : '/images/logo.png';

  return (
    <Image
      src={src}
      alt="Pensu Exacto"
      width={width}
      height={height}
      unoptimized
      onError={() => setImageFailed(true)}
      className={className}
    />
  );
}
