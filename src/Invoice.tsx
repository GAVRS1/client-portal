import { ArrowDownToLine, Clock3, CircleCheck } from "lucide-react";
import { order, positions, money, type Data } from "./order.ts";
export function Download({ original }: { original: boolean }) {
  return (
    <a
      className="downloadLink"
      download={order.invoice.filename}
      href={order.invoice.url}
    >
      <ArrowDownToLine size={19} />
      {original ? "Скачать исходный счёт" : "Скачать счёт"} <span>PDF</span>
    </a>
  );
}
export function Invoice({ data }: { data: Data }) {
  const { invoice, paid, total, count, approved, invoiceNote } = data;
  return (
    <section className="panel invoice" aria-label="Учебный счёт">
      <svg
        className="threads"
        aria-hidden="true"
        viewBox="0 0 360 200"
        fill="none"
      >
        {Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 5} -30 C 300 ${-30 + i * 2}, 120 ${165 - i * 4}, 380 ${206 - i * 4}`}
          />
        ))}
      </svg>
      <div className="invoice-head">
        <span>{invoice ? "Счёт № " + order.invoice.number : "Счёт"}</span>
        <span
          className={
            "payment " + (paid ? "settled" : invoice ? "waitingPay" : "")
          }
        >
          {paid ? <CircleCheck size={14} /> : <Clock3 size={14} />}
          {paid ? "Оплачен" : invoice ? "Не оплачен" : "Не выставлен"}
        </span>
      </div>
      <div className="invoice-main">
        <div aria-live="polite">
          <h2>{invoice ? money(total) : "Ждём подбора"}</h2>
          {invoice && <span>{positions(count)} в счёте</span>}
        </div>
        <img src="/invoice.svg" alt="" width="90" height="90" />
      </div>
      <p>{invoiceNote}</p>
      {invoice && (
        <div className="receipt">
          <Download original={approved} />
          <small>Учебный документ · Не для оплаты</small>
        </div>
      )}
    </section>
  );
}
