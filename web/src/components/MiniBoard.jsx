import React from "react";
import "../styles/Board.css";

const MiniBoard = ({
  numbers = [],
  marked,
  last,
  hidden = false,
  size = "lg",
  decorative = false,
  label = "Bingo card",
  className = "",
}) => {
  const cells = numbers.length ? numbers : Array(25).fill(null);
  const a11y = decorative
    ? { "aria-hidden": "true" }
    : { role: "img", "aria-label": label };

  return (
    <div className={`bd bd--${size} ${className}`.trim()} {...a11y}>
      {cells.map((n, i) => {
        const cls = ["bd-cell"];
        if (hidden) {
          cls.push("is-hidden");
        } else {
          if (marked && marked.has(n)) cls.push("is-marked");
          if (n === last) cls.push("is-last");
        }
        return (
          <span key={i} className={cls.join(" ")}>
            {hidden ? "\u2022" : n}
          </span>
        );
      })}
    </div>
  );
};

export default MiniBoard;
