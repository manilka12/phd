import * as React from "react";
import { Input, Textarea } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export function Field({ label, value, onChange, type = "text", placeholder, className, disabled = false }: FieldProps) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Input type={type} value={value} placeholder={placeholder} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (value: string) => void;
  className?: string;
};

export function SelectField({ label, value, options, onChange, className }: SelectFieldProps) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </Select>
    </label>
  );
}

type TextBlockProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export function TextBlock({ label, value, onChange, placeholder, className = "md:col-span-2" }: TextBlockProps) {
  return (
    <label className={className}>
      <span className="mb-1 block text-xs font-medium text-text-secondary">{label}</span>
      <Textarea value={value} placeholder={placeholder} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}
