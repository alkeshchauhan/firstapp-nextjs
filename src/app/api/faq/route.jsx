import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  const faqs = await prisma.faq.findMany(
    {
        orderBy: { createdAt: "desc" },
    }
  );
  
  return NextResponse.json(faqs);
}

export async function POST(request) {
  const body = await request.json();
  const { title, answer } = body;
    if (!title || !answer) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    const faq = await prisma.faq.create({
    data: {
        title,
        answer,
    },
    });
    return NextResponse.json(faq, { status: 201 });

}