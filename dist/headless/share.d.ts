import type { Session } from "./session.js";
import type { LucraShareUrlHandler } from "./types.js";
export type Share = {
    setShareUrlHandler(handler: LucraShareUrlHandler): () => void;
    destroy(): void;
};
export declare function createShare({ session, lucraOrigin }: {
    session: Session;
    lucraOrigin: string;
}): Share;
