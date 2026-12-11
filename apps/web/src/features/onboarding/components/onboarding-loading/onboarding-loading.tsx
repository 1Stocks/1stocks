import Image from "next/image";
import { LoaderCircle } from "lucide-react";
import styles from "../../onboarding.module.css";

export function OnboardingLoading({ active }: { active: boolean }) {
  return (
    <div className="flex items-end gap-2 self-start" aria-hidden="true">
      <Image
        src="/app-ui/mascot-loading-hd.webp"
        alt=""
        width={80}
        height={80}
        unoptimized
        className={active ? styles.mascot : undefined}
      />
      {active && <LoaderCircle className="mb-1 size-4 text-primary motion-safe:animate-spin" />}
    </div>
  );
}
