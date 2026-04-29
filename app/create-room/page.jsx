"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import "./style.css";

export default function CreateRoom() {
  const [language, setLanguage] = useState("Indonesia");
  const router = useRouter();

  const generateRoom = async () => {
    try {
      const roomCode = Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase();

      const { error } = await supabase
        .from("rooms")
        .insert([
          {
            code: roomCode,
            language,
            status: "waiting",
          },
        ]);

      if (error) throw error;

      router.push(`/room/${roomCode}`);
    } catch (err) {
      console.error(err);
      alert("Gagal bikin room");
    }
  };

  return (
    <div className="container">
      <div className="box">
        <h2>Buat Room</h2>

        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        >
          <option>Indonesia</option>
          <option>Inggris</option>
          <option>Jawa</option>
        </select>

        <button onClick={generateRoom}>
          GENERATE ROOM
        </button>
      </div>
    </div>
  );
}