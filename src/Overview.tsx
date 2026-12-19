import { useState, useRef, useEffect } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  ClipboardCheck,
  Search,
  FileText,
  Package,
  Truck,
  SlidersHorizontal,
  ArrowDownToLine,
  ArrowUpRight,
  Info,
  Clock3,
  CircleCheck,
} from "lucide-react";
import { order, stages, money, type snapshot } from "./order.ts";
import "./overview.css";

const symbols = [ClipboardCheck, Search, FileText, Package, Truck];
const mobileSteps = ["Приём", "Подбор", "Условия", "Сборка", "Отгрузка"];
type Props = {
  stage: number;
  data: ReturnType<typeof snapshot>;
  onStage: (step: number) => void;
  onPending: () => void;
};

function CopyNumber() {
  const [message, setMessage] = useState("");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(order.number);
      setMessage("Номер скопирован");
    } catch {
      setMessage("Выделите номер вручную");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2200);
  }
  return (
    <button
      className="copy"
      aria-label="Скопировать номер заявки"
      title="Скопировать номер заявки"
      onClick={copy}
    >
      {message === "Номер скопирован" ? (
        <Check size={18} />
      ) : (
        <Copy size={18} />
      )}
      <span role="status">{message}</span>
    </button>
  );
}

function Invoice({ stage, data }: { stage: number; data: Props["data"] }) {
  const { invoice, paid, total, count } = data;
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
          {invoice && <span>{count} позиций в счёте</span>}
        </div>
        <img src="/invoice.svg" alt="" width="90" height="90" />
      </div>
      <p>
        {
          [
            "Когда подберём товары и уточним цены, здесь появится PDF со счётом.",
            "Тройник пока не включён. После подбора сумма может измениться.",
            "Стоимость согласована. Тройник исключён из поставки.",
            "В PDF сохранён статус на дату выставления счёта.",
            "В PDF сохранён статус на дату выставления счёта.",
          ][stage]
        }
      </p>
      {invoice && (
        <div className="receipt">
          <a download={order.invoice.filename} href={order.invoice.url}>
            <ArrowDownToLine size={20} />
            {paid ? "Скачать исходный счёт" : "Скачать счёт"} <span>PDF</span>
          </a>
          <small>Учебный документ · Не для оплаты</small>
        </div>
      )}
    </section>
  );
}

export function Overview({ stage, data, onStage, onPending }: Props) {
  const { count, rows } = data;
  return (
    <>
      <div className="heading">
        <div className="number">
          <h1>Заявка № {order.number}</h1>
          <CopyNumber />
        </div>
        <label className="demo">
          <SlidersHorizontal size={16} /> Демо<span>режим</span>
          <ChevronDown size={16} />
          <select
            value={stage}
            aria-label="Демонстрация этапов"
            onChange={(e) => onStage(+e.target.value)}
          >
            {stages.map((s, i) => (
              <option key={i} value={i}>
                {i + 1}. {s[1]}
                {i === 1 ? " (исходные данные)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="overview">
        <section className="panel process" aria-label="Ход обработки заявки">
          <div className="process-head">
            <div aria-live="polite">
              <div className="kicker">
                <i /> Этап {stage + 1} из 5
              </div>
              <h2 key={stage}>{stages[stage][1]}</h2>
            </div>
            <div className="meter">
              <div>
                {stage < 2 ? "Подобрано" : "Согласовано"}{" "}
                <strong>
                  {count} из {rows.length}
                </strong>
              </div>
              <div aria-hidden="true">
                {rows.map((r, i) => (
                  <i key={r.id} className={i < count ? "filled" : ""} />
                ))}
              </div>
            </div>
          </div>
          <ol className="journey" aria-label="Переключить этап в деморежиме">
            {stages.map(([label, title], i) => {
              const Icon = i < stage ? Check : symbols[i];
              return (
                <li
                  key={i}
                  className={i < stage ? "past" : i === stage ? "present" : ""}
                >
                  <button
                    onClick={() => onStage(i)}
                    aria-current={i === stage ? "step" : undefined}
                    title={"Демо · " + title}
                    aria-label={`Демо, этап ${i + 1}. ${title}${i < stage ? ", пройден" : ""}`}
                  >
                    <span>
                      <Icon size={21} />
                    </span>
                    <b>{label}</b>
                    <em>{mobileSteps[i]}</em>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="nextStep">
            <Info size={18} />
            <div>
              <strong>
                {
                  [
                    "Проверим список товаров",
                    "От вас пока ничего не требуется",
                    "Проверьте счёт",
                    "Оплата получена",
                    "Проверьте товары при получении",
                  ][stage]
                }
              </strong>
              <p>{stages[stage][2]}</p>
              {stage === 1 && (
                <button onClick={onPending}>
                  Показать позицию в подборе <ArrowUpRight size={15} />
                </button>
              )}
            </div>
          </div>
        </section>
        <Invoice stage={stage} data={data} />
      </div>
    </>
  );
}
