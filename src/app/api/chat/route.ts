import { NextResponse } from 'next/server';
import { processQuestion } from '@/services/geminiAgent';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { question } = body;

    console.log("QUESTION RECEIVED:", question);

    if (!question) {
      return NextResponse.json({ error: "La pregunta es requerida." }, { status: 400 });
    }

    const answer = await processQuestion(question);
    console.log("FINAL ANSWER:", answer);

    return NextResponse.json({ answer });
  } catch (error: any) {
    console.error("Error processing chat:", error);
    return NextResponse.json({ error: error.message || "Ocurrió un error al procesar tu pregunta." }, { status: 500 });
  }
}
