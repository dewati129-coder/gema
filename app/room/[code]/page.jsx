"use client";

import "./style.css";
import Image from "next/image";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function RoomPage({ params }) {
  const { code } = params;
  const [room, setRoom] = useState(null);
  const [players, setPlayers] = useState([]);

  useEffect(() => {
    getRoom();
    getPlayers();

    const interval = setInterval(() => {
      getPlayers();
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  async function getRoom() {
    const { data } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .single();

    setRoom(data);
  }

  async function getPlayers() {
    const { data } = await supabase
      .from("players")
      .select("*")
      .eq("room_code", code)
      .order("point", { ascending: false });

    setPlayers(data || []);
  }

  async function startGame() {
  const { error } = await supabase
    .from("rooms")
    .update({ status: "started" })
    .eq("code", code);

  if (error) {
    console.error(error);
    alert("gagal mulai");
    return;
  }

  setRoom((prev) => ({
    ...prev,
    status: "started",
  }));

  alert("Game dimulai");
}

  if (!room) return <div>Memuat...</div>;

  const theme =
    room.language === "Indonesia"
      ? "#7EA9B3"
      : room.language === "Inggris"
      ? "#C86A6A"
      : "#9B7653";

  return (
    <div
      className="room-container"
      style={{ backgroundColor: theme }}
    >
      <div className="room-card">
        <Image
          src="/logo2.png"
          alt="GEMA"
          width={130}
          height={130}
          priority
          className="logo"
        />

        <div className="divider" />

        {players.length === 0 ? (
          <p className="waiting">
            Menunggu pemain...
          </p>
        ) : (
          <div className="leaderboard">
            {players.map((player) => (
              <div
                key={player.id}
                className="player-row"
              >
                <span>{player.name}</span>
                <span>{player.point} poin</span>
              </div>
            ))}
          </div>
        )}

        <button
          className="start-btn"
          onClick={startGame}
        >
          MULAI
        </button>
      </div>
    </div>
  );
}
