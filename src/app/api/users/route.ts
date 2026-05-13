import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export async function GET() {
  const users = await prisma.user.findMany({
    include: {
      posts: true,
    },
  });
  return NextResponse.json(users);
}

export async function POST(request) {
  const body = await request.json();
  const { email, name } = body;

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const user = await prisma.user.create({
    data: {
      email,
      name: name || null,
    },
  });

  return NextResponse.json(user, { status: 201 });
}
