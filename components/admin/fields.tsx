import { Input, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

let n = 0;
const uid = (name: string) => `f-${name}-${++n}`;

export function TextField({
  name,
  label,
  defaultValue,
  required,
  type = "text",
  className,
  hint,
  ...rest
}: {
  name: string;
  label: string;
  defaultValue?: string | number | null;
  required?: boolean;
  type?: string;
  className?: string;
  hint?: string;
} & Omit<React.ComponentProps<"input">, "defaultValue">) {
  const id = rest.id ?? uid(name);
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={id} className="text-xs font-semibold text-charcoal">
        {label}
        {required && " *"}
      </label>
      <Input
        id={id}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="h-10 text-sm"
        {...rest}
      />
      {hint && <p className="text-xs text-charcoal">{hint}</p>}
    </div>
  );
}

export function AreaField({
  name,
  label,
  defaultValue,
  required,
  className,
  rows = 3,
  lang,
  hint,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  required?: boolean;
  className?: string;
  rows?: number;
  lang?: string;
  hint?: string;
}) {
  const id = uid(name);
  return (
    <div className={cn("space-y-1", className)}>
      <label htmlFor={id} className="text-xs font-semibold text-charcoal">
        {label}
        {required && " *"}
      </label>
      <Textarea
        id={id}
        name={name}
        defaultValue={defaultValue ?? ""}
        required={required}
        rows={rows}
        lang={lang}
        className="min-h-0 text-sm"
      />
      {hint && <p className="text-xs text-charcoal">{hint}</p>}
    </div>
  );
}

export function CheckField({
  name,
  label,
  defaultChecked,
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex items-center gap-2 text-sm font-semibold">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="size-4 accent-tvk-red"
      />
      {label}
    </label>
  );
}

export function PageTitle({ title, intro }: { title: string; intro?: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-bold text-tvk-maroon">{title}</h1>
      {intro && <p className="mt-1 max-w-3xl text-sm text-charcoal">{intro}</p>}
    </div>
  );
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-card bg-white p-5 shadow-sm", className)}>{children}</section>
  );
}
