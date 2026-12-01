export function getErrorMessage(error: unknown): string {
  let message: string;

  const getMessageFromUnknown = (value: unknown): string | null => {
    if (typeof value === "string" && value.trim()) {
      return value;
    }

    if (Array.isArray(value)) {
      const firstValidMessage = value.find(
        (item): item is string =>
          typeof item === "string" && item.trim().length > 0,
      );

      return firstValidMessage || null;
    }

    if (value !== null && value !== undefined) {
      const stringified = String(value).trim();

      return stringified ? stringified : null;
    }

    return null;
  };

  if (error instanceof Error) {
    message =
      getMessageFromUnknown(error.message) || "Ops! Ocorreu um erro inesperado";
  } else if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    getMessageFromUnknown(error.message)
  ) {
    message = getMessageFromUnknown(error.message) as string;
  } else if (error && typeof error === "object" && "message" in error) {
    message =
      getMessageFromUnknown(error.message) || "Ops! Ocorreu um erro inesperado";
  } else if (typeof error === "string") {
    message = error;
  } else if (
    error &&
    typeof error === "object" &&
    "error" in error &&
    typeof error.error === "string"
  ) {
    message = error.error;
  } else {
    message = "Ops! Ocorreu um erro inesperado";
  }

  return message;
}
