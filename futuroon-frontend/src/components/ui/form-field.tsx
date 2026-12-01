import * as React from "react";

import { cn } from "@/lib/utils";
import { Input } from "./input";
import { Label } from "./label";

export interface FormFieldProps extends React.ComponentProps<"input"> {
  label: string;
  error?: string;
  hasError?: boolean;
  containerClassName?: string;
  children?: React.ReactNode;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      label,
      error,
      hasError,
      containerClassName,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const inputId = React.useId();
    const showErrorBorder = error || hasError;

    const inputElement = (() => {
      if (children) {
        if (React.isValidElement(children)) {
          return React.cloneElement(
            children as React.ReactElement<{ id?: string }>,
            { id: inputId },
          );
        }
        return children;
      }

      return (
        <Input
          id={inputId}
          className={cn(showErrorBorder && "border-red-500!", className)}
          ref={ref}
          {...props}
        />
      );
    })();

    return (
      <div className={cn("space-y-2", containerClassName)}>
        <Label htmlFor={inputId}>{label}</Label>
        {inputElement}

        {error && <p className="text-xs text-red-500">{error}</p>}
      </div>
    );
  },
);

FormField.displayName = "FormField";

export { FormField };
