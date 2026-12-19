import { useRef } from "react";
import { Maximize2, X } from "lucide-react";
import { money, type snapshot } from "./order.ts";
type Row = ReturnType<typeof snapshot>["rows"][number];

export function Product({ row, shipped }: { row: Row; shipped: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const url = "/products/" + row.id + ".webp";
  return (
    <>
      <button
        className="thumb"
        onClick={() => ref.current?.showModal()}
        aria-label={"Открыть позицию " + row.id + " — " + row.clientName}
      >
        <img src={url} alt="" width="480" height="480" />
        <Maximize2 size={13} />
      </button>
      <dialog
        className="inspector"
        ref={ref}
        aria-label={"Позиция " + row.id}
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <div className="flex items-center justify-between">
            <strong>Позиция № {row.id}</strong>
            <button
              onClick={() => ref.current?.close()}
              aria-label="Закрыть просмотр"
            >
              <X size={21} />
            </button>
          </div>
          <figure>
            <img src={url} alt={row.clientName} />
            <figcaption>Иллюстрация · Внешний вид может отличаться</figcaption>
          </figure>
          <p>Ваша заявка</p>
          <h2>{row.clientName}</h2>
          <p>Предложение поставщика</p>
          <strong>
            {row.matched
              ? row.supplierName
              : row.excluded
                ? "Исключено по согласованию"
                : "Ожидает подбора"}
          </strong>
          {row.matched && <div className="sku">{row.supplierSku}</div>}
          <dl>
            {Object.entries({
              Количество: row.quantity + " " + row.unit,
              "Цена за единицу": money(row.price),
              Сумма: money(row.amount),
              Отгрузка: row.matched
                ? shipped
                  ? "Отгружено"
                  : row.shippingEta
                : "—",
            }).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </dialog>
    </>
  );
}
