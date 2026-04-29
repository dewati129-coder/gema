"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function GamePage() {
  const search = useSearchParams();

  const name = search.get("name");
  const code = search.get("code");

  const [room, setRoom] = useState(null);
  const [player, setPlayer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingAI, setLoadingAI] = useState(false);
  const [recording, setRecording] = useState(false);

  useEffect(() => {
    loadData();
  }, [name, code]);

  useEffect(() => {
    if (
      room &&
      player &&
      room.status === "started" &&
      messages.length === 0
    ) {
      setMessages([
        {
          sender: "ai",
          text: getOpeningMessage(room.language),
        },
      ]);
    }
  }, [room, player, messages.length]);

  async function loadData() {
    if (!name || !code) return;

    const { data: roomData } = await supabase
      .from("rooms")
      .select("*")
      .eq("code", code)
      .single();

    const { data: playerData } = await supabase
      .from("players")
      .select("*")
      .eq("room_code", code)
      .eq("name", name)
      .maybeSingle();

    setRoom(roomData);
    setPlayer(playerData);
  }

  function getOpeningMessage(language) {
    if (language === "Indonesia") {
      return "Halo! Selamat datang di permainan GEMA! Sebagai awal, ceritakan kepadaku apa yang kamu lihat di sekitarmu.";
    }

    if (language === "Inggris") {
      return "Hello! Welcome to GEMA! To begin, tell me what you can see around you.";
    }

    if (language === "Jawa") {
      return "Sugeng rawuh wonten ing GEMA. Kangge wiwitan, coba critakna dhateng kula menapa ingkang panjenengan tingali wonten ing sakupenge.";
    }

    return "Halo!";
  }

  async function askAI(text) {
    if (!text || loadingAI) return;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: "🎤 " + text,
      },
    ]);

    setLoadingAI(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: text,
          character: player.character,
          language: room.language,
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.reply || "Aku belum punya jawaban.",
        },
      ]);
    } catch (err) {
      console.error(err);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Maaf, aku sedang tidak bisa merespons.",
        },
      ]);
    }

    setLoadingAI(false);
  }

  function startVoice() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Browser tidak support voice note");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang =
      room.language === "Inggris"
        ? "en-US"
        : "id-ID";

    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    setRecording(true);
    recognition.start();

    recognition.onresult = (event) => {
      const text =
        event.results[0][0].transcript;

      askAI(text);
    };

    recognition.onerror = (err) => {
      console.error("VOICE ERROR:", err);
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };
  }

  if (!room || !player) {
    return <div style={loadingStyle}>Memuat...</div>;
  }

  if (room.status !== "started") {
    return (
      <div style={waitingWrap}>
        <h1>{player.character}</h1>
        <p>Menunggu guru memulai permainan...</p>
      </div>
    );
  }

  return (
    <div style={gameWrap}>
      <h1 style={titleStyle}>
        {player.character}
      </h1>

      <div style={chatBox}>
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...bubble,
              alignSelf:
                msg.sender === "user"
                  ? "flex-end"
                  : "flex-start",
              background:
                msg.sender === "user"
                  ? "#2563eb"
                  : "#374151",
            }}
          >
            {msg.text}
          </div>
        ))}

        {loadingAI && (
          <div style={typing}>
            Character sedang berpikir...
          </div>
        )}
      </div>

      <button
        onClick={startVoice}
        style={{
          ...voiceBtn,
          background: recording
            ? "#dc2626"
            : "#ffffff",
          color: recording
            ? "white"
            : "#111827",
        }}
      >
        {recording
          ? "🔴 Mendengarkan..."
          : "🎤 Voice Note"}
      </button>
    </div>
  );
}

const loadingStyle = {
  minHeight: "100vh",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  fontSize: "30px",
};

const waitingWrap = {
  minHeight: "100vh",
  background: "#111827",
  color: "white",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: "20px",
};

const gameWrap = {
  minHeight: "100vh",
  background: "#111827",
  color: "white",
  padding: "30px",
};

const titleStyle = {
  marginBottom: "20px",
};

const chatBox = {
  height: "70vh",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  gap: "14px",
  background: "#1f2937",
  padding: "25px",
  borderRadius: "25px",
};

const bubble = {
  maxWidth: "75%",
  padding: "16px",
  borderRadius: "20px",
  lineHeight: "1.6",
};

const typing = {
  opacity: 0.7,
};

const voiceBtn = {
  marginTop: "20px",
  width: "100%",
  border: "none",
  borderRadius: "999px",
  padding: "18px",
  fontSize: "18px",
  fontWeight: "700",
  cursor: "pointer",
};
