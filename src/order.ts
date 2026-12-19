import order from "./order.json" with { type: "json" };
export { order };

export const stages = [
  {
    label: "Получена",
    short: "Приём",
    title: "Заявка получена",
    action: "Проверим список товаров",
    description: "После проверки начнём искать предложения у поставщиков.",
  },
  {
    label: "Подбор",
    short: "Подбор",
    title: "Подбираем товары",
    action: "От вас пока ничего не требуется",
    description: "Если подбор затянется, предложим согласовать часть заявки.",
  },
  {
    label: "Решение",
    short: "Выбор",
    title: "Требуется согласование",
    action: "Как поступить с заявкой?",
    description:
      "Подтвердите поставку только подобранных товаров или дождитесь полного предложения.",
  },
  {
    label: "Согласовано",
    short: "Итог",
    title: "Состав согласован",
    action: "Проверьте счёт",
    description:
      "В поставке только согласованные товары. После оплаты начнём сборку.",
  },
  {
    label: "Сборка",
    short: "Сборка",
    title: "Готовим к отгрузке",
    action: "Оплата получена",
    description: "Собираем заказ. Сообщим, когда передадим его перевозчику.",
  },
  {
    label: "Отгрузка",
    short: "Отгрузка",
    title: "Товары отгружены",
    action: "Проверьте товары при получении",
    description: "Передали перевозчику все согласованные позиции.",
  },
] as const;

export type Action =
  { type: "preview"; stage: number } | { type: "accept" | "wait" };
export function transition(stage: number, action: Action) {
  if (action.type === "preview")
    return stages[action.stage] ? action.stage : stage;
  if (stage !== 2) return stage;
  return action.type === "accept" ? 3 : 1;
}
export function positions(n: number) {
  const form = new Intl.PluralRules("ru").select(n);
  return (
    n +
    " " +
    (form === "one" ? "позиция" : form === "few" ? "позиции" : "позиций")
  );
}
export function snapshot(stage: number) {
  const approved = stage >= 3;
  const paid = stage >= 4;
  const unmatchedLabel =
    stage === 0
      ? "Ожидает обработки"
      : approved
        ? "Исключено по согласованию"
        : "Ожидает подбора";
  const filterLabel =
    stage === 0 ? "Ожидают обработки" : approved ? "Исключено" : "В подборе";
  const rows = order.items.map((item) => {
    const matched = stage > 0 && item.status === "matched";
    const price = matched ? item.unitPriceKopecks : null;
    return {
      ...item,
      matched,
      excluded: approved && !matched,
      price,
      offer: matched ? item.supplierName : unmatchedLabel,
      shipping: !matched
        ? "—"
        : stage === 5
          ? "Отгружено"
          : (item.shippingEta?.replace("-", "–") ?? "Срок уточняется"),
      amount: price === null ? null : item.quantity * price,
    };
  });
  const count = rows.filter((r) => r.matched).length;
  const total = rows.reduce((sum, r) => sum + (r.amount ?? 0), 0);
  const missing = rows.filter((r) => !r.matched);
  const missingNames = missing.map((r) => r.clientName).join(", ");
  const pending = approved ? 0 : missing.length;
  const invoice = stage > 0;
  const invoiceNote = !invoice
    ? "После подбора появится счёт с ценами."
    : approved
      ? "PDF отражает момент выставления счёта, до согласования состава и оплаты."
      : "В счёте только подобранные товары. После подбора сумма может измениться.";
  return {
    rows,
    count,
    total,
    paid,
    invoice,
    pending,
    approved,
    filterLabel,
    missingNames,
    invoiceNote,
    stage,
  };
}
export type Data = ReturnType<typeof snapshot>;
export function visibleRows(data: Data, filter: number, query: string) {
  const key = query.trim().toLowerCase();
  return data.rows.filter(
    (r) =>
      (filter === 0 || (filter === 1 ? r.matched : !r.matched)) &&
      [r.clientName, ...(r.matched ? [r.supplierName, r.supplierSku] : [])]
        .join(" ")
        .toLowerCase()
        .includes(key),
  );
}
const format = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export const money = (value: number | null) =>
  value === null ? "—" : format.format(value / 100);
