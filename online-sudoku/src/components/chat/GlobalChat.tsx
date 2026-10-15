"use client";

import { useEffect, useState, useRef } from "react";
import { useChatStore } from "@/store/useChatStore";
import { Send, MessageSquare } from "lucide-react";
import { analytics } from "@/lib/analytics";

export function GlobalChat() {
  const { messages, isConnected, connect, disconnect, sendMessage } =
    useChatStore();
  const [input, setInput] = useState("");
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  useEffect(() => {
    // Scroll chat container to bottom on new message without scrolling the window
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop =
        chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    analytics.trackChatMessage(
      /\p{Extended_Pictographic}/u.test(input),
      input.length,
    );
    sendMessage(input);
    setInput("");
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-[320px] bg-white rounded-[10px] shadow-[0_10px_30px_rgba(52,72,97,0.12)] border-[2.5px] border-[#344861] overflow-hidden">
      <div className="flex items-center px-4 py-3 bg-[#f0f4f8] border-b-[2.5px] border-[#344861]">
        <MessageSquare className="w-5 h-5 text-[#344861] mr-2" />
        <h2 className="font-bold text-[#344861] tracking-tight">Global Chat</h2>
        <div className="ml-auto flex items-center bg-white px-2 py-1 rounded-full border border-[#dbe4ed] shadow-sm">
          <span className="relative flex h-2 w-2 mr-1.5">
            {isConnected && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            )}
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${isConnected ? "bg-emerald-500" : "bg-[#dbe4ed]"}`}
            ></span>
          </span>
          <span className="text-[11px] text-[#344861] font-bold uppercase tracking-wide">
            {isConnected ? "Live" : "Wait"}
          </span>
        </div>
      </div>

      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8fafc] scrollbar-thin scrollbar-thumb-[#dbe4ed]"
      >
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center text-[#94a3b8] font-medium text-sm">
            No messages yet. Say hi!
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="flex flex-col">
              <div className="flex items-baseline space-x-1.5 mb-1">
                <span className="text-[10px] uppercase bg-[#e2e8f0] text-[#475569] px-1.5 py-0.5 rounded font-bold border border-[#cbd5e1]">
                  {msg.country_code}
                </span>
                <span className="text-[13px] font-bold text-[#1e293b]">
                  {msg.username}
                </span>
                <span className="text-[10px] font-medium text-[#94a3b8]">
                  {formatTime(msg.created_at)}
                </span>
              </div>
              <p className="text-[13px] text-[#334155] leading-relaxed bg-white inline-block rounded-xl rounded-tl-sm px-3.5 py-2 shadow-sm border border-[#e2e8f0] w-fit max-w-[92%] break-words">
                {msg.message}
              </p>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="p-3 bg-white border-t-[2.5px] border-[#344861]"
      >
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a message..."
            maxLength={100}
            className="w-full pl-4 pr-11 py-2.5 bg-[#f8fafc] border-[1.5px] border-[#dbe4ed] rounded-lg text-sm font-medium text-[#1e293b] outline-none focus:border-[#344861] focus:ring-2 focus:ring-[#344861]/10 transition-all placeholder:text-[#94a3b8]"
          />
          <button
            type="submit"
            disabled={!input.trim() || !isConnected}
            className="absolute right-2 p-1.5 rounded-md bg-[#344861] text-white disabled:bg-[#cbd5e1] disabled:cursor-not-allowed transition-all hover:bg-[#1e293b] hover:-translate-y-[1px] active:translate-y-0"
          >
            <Send className="w-4 h-4" strokeWidth={2.5} />
          </button>
        </div>
      </form>
    </div>
  );
}
