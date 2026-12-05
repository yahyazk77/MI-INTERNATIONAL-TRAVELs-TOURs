import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Intrinsic size of the generated lockup (see scripts/build-brand-assets.cjs). */
const LOGO_WIDTH = 1000;
const LOGO_HEIGHT = 252;

/**
 * The agency lockup.
 *
 * The supplied artwork is always rendered complete and in its original
 * proportions — never stretched, cropped or recoloured. Two exports exist:
 * the original colours for light surfaces, and a white/gold knockout for the
 * dark emerald header, sidebar and footer.
 */
export function Logo({
  tone = "dark",
  className,
  href = "/",
  priority = false,
}: {
  tone?: "dark" | "light";
  className?: string;
  href?: string;
  priority?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex shrink-0 items-center rounded-lg",
        className,
      )}
      aria-label="MI International Travels And Tours — home"
    >
      <Image
        src={tone === "light" ? "/brand/mi-logo-light.png" : "/brand/mi-logo.png"}
        alt=""
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        priority={priority}
        sizes="(max-width: 640px) 152px, (max-width: 1024px) 176px, 200px"
        className="h-9 w-auto max-w-[9.75rem] transition-opacity duration-200 group-hover:opacity-90 sm:h-10 sm:max-w-[11rem] lg:h-11 lg:max-w-[12.5rem]"
      />
    </Link>
  );
}
