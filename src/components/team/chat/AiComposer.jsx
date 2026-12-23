import { useRef, useState } from "react";
import AgentMark from "@/components/team/AgentMark";
import { AiIcon } from "@/components/team/chat/ai-icons";
import { useDictation } from "@/components/team/chat/useDictation";

// The field under the conversation, the landing's "Ask your AI" box: a white card with the base shadow and 24px
// corners, the question on top, the agent's tag on the left of the bottom row, the mic and the round violet send on
// the right. One line that grows up to 160px, Enter sends, the send turns into Stop while the agent works.
export default function AiComposer({ agent, busy, away, onJump, onSend, onStop }) {
  const [text, setText] = useState("");
  const ta = useRef(null);
  const grow = () => { const t = ta.current; if (!t) return; t.style.height = "auto"; t.style.height = Math.min(t.scrollHeight, 160) + "px"; };
  const mic = useDictation((t) => { setText((v) => (v ? `${v} ${t}` : t)); requestAnimationFrame(grow); ta.current?.focus(); });
  const submit = () => {
    const v = text.trim();
    if (busy || !v) return;
    onSend(v); setText("");
    requestAnimationFrame(grow);
  };
  return (
    <div className="tt-ai__foot">
      <button type="button" className="tm-ai-down" data-on={away || undefined} tabIndex={away ? 0 : -1} aria-hidden={!away} aria-label="Go to the latest message" title="Latest message" onClick={onJump}><AiIcon name="chev" /></button>
      <div className="tt-ai__col">
        <form className="tm-ask" noValidate onClick={(e) => { if (!e.target.closest("button")) ta.current?.focus(); }}
          onSubmit={(e) => { e.preventDefault(); if (busy) onStop(); else submit(); }}>
          <textarea ref={ta} rows={1} value={text} maxLength={1500} enterKeyHint="send" aria-label={`Message ${agent.name}`}
            placeholder={`Ask ${agent.name} anything…`}
            onChange={(e) => { setText(e.target.value); grow(); }}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }} />
          <div className="tm-ask-row">
            <span className="tm-ask-tag"><span className="tm-ask-logo"><AgentMark k={agent.glyph} /></span>{agent.name}</span>
            <span className="tm-ask-end">
              {mic.ok && (
                <button type="button" className="tt-ai__ib" data-on={mic.on || undefined} aria-pressed={mic.on} aria-label="Dictate" title="Dictate" onClick={mic.toggle}>
                  <AiIcon name="mic" />
                </button>
              )}
              <button type="submit" className="tm-ask-send" aria-label={busy ? "Stop" : "Send"} disabled={!busy && !text.trim()}>
                <AiIcon name={busy ? "stop" : "up"} />
              </button>
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}