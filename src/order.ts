import order from "./order.json" with { type: "json" };
export { order };
export const stages = [
  [
    "Получена",
    "Заявка получена",
    "После проверки начнём искать предложения у поставщиков.",
  ],
  [
    "Подбор",
    "Подбираем товары",
    "Ищем тройник DN160/110. Когда подберём его, обновим предложение.",
  ],
  [
    "Предложение",
    "Предложение готово",
    "Согласовали с вами 9 позиций без тройника. После оплаты начнём сборку.",
  ],
  [
    "Подготовка",
    "Готовим к отгрузке",
    "Собираем 9 позиций. Сообщим, когда передадим их перевозчику.",
  ],
  [
    "Отгрузка",
    "Товары отгружены",
    "Передали перевозчику все 9 согласованных позиций.",
  ],
] as const;

export function snapshot(stage: number) {
  const rows = order.items.map((item) => {
    const matched = stage > 0 && item.status === "matched";
    const excluded = stage > 1 && !matched;
    return {
      ...item,
      matched,
      excluded,
      price: matched ? item.unitPriceKopecks : null,
      amount:
        matched && item.unitPriceKopecks !== null
          ? item.quantity * item.unitPriceKopecks
          : null,
    };
  });
  const count = rows.filter((row) => row.matched).length;
  const total = rows.reduce((sum, row) => sum + (row.amount ?? 0), 0);
  return {
    rows,
    count,
    total,
    paid: stage >= 3,
    invoice: stage > 0,
    pending: rows.filter((r) => !r.matched && !r.excluded).length,
  };
}
const format = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const money = (value: number | null) =>
  value === null ? "—" : format.format(value / 100);
