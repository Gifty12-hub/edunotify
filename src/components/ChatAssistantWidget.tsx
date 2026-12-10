import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, MessageCircle, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { useAuth } from "../context/useAuth";
import { sendChatMessage, type ChatMessage } from "../lib/api";

export default function ChatAssistantWidget() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const isParent = user?.role === "parent";
  const welcomeMessage: ChatMessage = {
    role: "assistant",
    content: isParent
      ? "Hello! I can guide you to your child's results or school messages. Which would you like help with?"
      : "Hello! I can help with EduNotify, school updates, and results. What would you like to know?",
  };
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const visibleMessages = [welcomeMessage, ...messages];
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, welcomeMessage.content]);

  const suggestions = isParent
    ? ["Help me understand my child's results", "Help me find a school message"]
    : isAuthenticated
      ? ["How do I notify a class?", "How can I share student results?"]
      : ["What is EduNotify?", "How do parents receive updates?"];

  const submitMessage = async (content: string) => {
    const text = content.trim();
    if (!text || loading) return;

    const userMessage: ChatMessage = { role: "user", content: text };
    const previous = messages;
    setMessages([...previous, userMessage]);
    setDraft("");
    setError("");
    setLoading(true);

    try {
      const requestText = isParent
        ? `You are guiding a parent through EduNotify. Help them find or understand their child's results and school messages. Ask one brief, relevant follow-up question when you need more context; otherwise answer clearly and suggest the next step. Do not claim to access their account or private records, and never ask for passwords or sensitive student information.\n\nParent's message: ${text}`
        : text;
      const response = await sendChatMessage(requestText, previous.slice(-10), !isAuthenticated);
      setMessages((current) => [...current, { role: "assistant", content: response.reply }]);
    } catch (requestError) {
      setMessages(previous);
      setDraft(text);
      setError(requestError instanceof Error ? requestError.message : "The assistant could not reply. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitMessage(draft);
  };

  const resetConversation = () => {
    setMessages([]);
    setError("");
    setDraft("");
  };

  return (
    <div className="fixed bottom-3 right-3 z-60 flex flex-col items-end gap-3 sm:bottom-5 sm:right-5">
      {open && (
        <section
          aria-label="EduNotify assistant"
          className="flex max-h-[min(36rem,calc(100dvh-7rem))] w-[min(23rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_70px_rgba(30,45,47,0.22)]"
        >
          <header className="flex items-center justify-between gap-3 bg-[#1f4663] px-4 py-3.5 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gold text-[#183b57]">
                <Bot size={21} />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold">EduNotify assistant</h2>
                <p className="mt-0.5 text-xs text-white/70">Here to help</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={resetConversation}
                disabled={loading}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Start a new conversation"
                title="New conversation"
              >
                <RotateCcw size={17} />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white"
                aria-label="Close assistant"
              >
                <X size={19} />
              </button>
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto bg-[#fbfaf7] px-4 py-4" aria-live="polite">
            {visibleMessages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[88%] whitespace-pre-wrap wrap-break-word rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                    message.role === "user"
                      ? "rounded-br-md bg-[#1f4663] text-white"
                      : "rounded-bl-md border border-line bg-white text-ink"
                  }`}
                >
                  {message.content}
                </p>
              </div>
            ))}

            {visibleMessages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-2 pl-1">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => void submitMessage(suggestion)}
                    className="rounded-full border border-indigo/20 bg-white px-3 py-2 text-left text-xs font-medium text-indigo transition-colors hover:border-indigo/40 hover:bg-indigo/5"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <p className="rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2.5 text-sm text-ink/60">
                  <span className="sr-only">Assistant is responding</span>
                  <span aria-hidden="true" className="animate-pulse">Thinking…</span>
                </p>
              </div>
            )}

            {error && (
              <p role="alert" className="rounded-lg border border-clay/30 bg-clay/10 px-3 py-2 text-xs leading-5 text-ink">
                {error} The assistant needs a server connection to respond.
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-line bg-white p-3">
            <div className="flex items-end gap-2 rounded-xl border border-line bg-[#fbfaf7] p-2 focus-within:border-indigo/50">
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void submitMessage(draft);
                  }
                }}
                placeholder="Ask a question…"
                aria-label="Message the EduNotify assistant"
                rows={1}
                className="max-h-24 min-h-9 flex-1 resize-y bg-transparent px-1.5 py-2 text-sm text-ink outline-none placeholder:text-ink/45"
              />
              <button
                type="submit"
                disabled={!draft.trim() || loading}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1f4663] text-white hover:bg-indigo disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </div>
            <p className="mt-2 text-center text-[11px] text-ink/50">Don't share passwords or sensitive student information.</p>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close assistant" : "Open EduNotify assistant"}
        aria-expanded={open}
        className="flex h-14 items-center gap-2.5 rounded-full bg-[#1f4663] px-5 text-sm font-semibold text-white shadow-[0_8px_25px_rgba(31,70,99,0.3)] transition-transform hover:-translate-y-0.5 hover:bg-indigo max-[480px]:h-12 max-[480px]:w-12 max-[480px]:justify-center max-[480px]:px-0"
      >
        {open ? <X size={20} /> : <MessageCircle size={20} />}
        <span className="max-[480px]:sr-only">{open ? "Close" : "Ask EduNotify"}</span>
        {!open && <Sparkles size={15} className="text-gold max-[480px]:hidden" />}
      </button>
    </div>
  );
}