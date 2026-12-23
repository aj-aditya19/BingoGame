import React, { useEffect, useState } from "react";
import MiniBoard from "../components/MiniBoard";
import { DEMO, cellsAt, range } from "../utils/demoCard";
import { playSound } from "../utils/sound";
import "../styles/Result.css";

const WEBSITE_URL = "https://bingogame-web-t73z.vercel.app/";
const CARD_MARKED = cellsAt([
  ...range(0, 10),
  10,
  15,
  20,
  11,
  16,
  21,
  12,
  18,
  24,
]);

const Result = ({ winner, isDraw, onPlayAgain }) => {
  const [countdown, setCountdown] = useState(7);
  const [copyStatus, setCopyStatus] = useState("");

  const isWin = winner === "You";

  // The timeout stops StrictMode from playing the tune twice in development.
  useEffect(() => {
    const id = setTimeout(
      () => playSound(isDraw ? "draw" : isWin ? "win" : "lose"),
      50,
    );
    return () => clearTimeout(id);
  }, [isDraw, isWin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onPlayAgain();
    }, 7000);

    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(prev - 1, 0));
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [onPlayAgain]);

  const shareText = isWin
    ? "I just won a game of Bingo! Come play me:"
    : "Come play Bingo with me:";

  const flash = (msg) => {
    setCopyStatus(msg);
    setTimeout(() => setCopyStatus(""), 1800);
  };

  const copyWebsiteLink = async () => {
    try {
      await navigator.clipboard.writeText(WEBSITE_URL);
      flash("Link copied");
    } catch {
      flash("Copy failed");
    }
  };

  const shareResult = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Bingo",
          text: shareText,
          url: WEBSITE_URL,
        });
      } catch {
        // share sheet closed, nothing to do
      }
      return;
    }

    copyWebsiteLink();
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `${shareText} ${WEBSITE_URL}`,
  )}`;

  let heading = (
    <>
      You <em>lost.</em>
    </>
  );
  let sub = `${winner} completed five lines first.`;
  let kicker = "Game over";

  if (isDraw) {
    heading = (
      <>
        It's a <em>draw.</em>
      </>
    );
    sub = "Both players completed five lines on the same number.";
    kicker = "Both finished";
  } else if (isWin) {
    heading = (
      <>
        You <em>won.</em>
      </>
    );
    sub = "You completed five lines first.";
    kicker = "Five lines. Done.";
  }

  return (
    <main className="page result">
      <section className="result-copy">
        <p className="cap">{kicker}</p>
        <h1 className="result-title dp">{heading}</h1>
        <p className="result-sub">{sub}</p>

        <p className="cap result-share-cap">Share this game</p>
        <div className="result-share">
          <button type="button" className="btn" onClick={shareResult}>
            Share result
          </button>
          <a
            className="link-ul link-ul--sm"
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp
          </a>
          <button
            type="button"
            className="link-ul link-ul--sm"
            onClick={copyWebsiteLink}
          >
            Copy link
          </button>
          <span className="result-status" role="status">
            {copyStatus}
          </span>
        </div>

        <button type="button" className="btn btn--ink" onClick={onPlayAgain}>
          Play again
        </button>
        <p className="result-auto">Back to start in {countdown}s</p>
      </section>

      <div className="result-card" aria-hidden="true">
        <p className="result-card-mark dp">bingo</p>
        <MiniBoard decorative size="sm" numbers={DEMO} marked={CARD_MARKED} />
        <p className="cap result-card-cap">5 lines</p>
      </div>
    </main>
  );
};

export default Result;
