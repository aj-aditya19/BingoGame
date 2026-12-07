import React from "react";

const Arrow = ({ width = 56 }) => (
  <svg
    width={width}
    height={width * 0.375}
    viewBox="0 0 64 24"
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M2 12h56M48 4l10 8-10 8"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default Arrow;
