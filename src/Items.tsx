import type { RefObject } from "react";
import { CornerDownRight } from "lucide-react";
import { money, visibleRows, positions } from "./order.ts";
import { Filters, type FiltersProps } from "./Filters";
import { Product } from "./Product";
import { Download } from "./Invoice";
export function Items({
  list,
  ...props
}: FiltersProps & { list: RefObject<HTMLHeadingElement | null> }) {
  const { data, filter, query, setFilter, setQuery } = props;
  const visible = visibleRows(data, filter, query);
  return (
    <section className="items">
      <div className="tools flex items-center justify-between gap-4 flex-wrap">
        <h2 ref={list} tabIndex={-1}>
          Позиции заявки <span>{data.rows.length}</span>
        </h2>
        <Filters {...props} />
      </div>
      <div className="panel tableBox">
        <table>
          <thead>
            <tr>
              {[
                "Ваша заявка",
                "Предложение поставщика",
                "Кол-во",
                "Цена за ед.",
                "Сумма",
                "Отгрузка",
              ].map((s) => (
                <th key={s}>{s}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr
                className={
                  !r.matched && !r.excluded && data.stage > 0
                    ? "outstanding"
                    : undefined
                }
                key={r.id}
              >
                <td>
                  <div className="flex items-center gap-4">
                    <Product row={r} />
                    <div>
                      <small>В заявке</small>
                      {r.clientName}
                    </div>
                  </div>
                </td>
                <td>
                  <div className="offer flex gap-2">
                    <CornerDownRight size={16} />
                    <div>
                      {r.matched ? (
                        <>
                          <small>Предложение</small>
                          {r.offer}
                          <span className="sku">Арт. {r.supplierSku}</span>
                        </>
                      ) : (
                        <span className="waiting">{r.offer}</span>
                      )}
                    </div>
                  </div>
                </td>
                <td data-label="Количество">
                  {r.quantity} {r.unit}
                </td>
                <td data-label="Цена за ед.">{money(r.price)}</td>
                <td data-label="Сумма">{money(r.amount)}</td>
                <td data-label="Отгрузка">{r.shipping}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visible.length && (
          <div className="empty">
            Нет подходящих позиций
            <button
              onClick={() => {
                setFilter(0);
                setQuery("");
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}
      </div>

      {data.invoice && (
        <div className="totals panel">
          <div>
            <p>Итого по всей заявке · {positions(data.count)} в счёте</p>
            <h2>{money(data.total)}</h2>
            <p>
              {data.approved ? "Исключено по согласованию" : "Пока без цены"} —{" "}
              {data.missingNames}.
            </p>
            {!data.approved && <p>После подбора сумма может измениться.</p>}
          </div>
          <div className="receipt">
            <Download original={data.approved} />
            <small>Учебный документ · Не для оплаты</small>
          </div>
        </div>
      )}
    </section>
  );
}
