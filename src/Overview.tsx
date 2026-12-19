import { useState, useRef, useEffect } from "react";
import {
  Check,
  Copy,
  ClipboardCheck,
  Search,
  FileText,
  Package,
  Truck,
  ListChecks,
  ArrowUpRight,
  Info,
} from "lucide-react";
import { order, stages, positions, type Data, type Action } from "./order.ts";
import "./overview.css";

import { Invoice } from "./Invoice";
import { History } from "./History";
import { Demo } from "./Demo";
const symbols = [ClipboardCheck, Search, ListChecks, FileText, Package, Truck];
type Props = {
  data: Data;
  change: (action: Action) => void;
  onPending: () => void;
  notice: string;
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

export function Overview({ data, change, onPending, notice }: Props) {
  const { stage, count, rows, approved } = data;
  const onStage = (i: number) => change({ type: "preview", stage: i });
  return (
    <>
      <div className="heading">
        <div className="number">
          <h1>Заявка № {order.number}</h1>
          <CopyNumber />
        </div>
        <div className="toolsRight">
          <History data={data} notice={notice} />
          <Demo stage={stage} select={onStage} />
        </div>
      </div>
      <div className="overview">
        <section className="panel process" aria-label="Ход обработки заявки">
          <div className="process-head">
            <div aria-live="polite">
              <div className="kicker">
                <i /> Этап {stage + 1} из {stages.length}
              </div>
              <h2 key={stage}>{stages[stage].title}</h2>
            </div>
            <div className="meter">
              <div>
                {!approved ? "Подобрано" : "Согласовано"}{" "}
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
            {stages.map(({ label, title, short }, i) => {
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
                    <em>{short}</em>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="nextStep">
            <Info size={18} />
            <div>
              <strong>{stages[stage].action}</strong>
              <p>
                {stage === 1 ? "В подборе — " + data.missingNames + ". " : null}
                {stages[stage].description}
              </p>
              {stage === 2 && (
                <>
                  <p>Без предложения — {data.missingNames}.</p>
                  <div className="decision">
                    <button onClick={() => change({ type: "accept" })}>
                      Согласовать · {positions(count)}
                    </button>
                    <button onClick={() => change({ type: "wait" })}>
                      Продолжить ожидание
                    </button>
                  </div>
                </>
              )}
              {stage === 1 && (
                <button onClick={onPending}>
                  Показать позицию в подборе <ArrowUpRight size={15} />
                </button>
              )}
              <div className="notice" role="status">
                {notice}
              </div>
            </div>
          </div>
        </section>
        <Invoice data={data} />
      </div>
    </>
  );
}
