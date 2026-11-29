import type { FieldError, SubmissionError } from "../../../lib/model";
import { isResource, readResource, readSeed, saveSubmission } from "../../../lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxBodyBytes = 16_384;
const noStore = { "Cache-Control": "no-store" };
type Context = { params: Promise<{ resource: string }> };
type Fields = Record<string, FieldError>;

function failure(status: number, error: string, fields?: Fields, allow?: string) {
  const payload: SubmissionError = { ok: false, error, ...(fields && { fields }) };
  return Response.json(payload, {
    status,
    headers: { ...noStore, ...(allow && { Allow: allow }) },
  });
}

async function bodyAsJson(request: Request): Promise<Record<string, unknown> | Response> {
  if (request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return failure(415, "invalid_request");
  }
  if (Number(request.headers.get("Content-Length")) > maxBodyBytes) {
    return failure(413, "payload_too_large");
  }
  const reader = request.body?.getReader();
  if (!reader) return failure(400, "invalid_request");

  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return failure(413, "payload_too_large");
      }
      text += decoder.decode(value, { stream: true });
    }
    const body: unknown = JSON.parse(text + decoder.decode());
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return failure(400, "invalid_request");
    }
    return body as Record<string, unknown>;
  } catch {
    return failure(400, "invalid_request");
  } finally {
    reader.releaseLock();
  }
}

function readText(body: Record<string, unknown>, errors: Fields, key: string, max: number, optional = false) {
  const raw = body[key];
  if (raw == null || (typeof raw === "string" && !raw.trim())) {
    if (!optional) errors[key] = "required";
    return "";
  }
  if (typeof raw !== "string") {
    errors[key] = "invalid";
    return "";
  }
  const value = raw.trim();
  if (value.length > max) errors[key] = "too_long";
  return value;
}

function normalizePhone(phone: string) {
  return phone.normalize("NFKC")
    .replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/[\s().-]/g, "");
}

export async function GET(_request: Request, { params }: Context) {
  const { resource } = await params;
  if (!isResource(resource)) {
    if (resource === "contact" || resource === "trial") return failure(405, "method_not_allowed", undefined, "POST");
    return failure(404, "not_found");
  }

  try {
    return Response.json(await readResource(resource), { headers: noStore });
  } catch {
    return failure(503, "unavailable");
  }
}

export async function POST(request: Request, { params }: Context) {
  const { resource } = await params;
  if (resource !== "contact" && resource !== "trial") {
    if (isResource(resource)) return failure(405, "method_not_allowed", undefined, "GET, HEAD");
    return failure(404, "not_found");
  }

  const body = await bodyAsJson(request);
  if (body instanceof Response) return body;
  const fields: Fields = {};
  const name = readText(body, fields, "name", 100);
  const rawPhone = readText(body, fields, "phone", 40, resource === "contact");
  const phone = normalizePhone(rawPhone);
  if (!fields.phone && (rawPhone || resource === "trial") && !/^\+?[0-9]{8,15}$/.test(phone)) {
    fields.phone = "invalid";
  }

  try {
    if (resource === "contact") {
      const email = readText(body, fields, "email", 254);
      const message = readText(body, fields, "message", 2000);
      if (!fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = "invalid";
      if (Object.keys(fields).length) return failure(422, "validation", fields);
      await saveSubmission("messages.json", { name, email, ...(phone && { phone }), message });
    } else {
      const branch = readText(body, fields, "branch", 80);
      const preferredClass = readText(body, fields, "preferredClass", 80);
      if (Object.keys(fields).length) return failure(422, "validation", fields);
      const { branches, classes } = await readSeed();
      const selectedClass = classes.find(item => item.id === preferredClass);
      if (!branches.some(item => item.id === branch)) fields.branch = "invalid";
      if (!selectedClass) fields.preferredClass = "invalid";
      else if (!fields.branch && selectedClass.branchId !== branch) fields.preferredClass = "mismatch";
      if (Object.keys(fields).length) return failure(422, "validation", fields);
      await saveSubmission("trials.json", { name, phone, branch, preferredClass });
    }
    return Response.json({ ok: true }, { status: 201, headers: noStore });
  } catch {
    return failure(503, "unavailable");
  }
}
