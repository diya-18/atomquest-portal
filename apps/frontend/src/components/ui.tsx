import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import { clsx } from "clsx";

export function Button({
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      className={clsx(
        "focus-ring inline-flex h-10 items-center justify-center gap-2 rounded-md px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-rose text-white hover:bg-[#c84264]",
        variant === "secondary" && "border border-line bg-white text-ink hover:bg-blush",
        variant === "ghost" && "text-ink hover:bg-oat",
        className
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={clsx(
        "focus-ring h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink placeholder:text-muted",
        className
      )}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={clsx(
        "focus-ring h-10 w-full rounded-md border border-line bg-white px-3 text-sm text-ink",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={clsx(
        "focus-ring min-h-20 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted",
        className
      )}
      {...props}
    />
  );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section className={clsx("rounded-lg border border-line bg-panel p-4 shadow-soft", className)}>
      {children}
    </section>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "good" | "warn" }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded px-2 py-1 text-xs font-semibold",
        tone === "neutral" && "bg-oat text-navy",
        tone === "good" && "bg-[#e7f7f2] text-mint",
        tone === "warn" && "bg-blush text-rose"
      )}
    >
      {children}
    </span>
  );
}
