import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export function PreviewTitle({
  title,
  description,
}: {
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="grid gap-1">
      <h1 tabIndex={-1} className="font-display text-2xl font-semibold tracking-tight outline-none">
        {title}
      </h1>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </header>
  );
}
export function Panel({
  title,
  description,
  children,
  className,
}: {
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={cn("border border-border bg-card", className)}>
      {title && (
        <CardHeader>
          <CardTitle className="text-card-title">{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className="grid gap-4">{children}</CardContent>
    </Card>
  );
}

export function Choice({
  label,
  value,
  values,
  onValueChange,
  className,
}: {
  label: string;
  value: string;
  values: readonly (readonly [string, string])[];
  onValueChange: (value: string) => void;
  className?: string;
}) {
  const id = useId();
  return (
    <Field className={className}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        value={value}
        items={values.map(([value, label]) => ({ value, label }))}
        onValueChange={(next) => {
          if (next !== null) onValueChange(next);
        }}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {values.map(([key, title]) => (
              <SelectItem key={key} value={key}>
                {title}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}

export function Amount({
  label,
  value,
  set,
  fractional,
  warning,
  max,
  presets = [],
}: {
  label: string;
  value: number;
  set: (value: number) => void;
  fractional?: boolean;
  warning?: string;
  max?: number;
  presets?: { value: number; label: string }[];
}) {
  const id = useId();
  return (
    <Field data-invalid={Boolean(warning)}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        type="number"
        min={0}
        step={fractional ? "any" : 1}
        inputMode={fractional ? "decimal" : "numeric"}
        className="h-12 font-mono text-lg"
        placeholder="0"
        value={value || ""}
        aria-invalid={Boolean(warning)}
        aria-describedby={warning ? `${id}-error` : undefined}
        onChange={(e) => {
          const next = e.currentTarget.valueAsNumber;
          set(Number.isFinite(next) ? Math.max(0, next) : 0);
        }}
      />
      {max !== undefined && max > 0 && (
        <Input
          aria-label={label}
          type="range"
          className="h-7 border-0 accent-primary"
          min={0}
          max={max}
          step={fractional ? 0.0001 : 1000}
          value={Math.min(value, max)}
          onChange={(e) => set(e.currentTarget.valueAsNumber)}
        />
      )}
      {!!presets.length && (
        <div className="flex flex-wrap gap-2">
          {presets.map((option) => (
            <Button
              key={option.value}
              size="sm"
              type="button"
              variant={value === option.value ? "secondary" : "outline"}
              aria-pressed={value === option.value}
              onClick={() => set(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
      )}
      {warning && (
        <p id={`${id}-error`} role="alert" className="text-sm text-warning">
          {warning}
        </p>
      )}
    </Field>
  );
}
