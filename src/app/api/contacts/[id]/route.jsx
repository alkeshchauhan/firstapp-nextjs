import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";

function toPositiveInt(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const contactId = toPositiveInt(id);
  if (contactId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const contact = await prisma.contact.findUnique({
    where: { id: contactId },
    include: { author: true },
  });

  if (!contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  return NextResponse.json(contact);
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const contactId = toPositiveInt(id);
  if (contactId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const body = await request.json();
  const { name, phone, email } = body ?? {};

  const data = {};
  if (name !== undefined) data.name = String(name).trim();
  if (phone !== undefined) data.phone = String(phone).trim();
  if (email !== undefined)
    data.email = email === null || email === "" ? null : String(email).trim();

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const existing = await prisma.contact.findUnique({
    where: { id: contactId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  const contact = await prisma.contact.update({
    where: { id: contactId },
    data,
    include: { author: true },
  });

  return NextResponse.json(contact);
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const contactId = toPositiveInt(id);
  if (contactId === null) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = await prisma.contact.findUnique({
    where: { id: contactId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  await prisma.contact.delete({ where: { id: contactId } });
  return NextResponse.json({ success: true });
}
