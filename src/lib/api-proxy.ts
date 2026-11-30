import "server-only";

import { serverEnv } from "@/lib/env.server";
import { getForwardedClientIp } from "@/lib/forwarded-client-ip";

const MAX_JSON_BODY_BYTES = 10 * 1024 * 1024;
const MAX_IMAGE_UPLOAD_BODY_BYTES = 12 * 1024 * 1024;
const MAX_DOCUMENT_UPLOAD_BODY_BYTES = 24 * 1024 * 1024;
const MAX_CONCURRENT_MULTIPART_UPLOADS = 5;
let activeMultipartUploads = 0;

function maxBodyBytes(path: string, method: string, contentType: string | null) {
  if (!contentType?.toLowerCase().startsWith("multipart/form-data")) return MAX_JSON_BODY_BYTES;
  if (["POST", "PATCH"].includes(method) && /^\/documentations(?:\/[^/]+)?$/.test(path)) {
    return MAX_DOCUMENT_UPLOAD_BODY_BYTES;
  }
  return MAX_IMAGE_UPLOAD_BODY_BYTES;
}

export async function proxyApiRequest(request: Request, path: string, token?: string) {
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const contentLength = request.headers.get("content-length");
  const method = request.method.toUpperCase();
  const bodyLimit = maxBodyBytes(path, method, contentType);
  const declaredLength = contentLength === null ? null : Number(contentLength);
  if (declaredLength !== null && (!Number.isSafeInteger(declaredLength) || declaredLength < 0)) {
    return Response.json({ message: "Invalid Content-Length." }, { status: 400 });
  }
  if (declaredLength !== null && declaredLength > bodyLimit) {
    return Response.json({ message: "Request body is too large." }, { status: 413 });
  }
  if (declaredLength !== null) headers.set("content-length", String(declaredLength));
  const clientIp = getForwardedClientIp(request);
  if (clientIp) headers.set("x-forwarded-for", clientIp);
  if (token) headers.set("authorization", `Bearer ${token}`);
  let bodyExceededLimit = false;
  let totalBytes = 0;
  const body = ["GET", "HEAD"].includes(method)
    ? undefined
    : request.body?.pipeThrough(
        new TransformStream<Uint8Array, Uint8Array>({
          transform(chunk, controller) {
            totalBytes += chunk.byteLength;
            if (totalBytes > bodyLimit) {
              bodyExceededLimit = true;
              controller.error(new Error("REQUEST_BODY_TOO_LARGE"));
              return;
            }
            controller.enqueue(chunk);
          },
        }),
      );
  const isMultipartUpload =
    Boolean(body) && contentType?.toLowerCase().startsWith("multipart/form-data") === true;
  if (isMultipartUpload && activeMultipartUploads >= MAX_CONCURRENT_MULTIPART_UPLOADS) {
    return Response.json(
      { message: "Upload capacity is busy. Please retry shortly." },
      { status: 429, headers: { "retry-after": "5" } },
    );
  }
  if (isMultipartUpload) activeMultipartUploads += 1;
  try {
    const search = new URL(request.url).search;
    const upstreamPath = search ? `${path}${search}` : path;
    const upstream = await fetch(`${serverEnv.API_URL}${upstreamPath}`, {
      method,
      headers,
      body,
      cache: "no-store",
      ...(body ? { duplex: "half" as const } : {}),
    });
    if (bodyExceededLimit) {
      await upstream.body?.cancel();
      return Response.json({ message: "Request body is too large." }, { status: 413 });
    }
    const responseHeaders = new Headers({ "cache-control": "no-store" });
    const upstreamType = upstream.headers.get("content-type");
    if (upstreamType) responseHeaders.set("content-type", upstreamType);
    const disposition = upstream.headers.get("content-disposition");
    if (disposition) responseHeaders.set("content-disposition", disposition);
    const nosniff = upstream.headers.get("x-content-type-options");
    if (nosniff) responseHeaders.set("x-content-type-options", nosniff);
    const hasNoBody = method === "HEAD" || [204, 205, 304].includes(upstream.status);
    const responseBody = hasNoBody ? null : await upstream.arrayBuffer();
    return new Response(responseBody, { status: upstream.status, headers: responseHeaders });
  } catch {
    if (bodyExceededLimit)
      return Response.json({ message: "Request body is too large." }, { status: 413 });
    return Response.json(
      { message: "The service is temporarily unavailable." },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  } finally {
    if (isMultipartUpload) activeMultipartUploads -= 1;
  }
}
