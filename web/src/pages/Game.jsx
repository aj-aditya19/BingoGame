import React, { useEffect, useRef, useState } from "react";
import { socket } from "../services/socket";
import {
  cloneGrid,
  evaluateGrid,
  markNumber,
  pickBotMove,
} from "../utils/bingoGame";
import { playSound } from "../utils/sound";
import ChatBox from "./ChatBox";
import MiniBoard from "../components/MiniBoard";
import LineDots from "../components/LineDots";
import "../styles/Board.css";
import "../styles/Game.css";

// Start and end of every completed line, on a 5 x 5 coordinate grid.
const getStrikes = (g = []) => {
  const lines = [];
  for (let i = 0; i < 5; i += 1) {
    const mid = i + 0.5;
    lines.push({ cells: g[i], pos: [0.15, mid, 4.85, mid] });
    lines.push({ cells: g.map((row) => row[i]), pos: [mid, 0.15, mid, 4.85] });
  }
  lines.push({ cells: g.map((row, i) => row[i]), pos: [0.2, 0.2, 4.8, 4.8] });
  lines.push({
    cells: g.map((row, i) => row[4 - i]),
    pos: [4.8, 0.2, 0.2, 4.8],
  });
  return lines.filter(({ cells }) => cells.every((cell) => cell.chosen));
};

