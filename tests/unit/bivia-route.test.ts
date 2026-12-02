import test from "node:test";
import assert from "node:assert/strict";
import { POST } from "@/app/api/v1/bivia/route";

const makeRequest = (body: any, headers: Record<string, string> = {}) =>
  new Request("https://example.test/api/v1/bivia", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const TOKEN = "ory_at_token-placeholder";

test("bivia sends bearer for ory_at token", async () => {
  const seen: any[] = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async (input: any, init?: any) => {
    seen.push({ input, init });
    return new Response(JSON.stringify({ status: "answered" }), { status: 200, headers: { "content-type": "application/json" } });
  }) as any;

  const res = await POST(makeRequest({ operation: "boolean" }, { authorization: `Bearer ${TOKEN}` }));
  globalThis.fetch = originalFetch;
  assert.equal(res.status, 200);
  assert.equal(seen[0].init.headers.authorization, `Bearer ${TOKEN}`);
});

test("bivia rejects unknown operation", async () => {
  const res = await POST(makeRequest({ operation: "unknown" }, { authorization: "Bearer x" }));
  assert.equal(res.status, 400);
});

test("bivia rejects missing credentials", async () => {
  const res = await POST(makeRequest({ operation: "boolean" }));
  assert.equal(res.status, 401);
});

test("bivia preserves upstream 401", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify({ error: "nope" }), { status: 401, headers: { "content-type": "application/json" } })) as any;
  const res = await POST(makeRequest({ operation: "boolean" }, { authorization: "Bearer x" }));
  globalThis.fetch = originalFetch;
  assert.equal(res.status, 401);
});

test("bivia preserves 200 response", async () => {
  const payload = { status: "answered", model: "dec-1" };
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify(payload), { status: 200, headers: { "content-type": "application/json" } })) as any;
  const res = await POST(makeRequest({ operation: "boolean" }, { authorization: "Bearer x" }));
  globalThis.fetch = originalFetch;
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), payload);
});
