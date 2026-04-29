"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import "./style.css";

const characters = {
  Indonesia: [
    "Jenderal Sudirman: The Phantom Strategist",
    "Cut Nyak Dhien: The Iron Queen of Aceh",
    "Sultan Hasanuddin: The Great Phoenix of the East",
    "Tan Malaka: The Ghost of the Revolution",
    "Nyi Ageng Serang: The Strategic Shadow",
  ],
  Inggris: [
    "Grigori Rasputin: The Unkillable Mystic",
    "Napoleon Bonaparte: The Artillery Emperor",
    "Joan of Arc: The Holy Vanguard",
    "Sherlock Holmes: The Mind-Palace Master",
    "William Shakespeare: The Fate Weaver",
  ],
  Jawa: [
    "Ken Arok: The Cursed Rogue",
    "Nyi Roro Kidul: The Ocean Sovereign",
    "Raden Wijaya: The Founder of the Sun",
    "Aji Saka: The Word Weaver",
    "Gajah Mada: The Eternal Mahapatih",
  ],
};

export default function JoinPage() {
  const search = useSearchParams();
  const router = useRouter();

  const name = search.get("name");
  const code = search.get("code");

  const [room, setRoom] = useState(null);
  const [selected, setSelected] = useState("");

  useEffect(() => {
    loadRoom();
  }, []);

  async function loadRoom() {
    const { data } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .single();

    setRoom(data);
  }

  async function chooseCharacter() {
    if (!selected) {
      alert("Pilih karakter dulu");
      return;
    }

    const { error } = await supabase
      .from("players")
      .insert([
        {
          room_code: code,
          name,
          point: 0,
          character: selected,
          status: "waiting",
        },
      ]);

    if (error) {
      console.error(error);
      alert("Gagal masuk");
      return;
    }

    router.push(
      `/game?name=${encodeURIComponent(name)}&code=${code}`
    );
  }

  if (!room) return <div>Memuat...</div>;

  const list = characters[room.language] || [];

  return (
    <div className="join-container">
      <div className="join-box">
        <h1>Pilih Karakter</h1>
        <p>{name} | Room {code}</p>

        <div className="char-list">
          {list.map((char) => (
            <button
              key={char}
              className={
                selected === char
                  ? "char-btn active"
                  : "char-btn"
              }
              onClick={() => setSelected(char)}
            >
              {char}
            </button>
          ))}
        </div>

        <button
          className="continue-btn"
          onClick={chooseCharacter}
        >
          MASUK GAME
        </button>
      </div>
    </div>
  );
}
