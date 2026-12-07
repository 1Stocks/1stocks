import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * OneStock Button — shadcn base-nova, restyled from Figcraft
 * Variants: Primary / Secondary / Ghost (+ Disabled via `disabled`)
 * Sizes: Md (42px) / Sm (32px)
 *
 * Links that look like buttons use Base UI's render prop, not Radix asChild:
 * <Button render={<Link href="/deposit" />} nativeButton={false}>Deposit</Button>
 */
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:border-transparent disabled:bg-border disabled:text-muted-foreground disabled:opacity-100 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-[current=page]:border-primary aria-[current=page]:text-primary data-[pressed]:border-primary data-[pressed]:text-primary [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // Primary — primary fill, primary-foreground label
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        // Secondary — secondary fill and border, foreground label
        secondary:
          "border-border bg-secondary text-secondary-foreground hover:bg-secondary-hover aria-expanded:bg-secondary-hover active:bg-secondary-hover",
        // Outline mirrors Secondary (Figcraft has no separate outline)
        outline: "border-input bg-transparent text-foreground hover:bg-muted",
        // Ghost — muted label, no fill
        ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        link: "text-primary underline-offset-4 hover:underline disabled:bg-transparent",
      },
      size: {
        // Md — 42px / 14px / px-18
        default:
          "h-10.5 gap-2 px-4.5 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
        // Sm — 32px / 13px / px-12
        sm: "h-8 gap-1.5 px-3 text-[13px] leading-5 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
        xs: "h-7 gap-1 rounded-[min(var(--radius-md),10px)] px-2.5 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        lg: "h-11 gap-2 px-5 text-[15px] font-semibold has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xl: "h-12 gap-2 px-6 text-[15px] font-semibold",
        icon: "size-10.5",
        "icon-xs":
          "size-7 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10.5",
      },
      shape: {
        default: "rounded-lg",
        pill: "rounded-full",
      },
    },
    compoundVariants: [
      { variant: "ghost", size: "default", class: "px-3.5" },
      { variant: "ghost", size: "sm", class: "px-2.5" },
      {
        variant: "link",
        class: "h-auto px-0 disabled:text-muted-foreground",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  shape = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, shape, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
