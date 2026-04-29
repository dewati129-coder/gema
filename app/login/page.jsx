"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import "./style.css";

export default function Login() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [code, setCode] = useState("");

  const joinRoom = async () => {
    if (!name || !code) {
      alert("Isi nama dan kode room dulu");
      return;
    }

    const roomCode = code.toUpperCase();

    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", roomCode)
      .single();

    if (error || !data) {
      alert("Kode room tidak ditemukan");
      return;
    }

    router.push(
      `/join?name=${encodeURIComponent(name)}&code=${roomCode}`
    );
  };

  return (
    <div className="container">
      <div className="left">
        <Image
          src="/logo.png"
          alt="logo"
          width={280}
          height={280}
          priority
          className="logo-img"
        />
      </div>

      <div className="right">
        <div className="box">
          <button
            className="main-btn"
            onClick={() => router.push("/create-room")}
          >
            BUAT ROOM
          </button>

          <input
            className="input"
            type="text"
            placeholder="Nama kamu..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            className="input"
            type="text"
            placeholder="Masukkan kode..."
            value={code}
            maxLength={5}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />

          <button
            className="main-btn"
            onClick={joinRoom}
          >
            MASUK ROOM
          </button>
        </div>
      </div>
    </div>
  );
}
