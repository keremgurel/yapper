import { describe, expect, it } from "vitest";
import { request } from "./test-fixtures";
import { parseTurnRequest } from "./wire";

describe("parseTurnRequest", () => {
  it("accepts a step 0 request", () => {
    expect(parseTurnRequest(request())).not.toBeNull();
  });

  it("needs the conversation on step 0 only", () => {
    expect(parseTurnRequest(request({ messages: undefined }))).toBeNull();
    expect(
      parseTurnRequest(request({ step: 1, messages: undefined })),
    ).not.toBeNull();
  });

  it("refuses a context past 512 KB", () => {
    const context = { padding: "x".repeat(530_000) };
    expect(parseTurnRequest(request({ context }))).toBeNull();
  });

  it("refuses long receipts and errors, and stills that are not JPEG", () => {
    const receipts = [
      { action: "a", status: "applied", message: "x".repeat(20_000) },
    ];
    expect(
      parseTurnRequest(
        request({ step: 1, results: [{ id: "a", ok: true, receipts }] }),
      ),
    ).toBeNull();
    expect(
      parseTurnRequest(
        request({
          step: 1,
          results: [{ id: "a", ok: false, error: "x".repeat(3_000) }],
        }),
      ),
    ).toBeNull();
    const frames = [{ at: 1, jpeg: "iVBORw0KGgo=" }];
    expect(
      parseTurnRequest(
        request({ step: 1, results: [{ id: "l", ok: true, frames }] }),
      ),
    ).toBeNull();
  });
});
