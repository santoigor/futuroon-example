import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

/**
 * Helper para mapear erros do servidor para o React Hook Form
 */
export function handleServerErrors<TFieldValues extends FieldValues>(
  errors: Partial<Record<Path<TFieldValues>, string[] | string>>,
  setError: UseFormSetError<TFieldValues>,
): void {
  (Object.keys(errors) as Array<Path<TFieldValues>>).forEach((key) => {
    const rawError = errors[key];

    if (!rawError) return;

    const message = Array.isArray(rawError) ? rawError[0] : rawError;

    if (typeof message === "string") {
      setError(key, {
        type: "server",
        message: message,
      });
    }
  });
}
