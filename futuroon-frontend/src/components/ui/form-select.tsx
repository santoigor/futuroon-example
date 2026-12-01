import * as React from "react";

import { cn } from "@/lib/utils";
import { Label } from "./label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

export interface FormSelectProps {
  label: string;
  placeholder?: string;
  error?: string;
  value?: string;
  onValueChange: (value: string) => void;
  options: Options[];
  containerClassName?: string;
  defaultValue?: string;
  disabled?: boolean;
}

const FormSelect = React.forwardRef<HTMLDivElement, FormSelectProps>(
  (
    {
      label,
      placeholder = "Selecione",
      error,
      value,
      onValueChange,
      options,
      containerClassName,
      defaultValue,
      disabled,
    },
    ref,
  ) => {
    return (
      <div ref={ref} className={cn("space-y-2", containerClassName)}>
        <Label>{label}</Label>
        <Select
          onValueChange={onValueChange}
          value={value}
          defaultValue={defaultValue || defaultValue}
          disabled={disabled}
        >
          <SelectTrigger className={cn(error && "border-destructive")}>
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.id} value={option.id.toString()}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    );
  },
);

FormSelect.displayName = "FormSelect";

export { FormSelect };
