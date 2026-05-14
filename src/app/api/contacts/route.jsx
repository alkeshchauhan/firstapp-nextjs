import { prisma } from "../../../../lib/prisma";

function toPositiveInt(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function POST(req) {
  try {
    const body = await req.json();

    const authorId = toPositiveInt(body?.authorId ?? body?.userId);
    if (authorId === null) {
      return Response.json(
        { success: false, error: "authorId (or userId) is required." },
        { status: 400 }
      );
    }

    const inputContacts = Array.isArray(body?.contacts) ? body.contacts : [];
    if (inputContacts.length === 0) {
      return Response.json(
        { success: false, error: "contacts array is required." },
        { status: 400 }
      );
    }

    const contacts = inputContacts
      .map((item) => ({
        name: String(item?.name ?? "").trim(),
        phone: String(item?.phone ?? "").trim(),
        email:
          item?.email === undefined || item?.email === null || item?.email === ""
            ? null
            : String(item.email).trim(),
      }))
      .filter((c) => c.name !== "" || c.phone !== "" || c.email !== null)
      .map((c) => ({
        name: c.name !== "" ? c.name : c.phone !== "" ? c.phone : "Unknown",
        phone: c.phone,
        email: c.email,
        authorId,
      }));

    if (contacts.length === 0) {
      return Response.json(
        { success: false, error: "No valid contacts to save." },
        { status: 400 }
      );
    }

    const result = await prisma.contact.createMany({
      data: contacts,
    });

    return Response.json({
      success: true,
      message: "Contacts Saved",
      count: result.count,
    });
  } catch (error) {
    return Response.json({
      success: false,
      error: error.message,
    }, { status: 500 });
  }
}

export async function GET(request) {
  const url = new URL(request.url);
  const authorId = toPositiveInt(url.searchParams.get("authorId"));

  const contacts = await prisma.contact.findMany({
    where: authorId ? { authorId } : undefined,
    include: { author: true },
    orderBy: {
      id: "desc",
    },
  });

  return Response.json(contacts);
}
