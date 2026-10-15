"use client";

import React, { useState, useEffect, useRef } from "react";
import { useVersusStore } from "@/store/useVersusStore";
import {
  MessageSquare,
  Send,
  Bell,
  BellOff,
  X,
  Sparkles,
  Zap,
} from "lucide-react";
import { getCountryFlag } from "@/lib/playerProfile";

const QUICK_EMOJIS = [
  { emoji: "👍", label: "Good luck" },
  { emoji: "🔥", label: "On fire" },
  { emoji: "😅", label: "Oops" },
  { emoji: "⏳", label: "Hurry" },
  { emoji: "👏", label: "Well played" },
  { emoji: "🧠", label: "Big brain" },
];

const QUICK_PHRASES = [
  "Good luck! 🧩",
  "Nice move! 🔥",
  "Oops, my mistake! 😅",
  "So close! ⚡",
  "Well played! 👏",
];

export function VersusFloatingReaction() {
  const activeReaction = useVersusStore((state) => state.activeReaction);
  const clearActiveReaction = useVersusStore(
    (state) => state.clearActiveReaction,
  );
  const me = useVersusStore((state) => state.me);

  useEffect(() => {
    if (!activeReaction) return;
    const timeLeft = activeReaction.expiresAt - Date.now();
    if (timeLeft <= 0) {
      clearActiveReaction();
      return;
    }
    const timer = setTimeout(() => {
      clearActiveReaction();
    }, timeLeft);
    return () => clearTimeout(timer);
  }, [activeReaction, clearActiveReaction]);

  if (!activeReaction) return null;

  const isMe = activeReaction.message.senderId === me.id;

  return (
    <div
      className={`pointer-events-none transition-all duration-300 ease-out animate-in fade-in zoom-in-95 ${
        isMe ? "self-end" : "self-start"
      }`}
    >
      <div
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold shadow-md backdrop-blur-md border ${
          isMe
            ? "bg-indigo-600/95 text-white border-indigo-500 shadow-indigo-500/20"
            : "bg-slate-900/95 text-white border-slate-700 shadow-black/20"
        }`}
      >
        <span className="text-[13px] leading-none">
          {activeReaction.message.senderCountry
            ? getCountryFlag(activeReaction.message.senderCountry)
            : "👤"}
        </span>
        <span className="text-[11px] font-bold opacity-80 max-w-[80px] truncate">
          {isMe ? "You" : activeReaction.message.senderName}:
        </span>
        <span className="text-[13px] font-extrabold tracking-tight">
          {activeReaction.message.message}
        </span>
      </div>
    </div>
  );
}

export function VersusChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [cooldownRemaining, setCooldownRemaining] = useState(0);

  const status = useVersusStore((state) => state.status);
  const chatMessages = useVersusStore((state) => state.chatMessages);
  const unreadCount = useVersusStore((state) => state.unreadChatCount);
  const isMuted = useVersusStore((state) => state.isChatMuted);
  const lastChatSentAt = useVersusStore((state) => state.lastChatSentAt);
  const me = useVersusStore((state) => state.me);
  const sendChatMessage = useVersusStore((state) => state.sendChatMessage);
  const toggleChatMute = useVersusStore((state) => state.toggleChatMute);
  const markChatRead = useVersusStore((state) => state.markChatRead);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Cooldown countdown loop (1.5s client-side limit)
  useEffect(() => {
    const updateCooldown = () => {
      const elapsed = Date.now() - lastChatSentAt;
      if (elapsed < 1500) {
        setCooldownRemaining(Math.ceil((1500 - elapsed) / 100) / 10);
      } else {
        setCooldownRemaining(0);
      }
    };
    updateCooldown();
    const interval = setInterval(updateCooldown, 100);
    return () => clearInterval(interval);
  }, [lastChatSentAt]);

  // Auto-scroll chat drawer
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      markChatRead();
    }
  }, [chatMessages, isOpen, markChatRead]);

  if (status !== "playing") return null;

  const handleSendEmoji = (emoji: string) => {
    if (cooldownRemaining > 0) return;
    sendChatMessage(emoji, "quick_reaction");
  };

  const handleSendText = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || cooldownRemaining > 0) return;
    const sent = sendChatMessage(inputText.trim(), "text");
    if (sent) {
      setInputText("");
    }
  };

  return (
    <div className="w-full flex flex-col gap-2">
      {/* 1. Quick Reactions Bar + Chat Trigger Button */}
      <div className="w-full flex items-center justify-between gap-1.5 p-2 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
        {/* Quick Emoji Strip */}
        <div className="flex items-center gap-1 sm:gap-1.5 flex-1 overflow-x-auto scrollbar-none py-0.5">
          {QUICK_EMOJIS.map((item) => (
            <button
              key={item.emoji}
              onClick={() => handleSendEmoji(item.emoji)}
              disabled={cooldownRemaining > 0}
              title={item.label}
              className={`px-2 sm:px-2.5 py-1.5 rounded-xl text-base sm:text-lg flex items-center justify-center transition-all select-none ${
                cooldownRemaining > 0
                  ? "opacity-40 cursor-not-allowed bg-slate-50"
                  : "bg-slate-100/70 hover:bg-indigo-50 hover:scale-105 active:scale-95 text-slate-800"
              }`}
            >
              <span>{item.emoji}</span>
            </button>
          ))}
        </div>

        {/* Cooldown or Chat Drawer Toggle */}
        <div className="flex items-center gap-1.5 shrink-0 pl-1 border-l border-slate-200">
          {cooldownRemaining > 0 ? (
            <div className="px-2 py-1 text-[11px] font-mono font-bold text-slate-400 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-500 animate-pulse" />
              <span>{cooldownRemaining.toFixed(1)}s</span>
            </div>
          ) : (
            <button
              onClick={() => {
                setIsOpen(!isOpen);
                if (!isOpen) markChatRead();
              }}
              className={`relative px-2.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isOpen
                  ? "bg-indigo-600 text-white shadow-xs"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-700 active:scale-95"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chat</span>
              {unreadCount > 0 && !isOpen && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center animate-bounce shadow-xs">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Mute Toggle */}
          <button
            onClick={toggleChatMute}
            title={isMuted ? "Unmute in-game chat" : "Mute in-game chat"}
            className={`p-1.5 rounded-xl transition-all ${
              isMuted
                ? "bg-rose-50 text-rose-600 border border-rose-200"
                : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            }`}
          >
            {isMuted ? (
              <BellOff className="w-3.5 h-3.5" />
            ) : (
              <Bell className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* 2. Expandable In-Game Live Chat Popover/Drawer */}
      {isOpen && (
        <div className="w-full rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden flex flex-col transition-all duration-200 animate-in fade-in slide-in-from-top-2">
          {/* Header */}
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-bold text-slate-900 tracking-tight">
                Live 1v1 Chat
              </span>
              <span className="text-[10px] text-slate-400 font-medium">
                (Auto-clears on Game Over)
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Scroll Area */}
          <div className="p-3 h-44 sm:h-52 overflow-y-auto flex flex-col gap-2 scrollbar-thin scrollbar-thumb-slate-200">
            {chatMessages.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                <Sparkles className="w-6 h-6 text-indigo-400 mb-1.5" />
                <p className="text-xs font-semibold text-slate-600">
                  No messages yet
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Send a quick reaction or good luck message!
                </p>
              </div>
            ) : (
              chatMessages.map((msg) => {
                const isMe = msg.senderId === me.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-0.5 text-[10px] text-slate-400 font-medium">
                      <span>
                        {msg.senderCountry
                          ? getCountryFlag(msg.senderCountry)
                          : "👤"}
                      </span>
                      <span>{isMe ? "You" : msg.senderName}</span>
                    </div>
                    <div
                      className={`max-w-[82%] px-3 py-1.5 rounded-2xl text-xs font-medium break-words ${
                        isMe
                          ? "bg-indigo-600 text-white rounded-tr-xs"
                          : "bg-slate-100 text-slate-900 rounded-tl-xs border border-slate-200/60"
                      }`}
                    >
                      {msg.message}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Phrases Bar */}
          <div className="px-2.5 py-1.5 bg-slate-50/70 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {QUICK_PHRASES.map((phrase) => (
              <button
                key={phrase}
                disabled={cooldownRemaining > 0}
                onClick={() => {
                  sendChatMessage(phrase, "text");
                }}
                className="shrink-0 px-2 py-1 rounded-lg text-[10px] font-semibold bg-white border border-slate-200 hover:border-indigo-300 hover:text-indigo-600 text-slate-600 transition-colors disabled:opacity-40"
              >
                {phrase}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={handleSendText}
            className="p-2.5 bg-white border-t border-slate-100 flex items-center gap-1.5"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value.slice(0, 80))}
              placeholder={
                cooldownRemaining > 0
                  ? `Wait ${cooldownRemaining.toFixed(1)}s...`
                  : "Say something nice... (max 80 chars)"
              }
              disabled={cooldownRemaining > 0}
              className="flex-1 px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white text-slate-900 placeholder:text-slate-400 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || cooldownRemaining > 0}
              className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
