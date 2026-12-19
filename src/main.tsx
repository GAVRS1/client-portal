import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ChevronDown, X, Search, CornerDownRight } from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import { Overview } from "./Overview";
import { order, snapshot, money } from "./order.ts";
import { Product } from "./Product";

const { payer } = order;
function App() {
  const [stage, setStage] = useState(1);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const data = snapshot(stage);
  const { rows, count, pending } = data;
  const list = useRef<HTMLHeadingElement>(null);
  const visible = rows.filter(
    (r) =>
      (filter === 0 || (filter === 1 ? r.matched : !r.matched)) &&
      [r.clientName, ...(r.matched ? [r.supplierName, r.supplierSku] : [])]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const details = () => dialog.current?.showModal();
  return (
    <>
      <header>
        <div className="wrap flex items-center">
          <div className="brand flex items-center gap-2">
            <img width="34" src="/mark.svg" alt="" />
            Гектор
          </div>
          <span className="cabinet">Кабинет покупателя</span>

          <button
            onClick={details}
            className="organization"
            aria-label="Реквизиты плательщика"
          >
            <span className="initials">УП</span>
            <span>{payer.name}</span>
            <ChevronDown size={16} />
          </button>
        </div>
      </header>
      <main className="wrap">
        <Overview
          stage={stage}
          data={data}
          onStage={(i) => {
            setStage(i);
            setQuery("");
            setFilter(0);
          }}
          onPending={() => {
            setFilter(2);
            setQuery("");
            requestAnimationFrame(() => {
              list.current?.focus({ preventScroll: true });
              list.current?.scrollIntoView({
                block: "start",
                behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                  ? "instant"
                  : "smooth",
              });
            });
          }}
        />
        <section className="items">
          <div className="tools flex items-center justify-between gap-4 flex-wrap">
            <h2 ref={list} tabIndex={-1}>
              Позиции заявки <span>{rows.length}</span>
            </h2>
            <div className="actions flex gap-3">
              <div className="tabs flex">
                {["Все", "Подобрано", pending ? "В подборе" : "Исключено"].map(
                  (s, i) => (
                    <button
                      key={i}
                      aria-pressed={i === filter}
                      onClick={() => setFilter(i)}
                    >
                      {s} <b>{[rows.length, count, rows.length - count][i]}</b>
                    </button>
                  ),
                )}
              </div>
              <label className="search flex items-center gap-2">
                <Search size={17} />
                <input
                  aria-label="Поиск по товарам"
                  placeholder="Поиск по товарам"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button aria-label="Очистить" onClick={() => setQuery("")}>
                    <X size={15} />
                  </button>
                )}
              </label>
            </div>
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
                  <tr key={r.id}>
                    <td>
                      <div className="flex items-center gap-4">
                        <Product row={r} shipped={stage === 4} />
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
                              {r.supplierName}
                              <span className="sku">Арт. {r.supplierSku}</span>
                            </>
                          ) : (
                            <span className="waiting">
                              {r.excluded
                                ? "Исключено по согласованию"
                                : stage === 0
                                  ? "Ожидает обработки"
                                  : "Ожидает подбора"}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td data-label="Количество">
                      {r.quantity} {r.unit}
                    </td>
                    <td data-label="Цена за ед.">{money(r.price)}</td>
                    <td data-label="Сумма">{money(r.amount)}</td>
                    <td data-label="Отгрузка">
                      {r.matched
                        ? stage === 4
                          ? "Отгружено"
                          : r.shippingEta?.replace("-", "–")
                        : "—"}
                    </td>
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
        </section>
        <footer>Гектор · Демонстрация на учебных данных</footer>
      </main>
      <dialog
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
        aria-label="Реквизиты плательщика"
      >
        <div>
          <button
            className="float-right"
            onClick={() => dialog.current?.close()}
            aria-label="Закрыть"
          >
            <X />
          </button>
          <h2>Реквизиты плательщика</h2>
          <dl>
            {Object.entries({
              Организация: payer.name,
              ИНН: payer.inn,
              КПП: payer.kpp,
              Адрес: payer.address,
              "Электронная почта": payer.email,
            }).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p>{payer.note}</p>
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
