import { useEffect, useRef, useState } from "react";

const capabilities = [
  {
    icon: "⌁",
    name: "Planner",
    desc: "Breaks requests into executable steps",
  },
  {
    icon: "◇",
    name: "Tool Executor",
    desc: "Connects the agent to live tools",
  },
  {
    icon: "◎",
    name: "Reflection",
    desc: "Checks whether the task is complete",
  },
  {
    icon: "↻",
    name: "Replanner",
    desc: "Adapts when the first plan falls short",
  },
];

const tools = [
  { icon: "☁", name: "Weather", desc: "Live conditions" },
  { icon: "⇄", name: "Currency", desc: "Exchange rates" },
  { icon: "₿", name: "Crypto", desc: "Market prices" },
  { icon: "⌘", name: "DSA", desc: "Algorithms & concepts" },
  { icon: "✦", name: "Recipes", desc: "Meal generation" },
  { icon: "✉", name: "Campaigns", desc: "Email generation" },
];

const prompts = [
  "What's the weather in Mumbai?",
  "Convert 1000 INR to EUR",
  "What's Bitcoin's current price?",
  "Explain binary search",
  "Give me a high-protein dinner",
  "Create a Diwali email campaign",
];

function StatusDot() {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
    </span>
  );
}

function AgentIcon({ small = false }) {
  return (
    <div
      className={`flex items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 ${
        small ? "h-9 w-9 text-base" : "h-11 w-11 text-lg"
      }`}
    >
      <span className="text-cyan-300">✦</span>
    </div>
  );
}

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeTool, setActiveTool] = useState(null);

  // =========================================================
  // THEME
  // =========================================================

  // Dark mode is the default.
  const [darkMode, setDarkMode] = useState(true);

  /*
   * Load saved theme after the component mounts.
   *
   * This is intentionally inside useEffect so that Next.js
   * does not get a server/client hydration mismatch from
   * accessing localStorage during SSR.
   */
  useEffect(() => {
    const savedTheme = localStorage.getItem("nexus-theme");

    if (savedTheme === "light") {
      setDarkMode(false);
    }
  }, []);

  /*
   * Save the selected theme.
   */
  useEffect(() => {
    localStorage.setItem(
      "nexus-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const sendMessage = async (value = input) => {
    const currentInput = value.trim();

    if (!currentInput || loading) return;

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        text: currentInput,
      },
    ]);

    setInput("");
    setLoading(true);
    setActiveTool("Planner");

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentInput,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Request failed");
      }

      setActiveTool(null);

      if (data.type === "campaign") {
        setMessages((prev) => [
          ...prev,
          {
            role: "campaign",
            ...data,
          },
        ]);
      } else if (data.type === "recipe") {
        setMessages((prev) => [
          ...prev,
          {
            role: "recipe",
            ...data.recipe,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "bot",
            text: data.reply,
          },
        ]);
      }
    } catch (error) {
      setActiveTool(null);

      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          error: true,
          text: `I couldn't complete that request. ${
            error?.message || "Please try again."
          }`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !loading) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearConversation = () => {
    if (loading) return;

    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div
      className={`min-h-screen selection:bg-cyan-400/20 transition-colors duration-300 ${
        darkMode
          ? "bg-[#070b12] text-slate-100"
          : "bg-[#f8fafc] text-slate-900"
      }`}
    >
      {/* =========================================================
          BACKGROUND
      ========================================================= */}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[420px] w-[420px] rounded-full bg-cyan-500/5 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full bg-violet-500/5 blur-3xl" />

        <div
          className={`absolute inset-0 ${
            darkMode ? "opacity-[0.025]" : "opacity-[0.04]"
          }`}
          style={{
            backgroundImage: darkMode
              ? "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)"
              : "linear-gradient(rgba(15,23,42,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,.18) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />
      </div>

      <div className="relative flex min-h-screen">
        {/* =======================================================
            SIDEBAR
        ======================================================= */}

        <aside
          className={`hidden w-[280px] shrink-0 border-r px-5 py-5 lg:flex lg:flex-col transition-colors duration-300 ${
            darkMode
              ? "border-white/[0.07] bg-[#090e16]/90"
              : "border-slate-200 bg-white/90"
          }`}
        >
          {/* Logo */}
          <div className="flex items-center gap-3">
            <AgentIcon />

            <div>
              <div className="text-[15px] font-semibold tracking-wide">
                NEXUS
              </div>

              <div className="text-[10px] uppercase tracking-[0.22em] text-slate-500">
                Autonomous Agent
              </div>
            </div>
          </div>

          {/* Architecture */}
          <div className="mt-8">
            <div className="mb-3 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Agent Architecture
            </div>

            <div className="space-y-1.5">
              {capabilities.map((item, index) => (
                <div
                  key={item.name}
                  className={`group rounded-xl border border-transparent px-3 py-3 transition ${
                    darkMode
                      ? "hover:border-white/[0.07] hover:bg-white/[0.025]"
                      : "hover:border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm text-cyan-300 ${
                        darkMode
                          ? "bg-white/[0.035]"
                          : "bg-slate-100"
                      }`}
                    >
                      {item.icon}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-medium">
                        <span
                          className={
                            darkMode
                              ? "text-slate-300"
                              : "text-slate-700"
                          }
                        >
                          {item.name}
                        </span>

                        {index === 0 && (
                          <span className="rounded-full bg-cyan-400/10 px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-cyan-300">
                            Core
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-0.5 truncate text-[10px] ${
                          darkMode
                            ? "text-slate-600"
                            : "text-slate-400"
                        }`}
                      >
                        {item.desc}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`my-7 h-px ${
              darkMode
                ? "bg-white/[0.06]"
                : "bg-slate-200"
            }`}
          />

          {/* Tools */}
          <div>
            <div className="mb-3 px-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Connected Tools
            </div>

            <div className="grid grid-cols-2 gap-2">
              {tools.map((tool) => (
                <div
                  key={tool.name}
                  className={`rounded-xl border p-3 transition hover:border-cyan-400/20 hover:bg-cyan-400/[0.03] ${
                    darkMode
                      ? "border-white/[0.06] bg-white/[0.02]"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div
                    className={`mb-2 text-sm ${
                      darkMode
                        ? "text-slate-300"
                        : "text-slate-600"
                    }`}
                  >
                    {tool.icon}
                  </div>

                  <div
                    className={`text-[11px] font-medium ${
                      darkMode
                        ? "text-slate-300"
                        : "text-slate-700"
                    }`}
                  >
                    {tool.name}
                  </div>

                  <div
                    className={`mt-0.5 text-[9px] ${
                      darkMode
                        ? "text-slate-600"
                        : "text-slate-400"
                    }`}
                  >
                    {tool.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Runtime */}
          <div
            className={`mt-auto rounded-2xl border p-4 ${
              darkMode
                ? "border-white/[0.06] bg-white/[0.02]"
                : "border-slate-200 bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2">
              <StatusDot />

              <span
                className={`text-xs font-medium ${
                  darkMode
                    ? "text-slate-300"
                    : "text-slate-700"
                }`}
              >
                Agent online
              </span>
            </div>

            <p
              className={`mt-2 text-[10px] leading-relaxed ${
                darkMode
                  ? "text-slate-600"
                  : "text-slate-400"
              }`}
            >
              Powered by Gemini and orchestrated with LangGraph.
            </p>
          </div>
        </aside>

        {/* =======================================================
            MAIN
        ======================================================= */}

        <main className="flex min-h-screen min-w-0 flex-1 flex-col">
          {/* =====================================================
              HEADER
          ===================================================== */}

          <header
            className={`flex h-[68px] shrink-0 items-center justify-between border-b px-5 backdrop-blur-xl sm:px-8 transition-colors duration-300 ${
              darkMode
                ? "border-white/[0.07] bg-[#090e16]/75"
                : "border-slate-200 bg-white/75"
            }`}
          >
            <div className="flex items-center gap-3 lg:hidden">
              <AgentIcon small />

              <div>
                <div className="text-sm font-semibold">
                  NEXUS
                </div>

                <div className="text-[9px] uppercase tracking-[0.18em] text-slate-600">
                  Agent
                </div>
              </div>
            </div>

            <div className="hidden lg:block">
              <div className="text-xs font-medium text-slate-400">
                Agent workspace
              </div>

              <div className="mt-0.5 text-[10px] text-slate-600">
                Plan • Execute • Reflect • Adapt
              </div>
            </div>

            <div className="ml-auto flex items-center gap-3">
              {/* Runtime */}
              <div
                className={`hidden items-center gap-2 rounded-full border px-3 py-1.5 sm:flex ${
                  darkMode
                    ? "border-white/[0.07] bg-white/[0.02]"
                    : "border-slate-200 bg-slate-50"
                }`}
              >
                <StatusDot />

                <span
                  className={`text-[10px] ${
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  LangGraph runtime
                </span>
              </div>

              {/* =================================================
                  THEME TOGGLE
              ================================================= */}

              <button
                onClick={() =>
                  setDarkMode((prev) => !prev)
                }
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[10px] transition ${
                  darkMode
                    ? "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:bg-white/[0.05]"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
                aria-label={
                  darkMode
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
                title={
                  darkMode
                    ? "Switch to light mode"
                    : "Switch to dark mode"
                }
              >
                <span>
                  {darkMode ? "☀" : "☾"}
                </span>

                <span className="hidden sm:inline">
                  {darkMode ? "Light" : "Dark"}
                </span>
              </button>

              {/* New session */}
              {messages.length > 0 && (
                <button
                  onClick={clearConversation}
                  disabled={loading}
                  className={`rounded-lg border px-3 py-1.5 text-[10px] transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    darkMode
                      ? "border-white/[0.07] text-slate-500 hover:border-white/15 hover:text-slate-300"
                      : "border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                  }`}
                >
                  New session
                </button>
              )}
            </div>
          </header>

          {/* =====================================================
              CONVERSATION
          ===================================================== */}

          <section className="flex-1 overflow-y-auto">
            <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 lg:px-12">
              {messages.length === 0 ? (
                <EmptyState
                  darkMode={darkMode}
                  onPrompt={(prompt) => {
                    setInput(prompt);
                    inputRef.current?.focus();
                  }}
                />
              ) : (
                <div className="space-y-7 pb-8">
                  {messages.map((msg, index) => (
                    <Message
                      key={`${index}-${msg.role}`}
                      msg={msg}
                      darkMode={darkMode}
                    />
                  ))}

                  {loading && (
                    <div className="flex gap-3">
                      <AgentIcon small />

                      <div className="max-w-[760px]">
                        <div
                          className={`mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] ${
                            darkMode
                              ? "text-slate-600"
                              : "text-slate-400"
                          }`}
                        >
                          <StatusDot />

                          {activeTool || "Agent"} working
                        </div>

                        <div
                          className={`rounded-2xl border px-4 py-3 ${
                            darkMode
                              ? "border-white/[0.07] bg-white/[0.025]"
                              : "border-slate-200 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />

                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 [animation-delay:150ms]" />

                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 [animation-delay:300ms]" />

                            <span
                              className={`ml-2 text-[11px] ${
                                darkMode
                                  ? "text-slate-500"
                                  : "text-slate-400"
                              }`}
                            >
                              Executing agent workflow…
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>
          </section>

          {/* =====================================================
              INPUT
          ===================================================== */}

          <footer
            className={`shrink-0 border-t px-4 pb-5 pt-4 backdrop-blur-xl sm:px-8 transition-colors duration-300 ${
              darkMode
                ? "border-white/[0.07] bg-[#090e16]/80"
                : "border-slate-200 bg-white/80"
            }`}
          >
            <div className="mx-auto max-w-5xl">
              <div
                className={`rounded-2xl border transition ${
                  darkMode
                    ? "bg-[#0c121c]"
                    : "bg-white"
                } ${
                  loading
                    ? darkMode
                      ? "border-white/[0.06]"
                      : "border-slate-200"
                    : darkMode
                    ? "border-white/[0.1] focus-within:border-cyan-400/30 focus-within:ring-4 focus-within:ring-cyan-400/[0.04]"
                    : "border-slate-200 focus-within:border-cyan-400/30 focus-within:ring-4 focus-within:ring-cyan-400/[0.04]"
                }`}
              >
                <textarea
                  ref={inputRef}
                  value={input}
                  rows={1}
                  disabled={loading}
                  placeholder="Ask your agent to research, calculate, analyze or create…"
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className={`max-h-32 min-h-[54px] w-full resize-none bg-transparent px-4 pb-1 pt-4 text-sm outline-none disabled:cursor-not-allowed ${
                    darkMode
                      ? "text-slate-200 placeholder:text-slate-600"
                      : "text-slate-800 placeholder:text-slate-400"
                  }`}
                />

                <div className="flex items-center justify-between px-3 pb-3">
                  <div
                    className={`hidden items-center gap-2 text-[9px] sm:flex ${
                      darkMode
                        ? "text-slate-600"
                        : "text-slate-400"
                    }`}
                  >
                    <span
                      className={`rounded border px-1.5 py-0.5 ${
                        darkMode
                          ? "border-white/[0.06]"
                          : "border-slate-200"
                      }`}
                    >
                      Enter
                    </span>

                    <span>to send</span>

                    <span
                      className={`mx-1 ${
                        darkMode
                          ? "text-slate-800"
                          : "text-slate-300"
                      }`}
                    >
                      •
                    </span>

                    <span>
                      Agent decides which tools to use
                    </span>
                  </div>

                  <div className="ml-auto">
                    <button
                      onClick={() => sendMessage()}
                      disabled={loading || !input.trim()}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400 text-[#061017] transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-25"
                      aria-label="Send message"
                    >
                      ↑
                    </button>
                  </div>
                </div>
              </div>

              <div
                className={`mt-2 text-center text-[9px] ${
                  darkMode
                    ? "text-slate-700"
                    : "text-slate-400"
                }`}
              >
                NEXUS can make mistakes. Verify important information.
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

function EmptyState({ onPrompt, darkMode }) {
  return (
    <div className="flex min-h-[calc(100vh-180px)] flex-col items-center justify-center py-12">
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-cyan-400/10 blur-2xl" />

          <div
            className={`relative flex h-20 w-20 items-center justify-center rounded-3xl border text-3xl shadow-2xl shadow-cyan-950/20 ${
              darkMode
                ? "border-cyan-400/20 bg-[#0c141e]"
                : "border-cyan-200 bg-white"
            }`}
          >
            <span className="text-cyan-300">
              ✦
            </span>
          </div>
        </div>
      </div>

      <div className="text-center">
        <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-400/70">
          Autonomous AI system
        </div>

        <h1
          className={`text-3xl font-semibold tracking-tight sm:text-4xl ${
            darkMode
              ? "text-white"
              : "text-slate-900"
          }`}
        >
          What can your agent
          <span className="text-slate-500">
            {" "}accomplish?
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-500">
          Give it a goal. The agent can plan the work, choose the right
          tools, execute them, reflect on the result, and adapt when
          necessary.
        </p>
      </div>

      {/* Architecture cards */}
      <div className="mt-10 grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["01", "Plan", "Decompose the goal"],
          ["02", "Execute", "Use the right tools"],
          ["03", "Reflect", "Check the outcome"],
          ["04", "Adapt", "Replan when needed"],
        ].map(([number, title, desc]) => (
          <div
            key={title}
            className={`rounded-2xl border p-4 ${
              darkMode
                ? "border-white/[0.07] bg-white/[0.02]"
                : "border-slate-200 bg-white"
            }`}
          >
            <div className="text-[9px] font-medium tracking-[0.15em] text-cyan-400/60">
              {number}
            </div>

            <div
              className={`mt-2 text-xs font-semibold ${
                darkMode
                  ? "text-slate-300"
                  : "text-slate-700"
              }`}
            >
              {title}
            </div>

            <div
              className={`mt-1 text-[10px] ${
                darkMode
                  ? "text-slate-600"
                  : "text-slate-400"
              }`}
            >
              {desc}
            </div>
          </div>
        ))}
      </div>

      {/* Example prompts */}
      <div className="mt-8 flex w-full max-w-3xl flex-wrap justify-center gap-2">
        {prompts.map((prompt) => (
          <button
            key={prompt}
            onClick={() => onPrompt(prompt)}
            className={`rounded-full border px-3.5 py-2 text-[10px] transition hover:border-cyan-400/20 hover:bg-cyan-400/[0.04] ${
              darkMode
                ? "border-white/[0.07] bg-white/[0.02] text-slate-500 hover:text-slate-300"
                : "border-slate-200 bg-white text-slate-500 hover:text-slate-700"
            }`}
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MESSAGE
========================================================= */

function Message({ msg, darkMode }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-cyan-400 px-4 py-3 text-sm font-medium text-[#061017] shadow-lg shadow-cyan-950/10">
          {msg.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <AgentIcon small />

      <div className="min-w-0 max-w-[850px] flex-1">
        <div className="mb-2 flex items-center gap-2">
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
              darkMode
                ? "text-slate-500"
                : "text-slate-400"
            }`}
          >
            NEXUS Agent
          </span>

          {msg.error && (
            <span className="rounded-full border border-rose-400/15 bg-rose-400/5 px-2 py-0.5 text-[8px] uppercase tracking-wider text-rose-300">
              Error
            </span>
          )}
        </div>

        <div
          className={`rounded-2xl border p-4 sm:p-5 ${
            darkMode
              ? "border-white/[0.07] bg-white/[0.025]"
              : "border-slate-200 bg-white"
          }`}
        >
          {msg.role === "campaign" ? (
            <CampaignCard
              msg={msg}
              darkMode={darkMode}
            />
          ) : msg.role === "recipe" ? (
            <RecipeCard
              msg={msg}
              darkMode={darkMode}
            />
          ) : (
            <p
              className={`whitespace-pre-wrap text-sm leading-7 ${
                darkMode
                  ? "text-slate-300"
                  : "text-slate-600"
              }`}
            >
              {msg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   CAMPAIGN CARD
========================================================= */

function CampaignCard({ msg, darkMode }) {
  return (
    <div className="space-y-4">
      <div
        className={`border-b pb-4 ${
          darkMode
            ? "border-white/[0.06]"
            : "border-slate-200"
        }`}
      >
        <div className="mb-1 text-[9px] uppercase tracking-[0.2em] text-cyan-400/60">
          Generated campaign
        </div>

        <h2
          className={`text-xl font-semibold ${
            darkMode
              ? "text-white"
              : "text-slate-900"
          }`}
        >
          {msg.subject}
        </h2>

        <p
          className={`mt-1 text-xs ${
            darkMode
              ? "text-slate-500"
              : "text-slate-400"
          }`}
        >
          {msg.preheader}
        </p>
      </div>

      {msg.bannerImage && (
        <img
          src={`data:image/png;base64,${msg.bannerImage}`}
          alt="Campaign Banner"
          className="max-h-[360px] w-full rounded-xl object-cover"
        />
      )}

      {/* Email preview intentionally stays white */}
      <div
        className={`overflow-hidden rounded-xl border ${
          darkMode
            ? "border-white/[0.07] bg-white"
            : "border-slate-200 bg-white"
        }`}
      >
        <iframe
          srcDoc={msg.html}
          title="Email Preview"
          style={{
            width: "100%",
            height: "600px",
            border: "none",
          }}
        />
      </div>

      <button
        onClick={() =>
          navigator.clipboard.writeText(msg.html)
        }
        className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-4 py-2 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/10"
      >
        Copy HTML
      </button>
    </div>
  );
}

/* =========================================================
   RECIPE CARD
========================================================= */

function RecipeCard({ msg, darkMode }) {
  return (
    <div className="space-y-5">
      {msg.image && (
        <img
          src={msg.image}
          alt={msg.name}
          className="max-h-[360px] w-full rounded-xl object-cover"
        />
      )}

      <div>
        <div className="mb-1 text-[9px] uppercase tracking-[0.2em] text-cyan-400/60">
          Generated recipe
        </div>

        <h2
          className={`text-2xl font-semibold ${
            darkMode
              ? "text-white"
              : "text-slate-900"
          }`}
        >
          {msg.name}
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          {msg.description}
        </p>
      </div>

      <div className="flex gap-2">
        <span
          className={`rounded-lg border px-3 py-2 text-[10px] ${
            darkMode
              ? "border-white/[0.07] bg-white/[0.025] text-slate-400"
              : "border-slate-200 bg-slate-50 text-slate-500"
          }`}
        >
          ⏱ {msg.time}
        </span>

        <span
          className={`rounded-lg border px-3 py-2 text-[10px] ${
            darkMode
              ? "border-white/[0.07] bg-white/[0.025] text-slate-400"
              : "border-slate-200 bg-slate-50 text-slate-500"
          }`}
        >
          ◉ {msg.servings} servings
        </span>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Ingredients */}
        <div>
          <h3
            className={`mb-3 text-xs font-semibold uppercase tracking-[0.15em] ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Ingredients
          </h3>

          <ul className="space-y-2">
            {msg.ingredients?.map((item, i) => (
              <li
                key={i}
                className={`rounded-lg border px-3 py-2 text-xs ${
                  darkMode
                    ? "border-white/[0.05] bg-white/[0.02] text-slate-400"
                    : "border-slate-200 bg-slate-50 text-slate-500"
                }`}
              >
                <span className="mr-2 text-cyan-400">
                  +
                </span>

                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Instructions */}
        <div>
          <h3
            className={`mb-3 text-xs font-semibold uppercase tracking-[0.15em] ${
              darkMode
                ? "text-slate-400"
                : "text-slate-500"
            }`}
          >
            Instructions
          </h3>

          <ol className="space-y-3">
            {msg.steps?.map((step, i) => (
              <li
                key={i}
                className="flex gap-3"
              >
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-cyan-400/20 bg-cyan-400/5 text-[9px] text-cyan-300">
                  {i + 1}
                </div>

                <p
                  className={`pt-0.5 text-xs leading-5 ${
                    darkMode
                      ? "text-slate-400"
                      : "text-slate-500"
                  }`}
                >
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <button className="w-full rounded-xl border border-cyan-400/20 bg-cyan-400/5 py-3 text-xs font-medium text-cyan-300 transition hover:bg-cyan-400/10">
        Add ingredients to cart
      </button>
    </div>
  );
}