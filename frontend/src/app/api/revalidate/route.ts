import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const expectedSecret = process.env.REVALIDATE_SECRET;
  if (!expectedSecret) {
    return NextResponse.json(
      { error: "Revalidation is not configured." },
      { status: 503 }
    );
  }

  let body: { secret?: string; tags?: string[]; paths?: string[] };
  try {
    body = (await request.json()) as {
      secret?: string;
      tags?: string[];
      paths?: string[];
    };
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  if (body.secret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const tags = Array.isArray(body.tags) ? body.tags : [];
  const paths = Array.isArray(body.paths) ? body.paths : [];

  for (const tag of tags) {
    if (typeof tag === "string" && tag.trim()) {
      revalidateTag(tag.trim(), "max");
    }
  }
  for (const path of paths) {
    if (typeof path === "string" && path.startsWith("/")) {
      revalidatePath(path);
    }
  }

  return NextResponse.json({ revalidated: true, tags, paths });
}
