import { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "./style.css";
import { Overview } from "./Overview";
import { snapshot, transition, type Action, positions } from "./order.ts";
import { Header } from "./Header";
import { Items } from "./Items";
import "./review.css";

function App() {
  const [stage, setStage] = useState(1);
  const [filter, setFilter] = useState(0);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const list = useRef<HTMLHeadingElement>(null);
  const data = snapshot(stage);
  function change(action: Action) {
    const next = transition(stage, action);
    setStage(next);
    setFilter(0);
    setQuery("");
    setNotice(
      action.type === "accept"
        ? "Вы согласовали поставку · " + positions(data.count)
        : action.type === "wait"
          ? "Вы решили дождаться полного предложения. Подбор продолжается."
          : "",
    );
  }
  function showPending() {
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
  }
  return (
    <>
      <Header />
      <main className="wrap">
        <Overview
          data={data}
          change={change}
          notice={notice}
          onPending={showPending}
        />
        <Items
          data={data}
          list={list}
          filter={filter}
          setFilter={setFilter}
          query={query}
          setQuery={setQuery}
        />
        <footer>Гектор · Демонстрация на учебных данных</footer>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
