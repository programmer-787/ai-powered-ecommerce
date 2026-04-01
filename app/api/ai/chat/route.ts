import { NextRequest, NextResponse } from "next/server";
import { generateChatResponse } from "@/lib/ai/chatbot";
import { products } from "@/data/products";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, conversationHistory } = body;

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // Generate response using local AI logic
    const response = generateChatResponse(message, products);

    // In production, you could integrate with OpenAI here:
    // const openAIResponse = await fetch('https://api.openai.com/v1/chat/completions', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     model: 'gpt-4o-mini',
    //     messages: [
    //       { role: 'system', content: 'You are a helpful shopping assistant for Lumina, a premium e-commerce store. Help users find products and answer questions.' },
    //       ...conversationHistory,
    //       { role: 'user', content: message }
    //     ],
    //     max_tokens: 500,
    //   }),
    // });

    return NextResponse.json({
      response: response.response,
      suggestedProducts: response.suggestedProducts,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to process message" },
      { status: 500 }
    );
  }
}
