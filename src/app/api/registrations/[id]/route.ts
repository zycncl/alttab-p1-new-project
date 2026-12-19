// DELETE /api/registrations/[id]: katılımcı kaydını iptal eder (kalıcı siler).
import { toResponse } from "@/lib/http";
import { cancelRegistration } from "@/lib/services";

interface Context {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  return toResponse(cancelRegistration(Number(id)));
}
