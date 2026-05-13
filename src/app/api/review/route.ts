import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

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

export async function GET() {
  const reviews = await prisma.review.findMany({
    include: { post: true, author: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(reviews);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { message, rating, userId, authorId, postId } = body ?? {};

  const resolvedAuthorId = authorId ?? userId;

  if (!message || resolvedAuthorId === undefined || postId === undefined) {
    return NextResponse.json(
      { error: "message, userId, and postId are required." },
      { status: 400 }
    );
  }

  const parsedAuthorId = toPositiveInt(resolvedAuthorId);
  const parsedPostId = toPositiveInt(postId);
  const parsedRating = toRating(rating ?? 5);

  if (parsedAuthorId === null || parsedPostId === null) {
    return NextResponse.json(
      { error: "Invalid userId or postId" },
      { status: 400 }
    );
  }

  if (parsedRating === null) {
    return NextResponse.json({ error: "Invalid rating" }, { status: 400 });
  }

  const review = await prisma.review.create({
    data: {
      message,
      rating: parsedRating,
      author: { connect: { id: parsedAuthorId } },
      post: { connect: { id: parsedPostId } },
    },
    include: { post: true, author: true },
  });

  return NextResponse.json(review, { status: 201 });
}
