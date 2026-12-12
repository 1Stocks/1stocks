import { useTranslations } from "next-intl";
import styles from "./deposit-status.module.css";

const size = 25;

function previewPath(reference: string) {
  let seed = [...reference].reduce((sum, char) => Math.imul(sum, 31) + char.charCodeAt(0), 1);
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const corner =
        x < 8 && y < 8
          ? [x, y]
          : x >= size - 8 && y < 8
            ? [size - 1 - x, y]
            : x < 8 && y >= size - 8
              ? [x, size - 1 - y]
              : null;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const filled = corner
        ? Math.max(...corner) < 7 &&
          (corner.includes(0) || corner.includes(6) || corner.every((n) => n >= 2 && n <= 4))
        : seed >>> 31 === 1;
      if (filled) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return path;
}

export function QrisPreview({ reference }: { reference: string }) {
  const t = useTranslations("mockDeposit");
  return (
    <figure className="grid justify-items-center gap-2">
      <div className="relative size-48 overflow-hidden rounded-xl bg-white p-3 text-neutral-950 sm:size-52">
        <svg
          aria-hidden
          viewBox={`0 0 ${size} ${size}`}
          className="size-full fill-current"
          shapeRendering="crispEdges"
        >
          <path d={previewPath(reference)} />
        </svg>
        <span
          aria-hidden
          className={`absolute right-2 left-2 h-0.5 bg-linear-to-r from-transparent via-primary to-transparent shadow-[0_0_10px_var(--primary)] ${styles.scanner}`}
        />
      </div>
      <figcaption className="text-xs text-muted-foreground">{t("qrisPreview")}</figcaption>
    </figure>
  );
}
