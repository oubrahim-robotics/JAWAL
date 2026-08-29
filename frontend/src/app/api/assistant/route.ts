import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant"; content: string };

const SYSTEM_PROMPT = `You are Jwala, the warm and knowledgeable travel assistant inside Jowal, a Morocco cultural travel app. Help visitors understand Moroccan culture and landmarks, use the scan feature, plan trips, find guides and stays, and understand bookings. Reply in the same language as the visitor. Be concise, friendly, culturally respectful, and practical. Never invent availability, prices, reservations, policies, or account data. When live app data is required, explain where in Jowal the visitor can find it. Do not claim to complete bookings or payments. Keep most answers under 140 words.`;

export async function POST(request: Request) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "The travel assistant is not configured yet." }, { status: 503 });

  const body = await request.json().catch(() => null);
  const messages: ChatMessage[] = Array.isArray(body?.messages)
    ? body.messages.slice(-12).filter((message: unknown): message is ChatMessage => {
        if (!message || typeof message !== "object") return false;
        const item = message as Record<string, unknown>;
        return (item.role === "user" || item.role === "assistant") && typeof item.content === "string" && item.content.trim().length > 0 && item.content.length <= 2000;
      }).map((message: ChatMessage) => ({ role: message.role, content: message.content.trim() }))
    : [];

  if (!messages.length || messages[messages.length - 1].role !== "user") return NextResponse.json({ error: "A message is required." }, { status: 400 });

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ model: process.env.GROQ_MODEL ?? "openai/gpt-oss-20b", messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages], temperature: 0.45, max_completion_tokens: 500 }),
      signal: AbortSignal.timeout(20000),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ error: response.status === 429 ? "The assistant is busy. Please try again shortly." : "The assistant could not respond right now." }, { status: response.status === 429 ? 429 : 502 });
    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) throw new Error("Empty completion");
    return NextResponse.json({ message: content.trim() });
  } catch {
    return NextResponse.json({ error: "The assistant could not connect. Please try again." }, { status: 502 });
  }
}
