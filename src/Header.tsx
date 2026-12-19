import { useRef } from "react";
import { ChevronDown, X } from "lucide-react";
import { order } from "./order.ts";
const { payer } = order;
export function Header() {
  const dialog = useRef<HTMLDialogElement>(null);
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
      <dialog
        className="payerDetails"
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
