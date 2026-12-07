import React, { useState } from "react";
import "../styles/Board.css";
import "../styles/Grid.css";

const TOTAL = 25;
const emptyCells = () => Array(TOTAL).fill(null);

const nextEmptyFrom = (cells, from) => {
  for (let step = 0; step < TOTAL; step += 1) {
    const i = (from + step) % TOTAL;
    if (cells[i] === null) return i;
  }
  return null;
};

const Grid = ({ onDone }) => {
  const [cells, setCells] = useState(emptyCells);
  const [active, setActive] = useState(0);

  const used = new Set(cells.filter((v) => v !== null));
  const left = TOTAL - used.size;

  const placeNumber = (n) => {
    if (used.has(n)) return;

    const target =
      cells[active] === null ? active : nextEmptyFrom(cells, active);
    if (target === null) return;

    const next = [...cells];
    next[target] = n;
    setCells(next);
    setActive(nextEmptyFrom(next, target + 1) ?? target);
  };

  const tapCell = (i) => {
    if (cells[i] !== null) {
      const next = [...cells];
      next[i] = null;
      setCells(next);
    }
    setActive(i);
  };

  const shuffleRest = () => {
    const rest = Array.from({ length: TOTAL }, (_, i) => i + 1).filter(
      (n) => !used.has(n),
    );

    for (let i = rest.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [rest[i], rest[j]] = [rest[j], rest[i]];
    }

    setCells(cells.map((v) => (v === null ? rest.pop() : v)));
    setActive(0);
  };

  const clearCard = () => {
    setCells(emptyCells());
    setActive(0);
  };

  const continueNext = () => {
    if (left > 0) return;

    const grid = Array.from({ length: 5 }, (_, r) =>
      cells.slice(r * 5, r * 5 + 5).map((value) => ({ value, chosen: false })),
    );

    onDone(grid);
  };

  return (
    <main className="page build">
      <header className="build-head">
        <p className="cap">Your card</p>
        <h1 className="build-title dp">Build your card.</h1>
        <p className="build-sub">
          Tap a number to drop it in the highlighted spot. Tap a filled spot to
          take its number back. Or let it shuffle the rest.
        </p>
      </header>

      <div className="build-layout">
        <div className="build-card">
          <div className="bd">
            {cells.map((v, i) => {
              const cls = ["bd-cell"];
              if (v === null) cls.push("is-empty");
              if (v === null && i === active) cls.push("is-active");

              return (
                <button
                  key={i}
                  type="button"
                  className={cls.join(" ")}
                  onClick={() => tapCell(i)}
                  aria-label={`Spot ${i + 1}: ${v === null ? "empty" : v}`}
                >
                  {v === null ? "+" : v}
                </button>
              );
            })}
          </div>
        </div>

        <div className="build-side">
          <p className="cap build-left">Numbers left · {left}</p>

          <div className="build-pool">
            {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className="build-num dp"
                disabled={used.has(n)}
                onClick={() => placeNumber(n)}
              >
                {n}
              </button>
            ))}
          </div>

          <div className="build-tools">
            <button
              type="button"
              className="link-ul link-ul--sm"
              onClick={shuffleRest}
              disabled={left === 0}
            >
              Shuffle the rest
            </button>
            <button
              type="button"
              className="link-ul link-ul--sm"
              onClick={clearCard}
            >
              Clear card
            </button>
          </div>

          <button
            type="button"
            className="btn"
            onClick={continueNext}
            disabled={left > 0}
          >
            I'm ready
          </button>
          <p className="build-hint">
            {left > 0
              ? "Fill all 25 spots to continue."
              : "Your card is full. Go for it."}
          </p>
        </div>
      </div>
    </main>
  );
};

export default Grid;
