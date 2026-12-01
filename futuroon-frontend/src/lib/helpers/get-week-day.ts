export function getWeekDay(day: number) {
  const data = new Date(2025, 0, 5 + day);
  return new Intl.DateTimeFormat("pt-BR", { weekday: "long" }).format(data);
}
