import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

function toPositiveInt(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function toRating(value: unknown) {
  const rating = toPositiveInt(value);
  if (rating === null) return null;
  if (rating < 1 || rating > 5) return null;
  return rating;
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reviewId = toPositiveInt(id);
  if (reviewId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    include: { post: true, author: true },
  });
  if (!review) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }
  return NextResponse.json(review);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reviewId = toPositiveInt(id);
  if (reviewId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await request.json();
  const { message, rating } = body ?? {};

  const data: { message?: string; rating?: number } = {};

  if (message !== undefined) {
    if (typeof message !== "string" || message.trim() === "") {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }
    data.message = message;
  }

  if (rating !== undefined) {
    const parsedRating = toRating(rating);
    if (parsedRating === null) {
      return NextResponse.json({ error: "Invalid rating" }, { status: 400 });
    }
    data.rating = parsedRating;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const existing = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  const review = await prisma.review.update({
    where: { id: reviewId },
    data,
    include: { post: true, author: true },
  });

  return NextResponse.json(review);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const reviewId = toPositiveInt(id);
  if (reviewId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Review not found" }, { status: 404 });
  }

  await prisma.review.delete({ where: { id: reviewId } });
  return NextResponse.json({ success: true });
}
