import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function StockLogo({
  symbol,
  src,
  alt = "",
  className,
}: {
  symbol: string;
  src?: string;
  alt?: string;
  className?: string;
}) {
  const letter = symbol.trim().charAt(0).toUpperCase();
  return (
    <Avatar className={className}>
      {src ? <AvatarImage src={src} alt={alt} /> : null}
      <AvatarFallback className="bg-avatar text-primary-foreground">{letter}</AvatarFallback>
    </Avatar>
  );
}
