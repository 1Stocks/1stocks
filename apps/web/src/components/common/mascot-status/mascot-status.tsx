import Image from "next/image";
import { cn } from "@/lib/utils";
import styles from "./mascot-status.module.css";

export function MascotStatus({
  variant = "analyze",
  active = true,
  className,
}: {
  variant?: "analyze" | "loading-hd" | "success";
  active?: boolean;
  className?: string;
}) {
  return (
    <Image
      alt=""
      aria-hidden
      src={`/app-ui/mascot-${variant}.webp`}
      width={76}
      height={76}
      unoptimized
      className={cn("size-16 shrink-0 object-contain", active && styles.bob, className)}
    />
  );
}
