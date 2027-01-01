import { eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { photos } from "@/lib/db/schema";
import { readId } from "@/lib/form";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await getSession())) return new Response(null, { status: 401 });
  const id = readId((await params).id);
  if (!id) return new Response(null, { status: 404 });
  const db = await getDb();
  const [photo] = await db
    .select({ data: photos.data })
    .from(photos)
    .where(eq(photos.id, id));
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.data), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
