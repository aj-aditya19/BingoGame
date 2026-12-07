import React from "react";
import "../styles/Board.css";

const LineDots = ({ count = 0, total = 5, size = "md" }) => (
  <div
    className={`five five--${size}`}
    role="img"
    aria-label={`${count} of ${total} lines done`}
  >
    {Array.from({ length: total }, (_, i) => (
      <i key={i} className={i < count ? "is-on" : ""} />
    ))}
  </div>
);

export default LineDots;
