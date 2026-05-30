import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-9 w-full rounded-md border border-border bg-slate-950/60 px-3 text-sm text-text-primary outline-none transition placeholder:text-slate-500 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-24 w-full rounded-md border border-border bg-slate-950/60 px-3 py-2 text-sm text-text-primary outline-none transition placeholder:text-slate-500 focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20",
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = "Textarea";
