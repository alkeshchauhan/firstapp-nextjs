import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  const posts = await prisma.post.findMany({
    include: { author: true },
    orderBy: { id: "desc" },
  });
  return NextResponse.json(posts);
}

export async function POST(request) {
  const body = await request.json();
  const { title, content, published = false, authorId } = body;

  if (!title || !authorId) {
    return NextResponse.json(
      { error: "Title and authorId are required." },
      { status: 400 }
    );
  }

  const post = await prisma.post.create({
    data: {
      title,
      content: content || null,
      published: Boolean(published),
      author: {
        connect: { id: Number(authorId) },
      },
    },
    include: {
      author: true,
    },
  });

  return NextResponse.json(post, { status: 201 });
}
