import { useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowDownToLine,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Package,
  Search,
  SlidersHorizontal,
  Truck,
  X,
  CornerDownRight,
  Info,
} from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import { order, stages, snapshot, money } from "./order.ts";
import { Product } from "./Product";

const icons = [ClipboardCheck, Search, FileText, Package, Truck];
const { payer } = order;
function App() {
  const [stage, setStage] = useState(1);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const { rows, count, total, paid, invoice, pending } = snapshot(stage);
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
          <label className="demo ml-auto flex items-center gap-2">
            <SlidersHorizontal size={16} /> Демо
            <span> · Этап {stage + 1} из 5</span>
            <ChevronDown size={16} />
            <select
              value={stage}
              aria-label="Демонстрация этапов"
              onChange={(e) => {
                setStage(+e.target.value);
                setFilter(0);
                setQuery("");
              }}
            >
              {stages.map((s, i) => (
                <option key={i} value={i}>
                  {i + 1}. {s[1]}
                  {i === 1 ? " (исходные данные)" : ""}
                </option>
              ))}
            </select>
          </label>
          <button
            className="avatar"
            onClick={details}
            aria-label="Данные организации"
          >
            УП
          </button>
        </div>
      </header>
      <main className="wrap">
        <div className="heading flex flex-wrap items-center justify-between gap-3">
          <h1>Заявка № {order.number}</h1>
          <button onClick={details} className="payer flex items-center gap-2">
            <Building2 size={17} />
            {payer.name}
            <ChevronRight size={16} />
          </button>
        </div>
        <section
          className="summary grid"
          aria-label="Состояние заявки"
          aria-live="polite"
          key={stage}
        >
          <div className="panel status">
            <div className="flex items-center justify-between">
              <span className="eyebrow">Обработка заявки</span>
              <span className="counter">Этап {stage + 1} из 5</span>
            </div>
            <div className="stageTitle">
              <h2>{stages[stage][1]}</h2>
              <span>
                {stage < 2
                  ? "Подобрано " + count + " из " + rows.length
                  : "Согласовано " + count + " из " + rows.length}
              </span>
            </div>
            <ol className="steps flex">
              {stages.map(([label], i) => {
                const Icon = i < stage ? Check : icons[i];
                return (
                  <li
                    key={i}
                    className={i === stage ? "now" : i < stage ? "done" : ""}
                    aria-current={i === stage ? "step" : undefined}
                  >
                    <div>
                      <Icon size={20} />
                    </div>
                    {label}
                  </li>
                );
              })}
            </ol>
            <p className="note flex gap-2">
              <Info size={17} />
              {stages[stage][2]}
            </p>
          </div>
          <div className="panel bill flex flex-col">
            <div className="flex items-center justify-between gap-1">
              <span className="eyebrow">
                {invoice ? "Счёт на " + count + " позиций" : "Счёт"}
              </span>
              <span className={"chip " + (paid ? "paid" : "")}>
                {invoice ? (paid ? "Оплачен" : "Не оплачен") : "Не выставлен"}
              </span>
            </div>
            <h2>{invoice ? money(total) : "Расчёт впереди"}</h2>
            <p>
              {
                [
                  "Счёт появится после подбора товаров.",
                  "Итог может измениться. Тройник DN160/110 пока не включён в счёт.",
                  "Тройник исключён из суммы по согласованию.",
                  "В исходном PDF указан статус на дату выставления.",
                  "В исходном PDF указан статус на дату выставления.",
                ][stage]
              }
            </p>
            {invoice && (
              <a
                className="download flex items-center justify-center gap-2"
                download={order.invoice.filename}
                href={order.invoice.url}
              >
                <ArrowDownToLine size={19} />
                {paid ? "Исходный счёт" : "Скачать счёт"}
                <span>PDF</span>
              </a>
            )}
            {invoice && <small>Учебный счёт · Не для оплаты</small>}
          </div>
        </section>
        <section className="items">
          <div className="tools flex items-center justify-between gap-4 flex-wrap">
            <h2>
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
