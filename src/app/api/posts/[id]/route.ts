import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

function toIntId(value) {
  const id = Number(value);
  return Number.isFinite(id) ? id : null;
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const postId = toIntId(id);
  if (postId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const post = await prisma.post.findUnique({
    where: { id: postId },
    include: { author: true },
  });
  if (!post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }
  return NextResponse.json(post);
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const postId = toIntId(id);
  if (postId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }
  const body = await request.json();
  const { title, content, published } = body;

  const data: { title?: string; content?: string | null; published?: boolean } =
    {};
  if (title !== undefined) data.title = title;
  if (content !== undefined) data.content = content;
  if (published !== undefined) data.published = Boolean(published);

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  const post = await prisma.post.update({
    where: { id: postId },
    data,
    include: { author: true },
  });

  return NextResponse.json(post);
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const postId = toIntId(id);
  if (postId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.post.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  await prisma.post.delete({ where: { id: postId } });
  return NextResponse.json({ success: true });
}
