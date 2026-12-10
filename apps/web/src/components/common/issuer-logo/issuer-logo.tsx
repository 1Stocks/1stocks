import Image from "next/image";
import { cn } from "@/lib/utils";

const brands = [
  {
    id: "xstocks",
    name: "xStocks",
    src: "/issuers/xstocks.svg",
    matches: [/xstocks?/i, /backed assets/i],
  },
  {
    id: "ondo",
    name: "Ondo",
    src: "/issuers/ondo.svg",
    matches: [/ondo/i],
  },
  {
    id: "bstocks",
    name: "bStocks",
    src: "/issuers/bstocks.svg",
    matches: [/bstocks?/i, /btech holdings/i],
  },
] as const;

function brandFor(issuer: string) {
  const value = issuer.trim();
  return brands.find((brand) => brand.matches.some((pattern) => pattern.test(value))) ?? null;
}

export function IssuerLogo({
  issuer,
  size = 24,
  className,
}: {
  issuer: string;
  size?: number;
  className?: string;
}) {
  const brand = brandFor(issuer);
  const px = size;
  if (!brand) {
    const letter = issuer.trim().charAt(0).toUpperCase() || "?";
    return (
      <span
        aria-hidden
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-md bg-secondary font-medium text-muted-foreground",
          className,
        )}
        style={{ width: px, height: px, fontSize: Math.max(12, Math.round(px * 0.45)) }}
      >
        {letter}
      </span>
    );
  }
  const image = (
    <Image
      src={brand.src}
      alt={brand.name}
      width={px}
      height={px}
      className={cn(
        "shrink-0 rounded-md",
        brand.id === "ondo" && "size-[78%] rounded-full",
        className,
      )}
      style={brand.id === "ondo" ? undefined : { width: px, height: px }}
    />
  );
  if (brand.id !== "ondo") return image;
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full bg-white"
      style={{ width: px, height: px }}
    >
      {image}
    </span>
  );
}
