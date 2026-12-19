import { useRef } from "react";
import { History as HistoryIcon, X, Check } from "lucide-react";
import { stages, order, positions, money, type Data } from "./order.ts";
import { Download } from "./Invoice";

export function History({ data, notice }: { data: Data; notice: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        className="historyTrigger"
        aria-label="История заявки и документов"
        title="История заявки и документов"
        onClick={() => ref.current?.showModal()}
      >
        <HistoryIcon size={18} />
        <span>История</span>
      </button>
      <dialog
        ref={ref}
        className="historyPanel"
        aria-label="История заявки и документов"
        onClick={(e) => {
          if (e.target === ref.current) ref.current.close();
        }}
      >
        <div>
          <button
            className="float-right"
            aria-label="Закрыть историю"
            onClick={() => ref.current?.close()}
          >
            <X />
          </button>
          <h2>История заявки</h2>
          <p>Этапы выбранного демосценария</p>
          <ol>
            {stages.slice(0, data.stage + 1).map((s, i) => (
              <li key={s.title}>
                <Check size={16} />
                {s.title}
                {i === data.stage && <small>Сейчас</small>}
              </li>
            ))}
          </ol>
          {notice && <p>{notice}</p>}
          <h3>Документы</h3>
          {data.invoice ? (
            <>
              <strong>№ {order.invoice.number} · Версия 1</strong>
              <p>
                На момент выставления — {positions(data.count)} на{" "}
                {money(data.total)}. Оплата ещё не поступила. Вне счёта —{" "}
                {data.missingNames}.
              </p>
              {data.approved && (
                <p>
                  Позднее состав согласован без этой позиции.{" "}
                  {data.paid ? "Оплата получена. " : ""}Исходный PDF не менялся.
                </p>
              )}
              <div className="receipt">
                <Download original={true} />
                <small>Учебный документ · Не для оплаты</small>
              </div>
            </>
          ) : (
            <p>Счёт пока не выставлен.</p>
          )}
        </div>
      </dialog>
    </>
  );
}
