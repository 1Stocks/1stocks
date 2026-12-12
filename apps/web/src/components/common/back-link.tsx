import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type BackLinkProps = {
  children: ReactNode;
  className?: string;
} & ({ href: string; onClick?: never } | { href?: undefined; onClick: () => void });

export function BackLink(props: BackLinkProps) {
  const className = cn("w-fit justify-self-start px-2", props.className);
  const content = (
    <>
      <ArrowLeft />
      {props.children}
    </>
  );
  if ("href" in props && props.href !== undefined) {
    return (
      <Button
        variant="ghost"
        className={className}
        nativeButton={false}
        render={<Link href={props.href} />}
      >
        {content}
      </Button>
    );
  }
  return (
    <Button variant="ghost" className={className} type="button" onClick={props.onClick}>
      {content}
    </Button>
  );
}
