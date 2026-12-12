"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import styles from "../../landing-navbar.module.css";

type LandingNavigationProps = {
  label: string;
  startLabel: string;
  items: readonly { href: string; label: string }[];
};

export function LandingNavigation({ label, startLabel, items }: LandingNavigationProps) {
  const id = useId();
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const Icon = open ? XIcon : MenuIcon;

  useEffect(() => {
    if (!open) return;

    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [open]);

  return (
    <div
      ref={menu}
      className={styles.navMenu}
      data-open={open}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        trigger.current?.focus();
      }}
    >
      <Button
        ref={trigger}
        type="button"
        variant="ghost"
        size="icon"
        shape="pill"
        className={styles.mobileMenuTrigger}
        aria-label="Menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((expanded) => !expanded)}
      >
        <Icon aria-hidden="true" size={20} />
      </Button>
      <div id={id} className={styles.navPanel}>
        <nav aria-label={label} className={styles.navLinks}>
          {items.map((item) => (
            <a key={item.href} href={item.href} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </nav>
        <a
          href="#mulai"
          className={buttonVariants({ className: styles.navCta })}
          onClick={() => setOpen(false)}
        >
          {startLabel}
        </a>
      </div>
    </div>
  );
}
