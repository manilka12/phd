import * as React from "react";
import { Check, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type AutocompleteOption = {
  value: string;
  label: string;
  description?: string;
  keywords?: string;
};

export type AutocompleteComboboxProps = {
  label: string;
  value: string;
  options: AutocompleteOption[];
  onTextChange: (value: string) => void;
  onSelect: (option: AutocompleteOption) => void;
  placeholder?: string;
  helperText?: string;
  selectedValue?: string;
  allowFreeText?: boolean;
  className?: string;
};

function normalize(value: string) {
  return value.trim().toLowerCase();
}

export function AutocompleteCombobox({
  label,
  value,
  options,
  onTextChange,
  onSelect,
  placeholder,
  helperText,
  selectedValue,
  allowFreeText = true,
  className,
}: AutocompleteComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const wrapperRef = React.useRef<HTMLLabelElement | null>(null);
  const needle = normalize(value);

  const matches = React.useMemo(() => {
    if (!needle) {
      return options.slice(0, 8);
    }
    return options
      .filter((option) => normalize([option.label, option.description, option.keywords].filter(Boolean).join(" ")).includes(needle))
      .slice(0, 8);
  }, [needle, options]);

  React.useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      if (!wrapperRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, []);

  React.useEffect(() => {
    setActiveIndex(0);
  }, [needle]);

  return (
    <label ref={wrapperRef} className={cn("relative block", className)}>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input
          className="pl-9 pr-9"
          value={value}
          onChange={(event) => {
            onTextChange(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (!open && ["ArrowDown", "ArrowUp", "Enter"].includes(event.key)) {
              setOpen(true);
              return;
            }
            if (event.key === "Escape") {
              setOpen(false);
              return;
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setActiveIndex((index) => Math.min(index + 1, Math.max(matches.length - 1, 0)));
              return;
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              setActiveIndex((index) => Math.max(index - 1, 0));
              return;
            }
            if (event.key === "Enter" && open && matches[activeIndex]) {
              event.preventDefault();
              onSelect(matches[activeIndex]);
              setOpen(false);
            }
          }}
          placeholder={placeholder}
        />
        {value ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-9 w-9"
            onClick={() => {
              onTextChange("");
              setOpen(false);
            }}
            aria-label={`Clear ${label}`}
          >
            <X className="h-4 w-4" />
          </Button>
        ) : null}
      </div>
      {helperText ? <span className="mt-1 block text-[11px] text-text-secondary">{helperText}</span> : null}
      {open ? (
        <div className="absolute z-40 mt-1 max-h-72 w-full overflow-y-auto rounded-md border border-border bg-surface shadow-xl">
          {matches.length ? (
            matches.map((option, index) => (
              <button
                key={option.value}
                type="button"
                className={cn(
                  "flex w-full items-start gap-2 border-b border-border/60 px-3 py-2 text-left last:border-b-0 hover:bg-slate-800/80",
                  index === activeIndex && "bg-slate-800/80",
                )}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onSelect(option);
                  setOpen(false);
                }}
              >
                <Check className={cn("mt-0.5 h-4 w-4", selectedValue === option.value ? "text-accent-blue" : "text-transparent")} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-text-primary">{option.label}</span>
                  {option.description ? <span className="mt-0.5 block truncate text-xs text-text-secondary">{option.description}</span> : null}
                </span>
              </button>
            ))
          ) : (
            <div className="px-3 py-2 text-xs text-text-secondary">
              {allowFreeText ? "No saved match. Keep typing to create a new one." : "No saved match found."}
            </div>
          )}
        </div>
      ) : null}
    </label>
  );
}
