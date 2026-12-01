export function formatDate(
  date: string | Date | null | undefined,
  fallback = "--",
) {
  if (!date) {
    return fallback;
  }

  let parsedDate: Date;

  if (date instanceof Date) {
    parsedDate = date;
  } else {
    // Forçamos a conversão para string caso venha algum objeto inesperado
    const dateStr = String(date);

    // Divide a data para pegar apenas a parte do ano, mês e dia
    const parts = dateStr.split("T")[0].split("-");

    if (parts.length !== 3) {
      return fallback;
    }

    const [year, month, day] = parts;

    parsedDate = new Date(
      parseInt(year, 10),
      parseInt(month, 10) - 1,
      parseInt(day, 10),
    );
  }

  if (Number.isNaN(parsedDate.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat("pt-BR").format(parsedDate);
}
