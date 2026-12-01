import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

type BackLinkProps = {
  children: ReactNode;
  className?: string;
} & ({ href: string; onClick?: never } | { href?: undefined; onClick: () => void });

export function BackLink(props: BackLinkProps) {
  const content = (
    <>
      <ArrowLeft />
      {props.children}
    </>
  );
  if ("href" in props && props.href !== undefined) {
    return (
      <Button
        variant="link"
        className={props.className}
        nativeButton={false}
        render={<Link href={props.href} />}
      >
        {content}
      </Button>
    );
  }
  return (
    <Button variant="link" className={props.className} type="button" onClick={props.onClick}>
      {content}
    </Button>
  );
}
