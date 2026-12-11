import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function PageContainer({
  children,
  className,
  ...props
}: {
  children: ReactNode;
  className?: string;
} & Omit<ComponentProps<"div">, "children" | "className">) {
  return (
    <div className={cn("mx-auto w-full max-w-[1550px] min-w-0 px-4 sm:px-6", className)} {...props}>
      {children}
    </div>
  );
}
