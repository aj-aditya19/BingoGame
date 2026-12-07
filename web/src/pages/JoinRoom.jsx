import React, { useState } from "react";
import { socket } from "../services/socket";
import { gameApi } from "../services/api";
import MiniBoard from "../components/MiniBoard";
import "../styles/JoinRoom.css";

const JoinRoom = ({ grid, user, onJoined }) => {
  const [roomId, setRoomId] = useState("");

  const joinRoom = async (e) => {
    if (e) e.preventDefault();

    const code = roomId.trim();

    if (!code) {
      alert("Please enter Room ID");
      return;
    }

    const res = await gameApi.joinRoom(code);

    if (!res.success) {
      alert(res.message);
      return;
    }

    socket.emit("join-room", {
      roomId: code,
      user: {
        _id: user._id,
        name: user.name,
        grid,
        role: "Invited",
      },
    });

    onJoined(code);
  };

  return (
    <main className="page join">
      <form className="join-copy" onSubmit={joinRoom}>
        <p className="cap">Join a room</p>
        <h1 className="join-title dp">Enter the code.</h1>

        <label className="join-label" htmlFor="join-code">
          Room code
        </label>
        <input
          id="join-code"
          className="join-input dp"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="K7Q2M"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        />

        <p className="join-sub">
          Ask your friend for the code shown in their lobby.
        </p>

        <button type="submit" className="btn">
          Join room
        </button>
      </form>

      <div className="join-art">
        <MiniBoard decorative hidden size="sm" />
      </div>
    </main>
  );
};

export default JoinRoom;
