import { cn } from "@/lib/utils";

export function Badge({ color, filled = true, children, className }: {
  color: string; filled?: boolean; children: React.ReactNode; className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wider",
        className
      )}
      style={{
        color,
        backgroundColor: filled ? `${color}22` : "transparent",
        border: `1px solid ${color}59`,
      }}
    >
      {children}
    </span>
  );
}
