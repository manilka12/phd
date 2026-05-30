import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
  {
    variants: {
      tone: {
        gray: "border-slate-700 bg-slate-800 text-slate-300",
        blue: "border-sky-400/30 bg-sky-400/10 text-sky-200",
        green: "border-emerald-400/30 bg-emerald-400/10 text-emerald-200",
        purple: "border-purple-400/30 bg-purple-400/10 text-purple-200",
        orange: "border-amber-400/30 bg-amber-400/10 text-amber-200",
        red: "border-red-400/30 bg-red-400/10 text-red-200",
        cyan: "border-cyan-400/30 bg-cyan-400/10 text-cyan-200",
        pink: "border-pink-400/30 bg-pink-400/10 text-pink-200",
      },
    },
    defaultVariants: {
      tone: "gray",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, tone, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ tone, className }))} {...props} />;
}
