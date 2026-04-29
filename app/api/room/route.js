let rooms = {};

export async function POST(req) {
  const { language } = await req.json();

  const code = Math.random().toString(36).substring(2, 7).toUpperCase();

  rooms[code] = {
    language,
    players: [],
  };

  return Response.json({ code });
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!rooms[code]) {
    return Response.json({ error: "Room not found" });
  }

  return Response.json(rooms[code]);
}
