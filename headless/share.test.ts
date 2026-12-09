import { describe, it, expect, mock, spyOn } from "bun:test";
import { createClient } from "./client.ts";
import { createFakeFrame, type FakeFrame } from "./testing.ts";

const config = { apiKey: "key-1", tenantId: "test-tenant", env: "sandbox" as const };
const LUCRA_LINK = "https://test-tenant.sandbox.lucrasports.com/app/matchups/m1";

function setup() {
  const frame = createFakeFrame();
  const client = createClient(config, { frame, parentOrigin: "https://host.example" });
  return { frame, client };
}

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const replies = (frame: FakeFrame) =>
  frame.posted.filter((message) => message.type === "matchupInviteUrlResponse");
const ask = (frame: FakeFrame, matchupId = "m1") =>
  frame.deliver("matchupInviteUrl", { matchupId });

describe("lucra.matchups.setShareUrlHandler", () => {
  it("answers with Lucra's own link when no handler is set", async () => {
    const { frame } = setup();
    frame.deliver("matchupInviteUrl", { matchupId: "m 1/2" });
    await tick();
    expect(replies(frame)).toStrictEqual([
      {
        type: "matchupInviteUrlResponse",
        body: { url: "https://test-tenant.sandbox.lucrasports.com/app/matchups/m%201%2F2" },
      },
    ]);
  });

  it("answers with the handler's link, sync or async, unchanged", async () => {
    const { frame, client } = setup();
    client.matchups.setShareUrlHandler((matchupId) => ` https://host.example/m/${matchupId} `);
    ask(frame);
    await tick();
    client.matchups.setShareUrlHandler(async (matchupId) => `https://host.example/a/${matchupId}`);
    ask(frame, "m2");
    await tick();
    expect(replies(frame).map((message) => message.body)).toEqual([
      { url: " https://host.example/m/m1 " },
      { url: "https://host.example/a/m2" },
    ]);
  });

  it("answers with Lucra's link when the handler gives no link", async () => {
    const { frame, client } = setup();
    for (const result of [undefined, "", "   ", 42 as unknown as string]) {
      client.matchups.setShareUrlHandler(() => result);
      ask(frame);
      await tick();
    }
    expect(replies(frame).map((message) => message.body)).toEqual(
      Array(4).fill({ url: LUCRA_LINK })
    );
  });

  it("logs a handler that throws or rejects, and answers with Lucra's link", async () => {
    const error = spyOn(console, "error").mockImplementation(() => {});
    const { frame, client } = setup();
    const thrown = new Error("sync");
    const rejected = new Error("async");
    client.matchups.setShareUrlHandler(() => {
      throw thrown;
    });
    ask(frame);
    await tick();
    client.matchups.setShareUrlHandler(() => Promise.reject(rejected));
    ask(frame);
    await tick();
    expect(replies(frame).map((message) => message.body)).toEqual([
      { url: LUCRA_LINK },
      { url: LUCRA_LINK },
    ]);
    expect(error.mock.calls).toEqual([
      ["Lucra share URL handler threw an error", thrown],
      ["Lucra share URL handler threw an error", rejected],
    ]);
    error.mockRestore();
  });

  it("removes only the registration the remover came from", async () => {
    const { frame, client } = setup();
    const handler = () => "https://host.example/m1";
    const removeFirst = client.matchups.setShareUrlHandler(handler);
    const removeSecond = client.matchups.setShareUrlHandler(handler);
    removeFirst();
    ask(frame);
    await tick();
    removeSecond();
    ask(frame);
    await tick();
    expect(replies(frame).map((message) => message.body)).toEqual([
      { url: "https://host.example/m1" },
      { url: LUCRA_LINK },
    ]);
  });

  it("answers only the newest ask", async () => {
    const { frame, client } = setup();
    const links = new Map<string, PromiseWithResolvers<string>>();
    client.matchups.setShareUrlHandler((matchupId) => {
      const link = Promise.withResolvers<string>();
      links.set(matchupId, link);
      return link.promise;
    });
    ask(frame, "m1");
    ask(frame, "m2");
    links.get("m1")!.resolve("https://host.example/m1");
    await tick();
    expect(replies(frame)).toEqual([]);
    links.get("m2")!.resolve("https://host.example/m2");
    await tick();
    expect(replies(frame).map((message) => message.body)).toEqual([
      { url: "https://host.example/m2" },
    ]);
  });

  it("posts nothing after destroy, and does not call the handler for a later ask", async () => {
    const { frame, client } = setup();
    const link = Promise.withResolvers<string>();
    const handler = mock(() => link.promise);
    client.matchups.setShareUrlHandler(handler);
    ask(frame);
    client.destroy();
    link.resolve("https://host.example/m1");
    await tick();
    ask(frame);
    await tick();
    expect(handler).toHaveBeenCalledTimes(1);
    expect(replies(frame)).toEqual([]);
  });

  it("keeps no handler set after destroy, and its remover does nothing", async () => {
    const { frame, client } = setup();
    client.destroy();
    const handler = mock(() => "https://host.example/m1");
    const remove = client.matchups.setShareUrlHandler(handler);
    expect(remove).toBeInstanceOf(Function);
    remove();
    ask(frame);
    await tick();
    expect(handler).not.toHaveBeenCalled();
    expect(replies(frame)).toEqual([]);
  });

  it("ignores an ask with no matchupId", async () => {
    const { frame, client } = setup();
    const handler = mock(() => "https://host.example/m");
    client.matchups.setShareUrlHandler(handler);
    for (const data of [undefined, null, {}, { matchupId: "" }, { matchupId: 7 }]) {
      frame.deliver("matchupInviteUrl", data);
    }
    await tick();
    expect(handler).not.toHaveBeenCalled();
    expect(replies(frame)).toEqual([]);
  });

  it("keeps the handler when Lucra restarts", async () => {
    const { frame, client } = setup();
    client.matchups.setShareUrlHandler(() => "https://host.example/m1");
    frame.deliver("initialized", { success: true });
    frame.answer("isLoggedInRequest", "isLoggedInResponse", { isLoggedIn: false });
    await tick();
    void client.present.login();
    await tick();
    // Showing login loads Lucra again.
    expect(frame.urls.length).toBe(2);
    frame.deliver("initialized", { success: true });
    ask(frame);
    await tick();
    expect(replies(frame).map((message) => message.body)).toEqual([
      { url: "https://host.example/m1" },
    ]);
    client.destroy();
  });
});
