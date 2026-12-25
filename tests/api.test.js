import test from "node:test";
import assert from "node:assert/strict";
import { apiRequest } from "../src/lib/api.js";

test("returns parsed JSON for a successful request", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ success: true, data: { id: 1 } }), {
      status: 200,
    })
  );

  const result = await apiRequest("/api/test");

  assert.deepEqual(result, { success: true, data: { id: 1 } });
});

test("sends JSON headers and includes credentials", async (t) => {
  let requestOptions;

  t.mock.method(globalThis, "fetch", async (url, options) => {
    requestOptions = options;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });

  await apiRequest("/api/test", {
    method: "POST",
    body: JSON.stringify({ name: "Test" }),
  });

  assert.equal(requestOptions.headers.get("Accept"), "application/json");
  assert.equal(
    requestOptions.headers.get("Content-Type"),
    "application/json"
  );
  assert.equal(requestOptions.credentials, "include");
  assert.equal(requestOptions.cache, "no-store");
});

test("respects custom cache and headers", async (t) => {
  let requestOptions;

  t.mock.method(globalThis, "fetch", async (url, options) => {
    requestOptions = options;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });

  await apiRequest("/api/test", {
    cache: "force-cache",
    headers: { Authorization: "Bearer test-token" },
  });

  assert.equal(requestOptions.cache, "force-cache");
  assert.equal(
    requestOptions.headers.get("Authorization"),
    "Bearer test-token"
  );
});

test("does not override FormData content type", async (t) => {
  let requestOptions;
  const formData = new FormData();
  formData.append("name", "Test");

  t.mock.method(globalThis, "fetch", async (url, options) => {
    requestOptions = options;
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  });

  await apiRequest("/api/upload", {
    method: "POST",
    body: formData,
  });

  assert.equal(
    requestOptions.headers.has("Content-Type"),
    false
  );
});

test("throws a connection error when fetch fails", async (t) => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new TypeError("Network failure");
  });

  await assert.rejects(
    apiRequest("/api/test"),
    {
      message:
        "Unable to connect to the server. Please check your connection.",
    }
  );
});

test("preserves AbortError instead of replacing it", async (t) => {
  const abortError = new DOMException("Request aborted", "AbortError");

  t.mock.method(globalThis, "fetch", async () => {
    throw abortError;
  });

  await assert.rejects(apiRequest("/api/test"), (error) => {
    assert.equal(error, abortError);
    return true;
  });
});

test("throws an error for invalid JSON responses", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response("Invalid response", { status: 502 })
  );

  await assert.rejects(
    apiRequest("/api/test"),
    {
      message: "The server returned an invalid response (HTTP 502).",
    }
  );
});

test("throws the server message for unsuccessful responses", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    new Response(JSON.stringify({ success: false, message: "Access denied" }), {
      status: 403,
    })
  );

  await assert.rejects(apiRequest("/api/test"), {
    message: "Access denied",
  });
});