import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req) {
  try {
    const { message, character, language } =
      await req.json();

    const prompt = `
Kamu adalah ${character}.

Rules:
- tetap jadi karakter itu
- immersive
- jawab singkat (1-3 kalimat)
- bantu pemain

Bahasa:
- Indonesia = bahasa indonesia
- Inggris = english
- Jawa = jawa krama alus

Pesan pemain:
${message}
`;

    const chat =
      await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
      });

    const reply =
      chat.choices[0]?.message?.content ||
      "Aku sedang berpikir...";

    return Response.json({
      reply,
    });
  } catch (err) {
    console.error("GROQ ERROR:", err);

    return Response.json({
      reply:
        "ERROR GROQ: " +
        (err.message || "unknown"),
    });
  }
}
