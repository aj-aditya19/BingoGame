import React from "react";
import MiniBoard from "../components/MiniBoard";
import { DEMO, cellsAt } from "../utils/demoCard";
import "../styles/Landing.css";

const DEMO_MARKED = cellsAt([5, 6, 7, 8, 9, 1, 11, 16, 21, 0, 12]);

const Landing = ({ onPlayWithBot, onLogin }) => {
  return (
    <main className="page landing">
      <section className="landing-copy">
        <p className="cap">Two players. One card each. No caller.</p>
        <h1 className="landing-title dp">Call your own numbers.</h1>
        <p className="landing-text">
          Build your 5×5 card, pick from it on your turn, and watch the number
          cross out on both cards. First to five lines wins.
        </p>

        <div className="landing-actions">
          <button type="button" className="btn" onClick={onLogin}>
            Play a friend
          </button>
          <button type="button" className="link-ul" onClick={onPlayWithBot}>
            or try the bot
          </button>
        </div>
      </section>

      <div className="landing-art">
        <MiniBoard
          decorative
          numbers={DEMO}
          marked={DEMO_MARKED}
          last={13}
        />
      </div>
    </main>
  );
};

export default Landing;
