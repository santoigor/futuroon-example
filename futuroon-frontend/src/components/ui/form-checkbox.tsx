"use client";

import type * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

interface FormCheckboxProps {
  id?: string;
  label: React.ReactNode;
  checked?: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
  containerClassName?: string;
}

export function FormCheckbox({
  id,
  label,
  checked = false,
  onChange,
  containerClassName,
  disabled,
}: FormCheckboxProps) {
  return (
    <div className={containerClassName}>
      <div className="flex items-center space-x-2">
        <Checkbox
          id={id || String(typeof label === "string" ? label : "")}
          checked={checked}
          onCheckedChange={(val) => onChange?.(!!val)}
          disabled={disabled}
        />
        <Label
          htmlFor={id || String(typeof label === "string" ? label : "")}
          className="font-normal cursor-pointer flex-1 text-sm"
        >
          {label}
        </Label>
      </div>
    </div>
  );
}

export default FormCheckbox;
