import React, { useState } from "react";
import "../styles/Show-RoomId.css";

const ShowRoomId = ({ roomId, isHost, gotolobby }) => {
  const [copied, setCopied] = useState(false);

  const flashCopied = () => {
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      flashCopied();
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const shareInvite = async () => {
    const text = `Join my Bingo room with this code: ${roomId}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Bingo", text });
      } catch {
        console.log("Share canceled or failed");
      }
      return;
    }

    copyRoomId();
  };

  return (
    <main className="page room">
      <p className="cap">Room created</p>
      <p className="room-code dp">{roomId}</p>

      <p className="room-subtitle">
        Share this code with your friend so they can join the game.
      </p>

      <div className="room-tools">
        <button type="button" className="link-ul" onClick={copyRoomId}>
          Copy code
        </button>
        <button type="button" className="link-ul" onClick={shareInvite}>
          Share invite
        </button>
        <span className="room-copied" role="status">
          {copied ? "Code copied" : ""}
        </span>
      </div>

      {isHost && (
        <button type="button" className="btn" onClick={gotolobby}>
          Go to lobby
        </button>
      )}
    </main>
  );
};

export default ShowRoomId;
