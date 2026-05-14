import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

function toPositiveInt(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const faqId = toPositiveInt(id);
  if (faqId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const faq = await prisma.faq.findUnique({ where: { id: faqId } });

  if (!faq) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }

  return NextResponse.json(faq);
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const faqId = toPositiveInt(id);
  if (faqId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await request.json();
  const { title, answer } = body;

  const data = {};
  if (title !== undefined) data.title = title;
  if (answer !== undefined) data.answer = answer;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const existing = await prisma.faq.findUnique({
    where: { id: faqId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }

  const faq = await prisma.faq.update({
    where: { id: faqId },
    data,
  });

    return NextResponse.json(faq);

}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const faqId = toPositiveInt(id);
  if (faqId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.faq.findUnique({
    where: { id: faqId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "FAQ not found" }, { status: 404 });
  }

  await prisma.faq.delete({ where: { id: faqId } });
  return NextResponse.json({ success: true });
}
