
import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  MessageSquare,
  Compass,
  Library,
  Settings,
  PanelLeftClose,
  ArrowUp,
  Paperclip,
  Globe,
  Sparkles,
  ChevronDown,
  MoreHorizontal,
  Clock3,
  Command,
} from "lucide-react";
import useChat from "../hooks/useChat";

const Dashboard = () => {
  const {initializeSocketServer} = useChat()
  useEffect(()=>{
    initializeSocketServer()
  },[])

  const [prompt, setPrompt] = useState("");

  const suggestions = [
    {
      title: "Explain a complex topic",
      description: "Break down difficult concepts into simple terms.",
      icon: Sparkles,
      prompt: "Explain how large language models work.",
    },
    {
      title: "Write something",
      description: "Create content, emails, or improve your writing.",
      icon: MessageSquare,
      prompt: "Help me write a professional email.",
    },
    {
      title: "Explore the web",
      description: "Research topics and discover useful information.",
      icon: Compass,
      prompt: "Find interesting developments in AI.",
    },
  ];

  const recentChats = [
    "Understanding Redux Toolkit",
    "Build a REST API with Express",
    "How does RAG actually work?",
    "React folder architecture",
    "JavaScript closures explained",
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex">

      {/* Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0c0c0e]">

        {/* Logo */}
        <div className="h-[68px] px-5 flex items-center justify-between border-b border-white/[0.07]">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-white text-black flex items-center justify-center font-bold text-sm">
              q
            </div>
            <span className="text-[15px] font-semibold tracking-tight">
              query
            </span>
          </div>

          <button className="text-zinc-500 hover:text-white transition">
            <PanelLeftClose size={18} />
          </button>
        </div>

        {/* New Chat */}
        <div className="p-4">
          <button className="w-full flex items-center justify-between rounded-lg bg-white text-black px-3.5 py-2.5 text-sm font-medium hover:bg-zinc-200 transition">
            <span className="flex items-center gap-2">
              <Plus size={17} />
              New chat
            </span>
            <span className="text-[11px] text-zinc-500 flex items-center gap-1">
              <Command size={12} /> K
            </span>
          </button>
        </div>

        {/* Navigation */}
        <div className="px-3 space-y-1">
          <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-300 bg-white/[0.06]">
            <MessageSquare size={17} />
            Chats
          </button>

          <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition">
            <Compass size={17} />
            Discover
          </button>

          <button className="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition">
            <Library size={17} />
            Library
          </button>
        </div>

        {/* Recent Chats */}
        <div className="mt-9 px-4 flex-1">
          <div className="flex items-center justify-between mb-3 px-1">
            <p className="text-[11px] uppercase tracking-wider font-medium text-zinc-600">
              Recent chats
            </p>
            <button className="text-zinc-600 hover:text-zinc-300">
              <MoreHorizontal size={17} />
            </button>
          </div>

          <div className="space-y-1">
            {recentChats.map((chat, index) => (
              <button
                key={index}
                className="group w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-[13px] text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04] transition"
              >
                <MessageSquare
                  size={15}
                  className="shrink-0 text-zinc-600 group-hover:text-zinc-400"
                />
                <span className="truncate">{chat}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Profile */}
        <div className="p-3 border-t border-white/[0.07]">
          <button className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition">
            <div className="h-8 w-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-xs font-medium">
              SD
            </div>

            <div className="flex-1 text-left">
              <p className="text-sm font-medium text-zinc-200">
                Swarup Das
              </p>
              <p className="text-[11px] text-zinc-600">
                Free plan
              </p>
            </div>

            <Settings size={16} className="text-zinc-500" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 flex flex-col">

        {/* Header */}
        <header className="h-[68px] px-5 md:px-8 border-b border-white/[0.07] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-zinc-300">
              Workspace
            </span>
            <span className="text-zinc-700">/</span>
            <span className="text-sm text-zinc-500">New conversation</span>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden sm:flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-200 transition">
              <Clock3 size={14} />
              History
            </button>

            <div className="h-8 w-8 rounded-full bg-zinc-800 border border-white/10 flex items-center justify-center text-[11px] font-medium">
              SD
            </div>
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="flex-1 flex flex-col items-center px-5 py-12 md:py-20">

          <div className="w-full max-w-[760px]">

            {/* Welcome */}
            <div className="mb-10">
              <div className="flex items-center gap-2 text-zinc-500 mb-4">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <span className="text-xs tracking-wide">
                  YOUR AI WORKSPACE
                </span>
              </div>

              <h1 className="text-3xl md:text-[40px] leading-tight font-semibold tracking-[-0.04em] text-zinc-100">
                What would you like
                <br className="hidden sm:block" />
                to explore today?
              </h1>

              <p className="mt-4 text-sm md:text-[15px] text-zinc-500 leading-relaxed max-w-lg">
                Ask questions, explore ideas, write code, or research
                anything. Your next conversation starts here.
              </p>
            </div>

            {/* Prompt Composer */}
            <div className="rounded-xl border border-white/[0.12] bg-[#111113] shadow-[0_8px_40px_rgba(0,0,0,0.2)] focus-within:border-white/25 transition">

              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask anything..."
                rows={3}
                className="w-full resize-none bg-transparent px-5 pt-5 pb-3 text-sm text-zinc-200 placeholder:text-zinc-600 outline-none"
              />

              <div className="flex items-center justify-between px-4 pb-4">
                <div className="flex items-center gap-2">

                  <button className="h-8 w-8 rounded-lg flex items-center justify-center text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.06] transition">
                    <Paperclip size={17} />
                  </button>

                  <button className="h-8 flex items-center gap-2 px-2.5 rounded-lg text-xs text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.06] transition">
                    <Globe size={15} />
                    Web search
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition">
                    Default model
                    <ChevronDown size={14} />
                  </button>

                  <button
                    disabled={!prompt.trim()}
                    className="h-8 w-8 flex items-center justify-center rounded-lg bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600 transition"
                  >
                    <ArrowUp size={17} />
                  </button>
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="mt-12">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xs font-medium text-zinc-400">
                  GET STARTED
                </h2>
                <span className="text-[11px] text-zinc-600">
                  Suggestions for you
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {suggestions.map((item) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.title}
                      onClick={() => setPrompt(item.prompt)}
                      className="group text-left rounded-xl border border-white/[0.08] bg-[#0e0e10] p-4 hover:bg-[#141416] hover:border-white/[0.16] transition duration-200"
                    >
                      <div className="h-9 w-9 rounded-lg border border-white/[0.08] bg-white/[0.03] flex items-center justify-center mb-4 text-zinc-400 group-hover:text-zinc-100 transition">
                        <Icon size={17} />
                      </div>

                      <h3 className="text-[13px] font-medium text-zinc-200 mb-2">
                        {item.title}
                      </h3>

                      <p className="text-xs text-zinc-600 leading-[1.6]">
                        {item.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer Note */}
            <div className="mt-14 text-center">
              <p className="text-[11px] text-zinc-700">
                AI can make mistakes. Verify important information.
              </p>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
