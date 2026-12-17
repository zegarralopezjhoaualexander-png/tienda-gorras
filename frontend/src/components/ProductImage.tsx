import Image from "next/image";

type ProductImageProps = {
  src: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
};

function Placeholder() {
  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[linear-gradient(135deg,var(--principal)_0%,#334155_58%,var(--acento)_100%)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]"
      />
      <div className="relative flex flex-col items-center gap-3 px-6 text-center text-white">
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-14 w-14 text-white/90"
        >
          <path d="M12 36c0-12 8-21 20-21s20 9 20 21" />
          <path d="M12 36h40c2.8 0 5 2.2 5 5v2H7v-2c0-2.8 2.2-5 5-5Z" />
          <path d="M32 15v21" />
        </svg>
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/80">
          Imagen no disponible
        </span>
      </div>
    </div>
  );
}

export default function ProductImage({
  src,
  alt,
  sizes,
  className = "object-cover",
  priority = false,
}: ProductImageProps) {
  if (!src) {
    return <Placeholder />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
