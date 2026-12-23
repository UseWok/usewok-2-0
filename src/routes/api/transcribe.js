import { createFileRoute } from "@tanstack/react-router";
import { currentUser, unauthorized } from "@/lib/account.server";

const MAX_BYTES = 20 * 1024 * 1024;
const TYPES = { "audio/webm": "webm", "audio/ogg": "ogg", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/wav": "wav", "audio/x-m4a": "m4a" };

// Voice input for the AI chat and the search palette: the recording is transcribed by Whisper,
// which recognises the spoken language by itself (any language, accents included).
export const Route = createFileRoute("/api/transcribe")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const user = await currentUser(context);
        if (!user) return unauthorized();
        const type = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        const ext = TYPES[type];
        if (!ext) return Response.json({ error: "Unsupported audio format." }, { status: 415 });
        const buf = await request.arrayBuffer();
        if (!buf.byteLength || buf.byteLength > MAX_BYTES) return Response.json({ error: "Recording is empty or too long." }, { status: 413 });
        const core = context.getBase44().asServiceRole.integrations.Core;
        const { file_uri } = await core.UploadPrivateFile({ file: new File([buf], `voice.${ext}`, { type }) });
        const text = await core.TranscribeAudio({ audio_url: file_uri });
        return Response.json({ text: String(text || "").trim() }, { headers: { "cache-control": "no-store" } });
      },
    },
  },
});