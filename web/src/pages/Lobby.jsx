import React, { useState } from "react";
import MiniBoard from "../components/MiniBoard";
import "../styles/Lobby.css";

const cardNumbers = (player) =>
  player?.grid ? player.grid.flat().map((cell) => cell.value) : [];

const Lobby = ({ roomId, isHost, player1, player2, onStartGame }) => {
  const [copied, setCopied] = useState(false);

  const me = isHost ? player1 : player2;
  const them = isHost ? player2 : player1;
  const myNumbers = cardNumbers(me);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  return (
    <main className="page lobby">
      <header className="lobby-head">
        <div>
          <p className="cap">Room code</p>
          <h1 className="lobby-code dp">{roomId}</h1>
        </div>

        <div className="lobby-tools">
          <button
            type="button"
            className="link-ul link-ul--sm"
            onClick={copyCode}
          >
            Copy code
          </button>
          <span className="lobby-copied" role="status">
            {copied ? "Copied" : ""}
          </span>
        </div>
      </header>

      <div className="lobby-players">
        <section className="lobby-side">
          <p className="cap lobby-who">
            You · {isHost ? "host" : "invited"}
            <span className="dot" />
          </p>
          {myNumbers.length ? (
            <MiniBoard numbers={myNumbers} label="Your card" />
          ) : (
            <p className="lobby-wait">Your card is not ready.</p>
          )}
        </section>

        <section className="lobby-side lobby-side--them">
          <p className="cap lobby-who">
            {them ? `${them.name} · ${isHost ? "joined" : "host"}` : "Waiting"}
            {them && <span className="dot" />}
          </p>
          {them ? (
            <>
              <MiniBoard hidden label="Opponent's card, hidden" />
              <p className="lobby-note">
                Their card stays hidden. So does yours.
              </p>
            </>
          ) : (
            <p className="lobby-wait">Waiting for another player…</p>
          )}
        </section>
      </div>

      <footer className="lobby-foot">
        {isHost && player2 && (
          <>
            <button type="button" className="btn" onClick={onStartGame}>
              Start game
            </button>
            <span className="lobby-foot-text">
              Both cards are ready. You are the host.
            </span>
          </>
        )}

        {isHost && !player2 && (
          <span className="lobby-foot-text">
            Share the code with your friend. The game can start once they join.
          </span>
        )}

        {!isHost && (
          <span className="lobby-foot-text">
            Waiting for the host to start the game…
          </span>
        )}
      </footer>
    </main>
  );
};

export default Lobby;
