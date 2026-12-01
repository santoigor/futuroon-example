"use client";

import { Eye, EyeOff } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FormField } from "./form-field";
import { Input } from "./input";

export interface PasswordFieldProps
  extends Omit<React.ComponentProps<typeof FormField>, "type" | "children"> {
  showToggleButton?: boolean;
}

const PasswordField = React.forwardRef<HTMLInputElement, PasswordFieldProps>(
  (
    {
      className,
      showToggleButton = true,
      containerClassName,
      label,
      error,
      hasError,
      ...props
    },
    ref,
  ) => {
    const [isVisible, setIsVisible] = React.useState(false);

    return (
      <FormField
        label={label}
        error={error}
        hasError={hasError}
        containerClassName={containerClassName}
      >
        <div className="relative">
          <Input
            ref={ref}
            type={isVisible ? "text" : "password"}
            className={cn(showToggleButton && "pr-10", className)}
            {...props}
          />

          {showToggleButton && (
            <button
              type="button"
              onClick={() => setIsVisible((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
              aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"}
              aria-pressed={isVisible}
            >
              {isVisible ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </FormField>
    );
  },
);

PasswordField.displayName = "PasswordField";

export { PasswordField };
