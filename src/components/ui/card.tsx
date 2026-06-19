import * as React from "react";
import { cn } from "@/lib/utils";

export function Card({ className, glass = true, ...props }: React.HTMLAttributes<HTMLDivElement> & { glass?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-5",
        glass ? "glass" : "border border-white/10 bg-cardDark",
        className
      )}
      {...props}
    />
  );
}
