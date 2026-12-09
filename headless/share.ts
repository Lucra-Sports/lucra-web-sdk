import { LucraClientMessageType, MessageTypeToLucraClient } from "../types/types.js";
import type { Session } from "./session.js";
import type { LucraShareUrlHandler } from "./types.js";

export type Share = {
  setShareUrlHandler(handler: LucraShareUrlHandler): () => void;
  destroy(): void;
};

// Answers Lucra's matchupInviteUrl asks with the host's link, or Lucra's own.
export function createShare({ session, lucraOrigin }: { session: Session; lucraOrigin: string }): Share {
  // One object per setShareUrlHandler call, so a remover removes only its own.
  let current: { handler: LucraShareUrlHandler } | null = null;
  let asks = 0;

  const unsubscribe = session.on(LucraClientMessageType.matchupInviteUrl, (data) => {
    const matchupId = (data as { matchupId?: unknown } | null)?.matchupId;
    if (typeof matchupId !== "string" || matchupId === "") return;
    const ask = ++asks;
    // The link Lucra shows when no host link comes back. Lucra owns this route.
    const lucraLink = `${lucraOrigin}/app/matchups/${encodeURIComponent(matchupId)}`;
    void (async () => {
      let url: unknown;
      try {
        url = await current?.handler(matchupId);
      } catch (error) {
        console.error("Lucra share URL handler threw an error", error);
      }
      // Lucra matches replies to no ask, so a late reply could show the wrong matchup's link.
      // After destroy, session.post sends nothing.
      if (ask !== asks) return;
      session.post(MessageTypeToLucraClient.matchupInviteUrlResponse, {
        url: typeof url === "string" && url.trim() !== "" ? url : lucraLink,
      });
    })();
  });

  return {
    setShareUrlHandler(handler) {
      // Like watch(), keep nothing once the client is destroyed.
      if (session.status() === "destroyed") return () => {};
      const entry = { handler };
      current = entry;
      return () => {
        if (current === entry) current = null;
      };
    },
    destroy() {
      current = null;
      unsubscribe();
    },
  };
}