const Game = ({
  roomId,
  offlineMode = false,
  initialGrid,
  myUserId,
  myName,
  initialTurnUserId,
  botPlayerId,
  botPlayerName = "Opponent",
  botInitialGrid,
  onGameEnd,
}) => {
  const [grid, setGrid] = useState(() => cloneGrid(initialGrid));
  const [botGrid, setBotGrid] = useState(() =>
    botInitialGrid ? cloneGrid(botInitialGrid) : null,
  );
  const [currentTurn, setCurrentTurn] = useState(
    offlineMode ? myUserId : (initialTurnUserId ?? null),
  );
  const [winner, setWinner] = useState(null);
  const [lastCalled, setLastCalled] = useState(null);

  const endTimer = useRef(null);
  useEffect(() => () => clearTimeout(endTimer.current), []);
  const showResultSoon = (result) => {
    clearTimeout(endTimer.current);
    endTimer.current = setTimeout(() => onGameEnd(result), 1800);
  };

  const isBotGame = offlineMode && !!botPlayerId;

  const [prevInitialGrid, setPrevInitialGrid] = useState(initialGrid);
  if (initialGrid !== prevInitialGrid) {
    setPrevInitialGrid(initialGrid);
    setGrid(cloneGrid(initialGrid));
  }

  const [prevBotInitialGrid, setPrevBotInitialGrid] = useState(botInitialGrid);
  if (botInitialGrid !== prevBotInitialGrid) {
    setPrevBotInitialGrid(botInitialGrid);
    if (botInitialGrid) {
      setBotGrid(cloneGrid(botInitialGrid));
    }
  }

  const turnSource = `${offlineMode}|${initialTurnUserId}`;
  const [prevTurnSource, setPrevTurnSource] = useState(turnSource);
  if (turnSource !== prevTurnSource) {
    setPrevTurnSource(turnSource);
    if (!offlineMode && initialTurnUserId) {
      setCurrentTurn(initialTurnUserId);
    }
  }

  useEffect(() => {
    if (offlineMode) return undefined;

    const onGameStart = ({ turnUserId }) => {
      setCurrentTurn(turnUserId);
    };

    const onTurn = ({ userId }) => {
      setCurrentTurn(userId);
    };

    const onUpdate = ({ number }) => {
      setLastCalled(number);
      setGrid((prev) => {
        const nextState = evaluateGrid(markNumber(prev, number));

        if (nextState.win && !winner) {
          socket.emit("game:win", {
            roomId,
            userId: myUserId,
          });
        }

        return nextState.newGrid;
      });
    };

    const onWin = ({ userId }) => {
      setWinner(userId);

      showResultSoon({
        winnerName:
          userId === myUserId
            ? "You"
            : botPlayerId
              ? botPlayerName
              : "Opponent",
        draw: false,
      });
    };

    socket.on("game-start", onGameStart);
    socket.on("game:turn", onTurn);
    socket.on("game:update", onUpdate);
    socket.on("game:win", onWin);

    return () => {
      socket.off("game-start", onGameStart);
      socket.off("game:turn", onTurn);
      socket.off("game:update", onUpdate);
      socket.off("game:win", onWin);
    };
  }, [
    offlineMode,
    myUserId,
    botPlayerId,
    botPlayerName,
    onGameEnd,
    roomId,
    winner,
  ]);
  const finishOfflineGame = (winnerId, draw = false) => {
    setWinner(draw ? "draw" : winnerId);
    showResultSoon({
      winnerName:
        draw || !winnerId ? "" : winnerId === myUserId ? "You" : botPlayerName,
      draw,
    });
  };

  const applyOfflineMove = (number) => {
    setLastCalled(number);
    const nextHumanState = evaluateGrid(markNumber(grid, number));
    const nextBotState = botGrid
      ? evaluateGrid(markNumber(botGrid, number))
      : null;

    setGrid(nextHumanState.newGrid);
    if (nextBotState) {
      setBotGrid(nextBotState.newGrid);
    }

    if (nextHumanState.win && nextBotState?.win) {
      finishOfflineGame(null, true);
      return;
    }

    if (nextHumanState.win) {
      finishOfflineGame(myUserId, false);
      return;
    }

    if (nextBotState?.win) {
      finishOfflineGame(botPlayerId, false);
      return;
    }

    setCurrentTurn((prev) =>
      prev === myUserId && botPlayerId ? botPlayerId : myUserId,
    );
  };

  useEffect(() => {
    if (!isBotGame || winner || currentTurn !== botPlayerId || !botGrid) {
      return undefined;
    }

    const timer = setTimeout(() => {
      const selectedNumber = pickBotMove(botGrid, grid);

      if (selectedNumber === null) {
        finishOfflineGame(null, true);
        return;
      }

      applyOfflineMove(selectedNumber);
    }, 600);

    return () => clearTimeout(timer);
  }, [
    isBotGame,
    botPlayerId,
    botGrid,
    grid,
    currentTurn,
    winner,
    applyOfflineMove,
    finishOfflineGame,
  ]);

  const isLocked = offlineMode
    ? currentTurn !== myUserId || !!winner
    : currentTurn !== myUserId || !!winner;

  const selectNumber = (cell) => {
    if (isLocked) return;
    if (cell.chosen) return;

    if (offlineMode) {
      applyOfflineMove(cell.value);
      return;
    }

    socket.emit("game:select-number", {
      roomId,
      number: cell.value,
      userId: myUserId,
    });
  };

  const getTitle = () => {
    if (winner) {
      if (winner === "draw") {
        return { text: "Draw", class: "turn" };
      }

      return winner === myUserId
        ? { text: "You Win", class: "win" }
        : { text: "You Lost", class: "lose" };
    }

    return currentTurn === myUserId
      ? { text: "Your Turn", class: "turn" }
      : {
          text: `${botPlayerId ? botPlayerName : "Opponent"} Turn`,
          class: "turn",
        };
  };

  const title = getTitle();
  const opponentName = botPlayerId ? botPlayerName : "Opponent";
  const strikes = getStrikes(grid);
  const myLines = strikes.length;
  const showDot = !winner && currentTurn === myUserId;

  useEffect(() => {
    if (lastCalled !== null) playSound("call");
  }, [lastCalled]);

  const prevLines = useRef(myLines);
  useEffect(() => {
    if (myLines > prevLines.current) playSound("line");
    prevLines.current = myLines;
  }, [myLines]);

  const prevTurn = useRef(currentTurn);
  useEffect(() => {
    if (currentTurn !== prevTurn.current && currentTurn === myUserId) {
      playSound("turn");
    }
    prevTurn.current = currentTurn;
  }, [currentTurn, myUserId]);

  return (
    <main className="page game">
      <div className={`game-layout ${offlineMode ? "game-layout--solo" : ""}`}>
        <aside className="game-side">
          <p className="cap">{opponentName} · card hidden</p>
          <MiniBoard hidden size="sm" label="Opponent's card, hidden" />
          <p className="game-side-note">
            You can't see their numbers, and they can't see yours.
          </p>
        </aside>

        <section className="game-main">
          <p className="cap">
            {offlineMode ? "Practice game" : `Room ${roomId}`}
          </p>

          <div className="game-head">
            <h1 className={`game-title dp ${title.class}`}>
              {title.text}
              {showDot && <span className="dot" />}
            </h1>

            <div className="game-lines">
              <p className="cap">Your lines · {myLines} of 5</p>
              <LineDots count={Math.min(myLines, 5)} size="sm" />
            </div>
          </div>

          <div className="bd game-board">
            {grid.flat().map((cell, i) => {
              const cls = ["bd-cell"];
              if (cell.chosen) cls.push("is-marked");
              if (cell.completed) cls.push("is-done");
              if (cell.value === lastCalled) cls.push("is-last");

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => selectNumber(cell)}
                  disabled={cell.chosen || isLocked}
                  className={cls.join(" ")}
                >
                  {cell.value}
                </button>
              );
            })}

            <svg
              className="game-strikes"
              viewBox="0 0 5 5"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {strikes.map(({ pos: [x1, y1, x2, y2] }) => (
                <line key={`${x1}-${y1}-${x2}-${y2}`} {...{ x1, y1, x2, y2 }} />
              ))}
            </svg>
          </div>

          <p className="game-called">
            {lastCalled !== null ? (
              <>
                Last called <span className="dp">{lastCalled}</span>
              </>
            ) : (
              "No number called yet"
            )}
          </p>
        </section>

        {!offlineMode && (
          <ChatBox roomId={roomId} myUserId={myUserId} myName={myName} />
        )}
      </div>
    </main>
  );
};

export default Game;
