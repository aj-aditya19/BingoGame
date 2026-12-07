import React from "react";
import Arrow from "../components/Arrow";
import LineDots from "../components/LineDots";
import MiniBoard from "../components/MiniBoard";
import { DEMO, cellsAt, range } from "../utils/demoCard";
import "../styles/HowToPlay.css";

const Step = ({ n, title, text, children }) => (
  <section className="howto-step">
    <div className="howto-copy">
      <span className="howto-n dp">{n}</span>
      <h2 className="howto-h dp">{title}</h2>
      <p className="howto-p">{text}</p>
    </div>
    <div className="howto-figs">{children}</div>
  </section>
);

const Fig = ({ caption, size = 220, children }) => (
  <figure className="howto-fig" style={{ width: size }}>
    {children}
    <figcaption className="cap">{caption}</figcaption>
  </figure>
);

const FIVE_LINES = cellsAt([...range(0, 10), 10, 15, 20, 11, 16, 21, 12, 18, 24]);

const HowToPlay = () => (
  <main className="page howto">
    <header className="howto-head">
      <p className="cap">How to play</p>
      <h1 className="howto-title dp">Learn it in a minute.</h1>
    </header>

    <Step
      n={1}
      title="Make your card"
      text="Put the numbers 1 to 25 on a 5×5 card, each one once. Place them any way you like, or tap shuffle. Only you can see your card."
    >
      <Fig caption="Your card">
        <MiniBoard size="sm" numbers={DEMO} />
      </Fig>
    </Step>

    <Step
      n={2}
      title="Pick on your turn"
      text="When your screen shows Your turn, tap any number on your card that is not crossed yet."
    >
      <Fig caption="Tap 13">
        <MiniBoard size="sm" numbers={DEMO} last={13} />
      </Fig>
    </Step>

    <Step
      n={3}
      title="It crosses on both cards"
      text="The number you pick is crossed out on your card and on your opponent's card too. So choose carefully."
    >
      <Fig caption="Your card">
        <MiniBoard size="sm" numbers={DEMO} marked={new Set([13])} last={13} />
      </Fig>
      <span className="howto-arrow">
        <Arrow />
      </span>
      <Fig caption="Their card, 13 crossed too">
        <MiniBoard size="sm" hidden />
      </Fig>
    </Step>

    <Step
      n={4}
      title="Complete a line"
      text="A line is five crossed numbers in a row, a column or a diagonal. There are 12 possible lines."
    >
      <Fig caption="Row" size={180}>
        <MiniBoard size="sm" numbers={DEMO} marked={cellsAt(range(5, 10))} />
      </Fig>
      <Fig caption="Column" size={180}>
        <MiniBoard
          size="sm"
          numbers={DEMO}
          marked={cellsAt([1, 6, 11, 16, 21])}
        />
      </Fig>
      <Fig caption="Diagonal" size={180}>
        <MiniBoard
          size="sm"
          numbers={DEMO}
          marked={cellsAt([0, 6, 12, 18, 24])}
        />
      </Fig>
    </Step>

    <Step
      n={5}
      title="Five lines wins"
      text="The first player to finish five lines takes the game. It ends instantly."
    >
      <Fig caption="5 lines done">
        <MiniBoard size="sm" numbers={DEMO} marked={FIVE_LINES} />
      </Fig>
      <LineDots count={5} size="lg" />
    </Step>

    <p className="howto-tip">
      <span className="dp">Tip:</span> every number you pick also helps your
      opponent. Pick numbers that help you more than them.
    </p>
  </main>
);

export default HowToPlay;
