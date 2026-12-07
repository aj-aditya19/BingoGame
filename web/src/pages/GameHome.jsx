import React from "react";
import Arrow from "../components/Arrow";
import "../styles/GameHome.css";

const Row = ({ title, sub, onClick }) => (
  <button type="button" className="gh-row" onClick={onClick}>
    <span>
      <span className="gh-row-title dp">{title}</span>
      <span className="gh-row-sub">{sub}</span>
    </span>
    <Arrow />
  </button>
);

const GameHome = ({ onCreateRoom, onJoinRoom }) => {
  return (
    <main className="page gamehome">
      <header className="gh-head">
        <p className="cap">Game home</p>
        <h1 className="gh-title dp">What's the plan?</h1>
      </header>

      <Row
        title="Create a room"
        sub="Get a code and send it to a friend."
        onClick={onCreateRoom}
      />
      <Row
        title="Join a room"
        sub="Got a code? Type it in."
        onClick={onJoinRoom}
      />
    </main>
  );
};

export default GameHome;
