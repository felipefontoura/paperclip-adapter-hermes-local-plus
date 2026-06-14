/**
 * Server-side adapter module exports — mirrors hermes-paperclip-adapter@0.3.0
 * so Paperclip resolves the same function names.
 */

import type { AdapterSessionCodec } from "@paperclipai/adapter-utils";

export { execute } from "./execute.js";
export { testEnvironment } from "./test.js";
export {
  listHermesSkills as listSkills,
  syncHermesSkills as syncSkills,
  resolveHermesDesiredSkillNames as resolveDesiredSkillNames,
} from "./skills.js";

function readNonEmptyString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : null;
}

// Session codec for `--resume <sessionId>` continuity across heartbeats.
// Also carries the resolved model/provider so the Run badge survives a resume
// chain: Hermes leaves `sessions.model` empty on resumed sessions, so without
// this the badge degrades to "custom/unknown" on every wake after the first.
export const sessionCodec: AdapterSessionCodec = {
  deserialize(raw: unknown) {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return null;
    const record = raw as Record<string, unknown>;
    const sessionId =
      readNonEmptyString(record.sessionId) ?? readNonEmptyString(record.session_id);
    if (!sessionId) return null;
    const params: Record<string, unknown> = { sessionId };
    const model = readNonEmptyString(record.model);
    const provider = readNonEmptyString(record.provider);
    if (model) params.model = model;
    if (provider) params.provider = provider;
    return params;
  },
  serialize(params: Record<string, unknown> | null) {
    if (!params) return null;
    const sessionId =
      readNonEmptyString(params.sessionId) ?? readNonEmptyString(params.session_id);
    if (!sessionId) return null;
    const out: Record<string, unknown> = { sessionId };
    const model = readNonEmptyString(params.model);
    const provider = readNonEmptyString(params.provider);
    if (model) out.model = model;
    if (provider) out.provider = provider;
    return out;
  },
  getDisplayId(params: Record<string, unknown> | null) {
    if (!params) return null;
    return readNonEmptyString(params.sessionId) ?? readNonEmptyString(params.session_id);
  },
};
