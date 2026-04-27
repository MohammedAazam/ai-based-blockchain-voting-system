import { cn } from "@/lib/utils";

export function Alert({
  className,
  tone = "info",
  title,
  description
}: {
  className?: string;
  tone?: "info" | "success" | "error" | "warning";
  title: string;
  description?: string;
}) {
  const toneClasses =
    tone === "success"
      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
      : tone === "error"
      ? "border-red-200 bg-red-50 text-red-900"
      : tone === "warning"
      ? "border-amber-200 bg-amber-50 text-amber-900"
      : "border-sky-200 bg-sky-50 text-sky-900";

  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2 text-xs md:text-sm space-y-0.5",
        toneClasses,
        className
      )}
    >
      <div className="font-semibold">{title}</div>
      {description && <div className="text-[11px] md:text-xs opacity-80">{description}</div>}
    </div>
  );
}
