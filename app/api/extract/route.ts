
import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { z } from "zod";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const extractionSchema = z.object({
  title: z.string().min(3).max(100),
  description: z.string().min(10).max(1000),
  category: z.string(),
  priority: z.enum(["Low", "Medium", "High"]),
  summary: z.string(),
});

const textSchema = z.object({
  text: z.string().trim().min(10, "Please enter at least 10 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const validation = textSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const completion = await groq.chat.completions.create({
      model: "openai/gpt-oss-20b",
      messages: [
        {
          role: "system",
          content: `Extract structured request information from the user's text.
Return only valid JSON with these fields:
title, description, category, priority, summary.
Priority must be Low, Medium, or High.
Keep title under 100 characters and description under 1000 characters.
Do not invent facts. Use a reasonable category based on the text.`,
        },
        {
          role: "user",
          content: validation.data.text,
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("AI returned an empty response");
    }

    const parsed = JSON.parse(content);
    const result = extractionSchema.safeParse(parsed);

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: "AI returned invalid data" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error("AI extraction error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to extract request details" },
      { status: 500 }
    );
  }
}
