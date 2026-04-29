"use client";

import { useRouter } from "next/navigation";
import "./style.css";

export default function Home() {
  const router = useRouter();

  const goCreate = () => {
    localStorage.setItem("role", "guru");
    router.push("/create-room");
  };

  return (
    <div className="container">

      <h1>Dashboard Guru</h1>

      <button onClick={goCreate}>
        BUAT ROOM
      </button>

    </div>
  );
}
