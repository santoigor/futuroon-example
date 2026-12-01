export function addSearchParams(baseUrl: string, params: object) {
  const url = new URL(baseUrl);

  Object.entries(params as Record<string, unknown>).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const hasParams = url.searchParams.toString() !== "";

  return hasParams ? url.toString() : baseUrl;
}
