"use client";

import { useRef, useState, type ReactNode } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";
import styles from "./landing-sticky-sequence.module.css";

export function LandingStickySequence({
  id,
  aside,
  cards,
}: {
  id: string;
  aside: ReactNode;
  cards: ReactNode[];
}) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start center", "end center"] });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const track = list.current;
    if (!track) return;
    const viewportCenter = progress * track.offsetHeight;
    const next = Array.from(track.querySelectorAll<HTMLElement>(":scope > li")).findIndex(
      (card) => card.offsetTop > viewportCenter,
    );
    setActive(next === -1 ? cards.length - 1 : Math.max(0, next - 1));
  });
  return (
    <section id={id} className={styles.stickySection} aria-labelledby={`${id}-title`}>
      <div className={styles.stickyAside}>{aside}</div>
      <ol ref={list} className={styles.stickyCards}>
        {cards.map((card, index) => (
          <li
            key={index}
            className={styles.stickyCard}
            data-content={id === "edukasi" ? "article" : undefined}
            data-active={index === active}
            aria-current={index === active ? "step" : undefined}
          >
            {card}
          </li>
        ))}
      </ol>
    </section>
  );
}
