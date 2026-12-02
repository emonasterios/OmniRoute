import { NextResponse } from "next/server";
import { errorResponse } from "@omniroute/open-sse/utils/error.ts";
import { HTTP_STATUS } from "@omniroute/open-sse/utils/http.ts";

const SUPPORTED_OPERATIONS = new Set(["boolean", "classify", "rank", "score", "summarize", "extract", "infer", "route", "explain"]);

function getToken(headers: Headers) {
  const auth = headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return null;
}

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return errorResponse(HTTP_STATUS.BAD_REQUEST, "Invalid JSON body");
  }

  const operation = typeof body?.operation === "string" ? body.operation : null;
  if (!operation || !SUPPORTED_OPERATIONS.has(operation)) {
    return errorResponse(HTTP_STATUS.BAD_REQUEST, "Unsupported Bivia operation");
  }

  const token = getToken(request.headers);
  if (!token) {
    return errorResponse(HTTP_STATUS.UNAUTHORIZED, "Authentication required");
  }

  const upstream = await fetch(`https://api.articul8.ai/bivia/${operation}`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${token}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const contentType = upstream.headers.get("content-type") || "application/json";
  const text = await upstream.text();
  if (!upstream.ok) {
    return new NextResponse(text || upstream.statusText, { status: upstream.status, headers: { "content-type": contentType } });
  }

  return new NextResponse(text, { status: upstream.status, headers: { "content-type": contentType } });
}
