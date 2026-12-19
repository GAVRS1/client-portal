import { useRef, useState, useEffect } from "react";
import { SlidersHorizontal, ChevronDown, Check } from "lucide-react";
import { stages } from "./order.ts";
export function Demo({
  stage,
  select,
}: {
  stage: number;
  select: (i: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function close() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="demoBox"
      ref={box}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
    >
      <button
        ref={trigger}
        className="demo"
        aria-label="Деморежим"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <SlidersHorizontal size={16} /> Демо<span>режим</span>
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="options">
          <p>Выберите этап заявки</p>
          {stages.map((s, i) => (
            <button
              key={i}
              aria-pressed={i === stage}
              onClick={() => {
                select(i);
                close();
              }}
            >
              <span>{i + 1}</span>
              {s.title}
              {stage === i && <Check size={16} />}
            </button>
          ))}
          <p>
            Действия учебные. После обновления страницы откроется исходная
            заявка.
          </p>
        </div>
      )}
    </div>
  );
}
