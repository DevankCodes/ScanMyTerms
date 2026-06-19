import { CheckCircle2, AlertCircle } from "lucide-react";

export function TintedList({ title, items, positive }: {
  title: string; items: string[]; positive: boolean;
}) {
  if (items.length === 0) return null;
  const c = positive ? "#16A34A" : "#DC2626";
  const Icon = positive ? CheckCircle2 : AlertCircle;
  return (
    <section>
      <h2 className="mb-3 font-display text-lg font-bold">{title}</h2>
      <div className="space-y-2">
        {items.map((t, i) => (
          <div
            key={i}
            className="flex items-start gap-2.5 rounded-xl p-3.5"
            style={{ backgroundColor: `${c}1a`, border: `1px solid ${c}38` }}
          >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: c }} />
            <p className="text-sm leading-relaxed text-white/85">{t}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
