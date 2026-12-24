"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  MessageCircle,
  X,
  Send,
  Sparkles,
  LoaderCircle,
  UtensilsCrossed,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const suggestions = [
  "Show me your catering packages",
  "Help me plan a birthday event",
  "Calculate a catering budget for 100 guests",
];

export default function CaterProAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! 👋 Welcome to CaterPro. I'm your AI catering assistant. I can help you explore packages, plan events, and estimate catering costs. How can I help you today?",
    },
  ]);

  const [history, setHistory] = useState([]);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const sendMessage = async (value) => {
    const message = value.trim();

    if (!message || isLoading) return;

    setInput("");
    setIsLoading(true);

    setMessages((current) => [
      ...current,
      { role: "user", content: message },
    ]);

    try {
      const result = await apiRequest("/api/assistant/chat", {
        method: "POST",
        body: JSON.stringify({
          message,
          history: history.slice(-8),
        }),
      });

      const reply = result.data.reply;

      setMessages((current) => [
        ...current,
        { role: "assistant", content: reply },
      ]);

      setHistory((current) =>
        [
          ...current,
          { role: "user", content: message },
          { role: "assistant", content: reply },
        ].slice(-8)
      );
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error.message ||
            "Sorry, I couldn't connect right now. Please try again.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSubmit(event);
    }
  };

  return (
    <>
      {isOpen && (
        <div className="fixed bottom-24 right-4 z-[100] flex h-[min(620px,calc(100dvh-8rem))] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:right-6 sm:w-[400px]">
          <div className="flex shrink-0 items-center justify-between bg-[#17251f] px-5 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
                <Bot size={25} />
              </div>

              <div>
                <h2 className="font-semibold">CaterPro Assistant</h2>
                <div className="mt-0.5 flex items-center gap-1.5 text-xs text-green-300">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  AI Assistant
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close assistant"
              className="rounded-full p-2 transition hover:bg-white/15"
            >
              <X size={21} />
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#f7f9f7] px-4 py-5">
            <div className="mb-5 flex items-center gap-2 self-center rounded-full bg-white px-3 py-1.5 text-xs text-gray-500 shadow-sm">
              <Sparkles size={13} className="text-green-600" />
              Powered by CaterPro AI
            </div>

            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={`${index}-${message.role}`}
                  className={`flex items-start gap-2.5 ${
                    message.role === "user" ? "flex-row-reverse" : ""
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#17251f] text-white">
                      <Bot size={17} />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-[#17251f] text-white"
                        : message.isError
                          ? "rounded-tl-sm border border-red-200 bg-red-50 text-red-700"
                          : "rounded-tl-sm border border-gray-100 bg-white text-gray-700 shadow-sm"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}

              {messages.length === 1 && (
                <div className="space-y-2 pl-10">
                  <p className="text-xs font-medium text-gray-500">
                    Try asking:
                  </p>

                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      disabled={isLoading}
                      onClick={() => sendMessage(suggestion)}
                      className="block w-full rounded-xl border border-green-100 bg-white px-3 py-2.5 text-left text-xs text-[#315c43] transition hover:border-green-300 hover:bg-green-50 disabled:opacity-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {isLoading && (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#17251f] text-white">
                    <Bot size={17} />
                  </div>

                  <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                    <LoaderCircle
                      size={15}
                      className="animate-spin text-green-600"
                    />
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="shrink-0 border-t border-gray-100 bg-white p-3"
          >
            <div className="flex items-end gap-2 rounded-xl border border-gray-200 bg-gray-50 p-2 transition focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything..."
                maxLength={1000}
                disabled={isLoading}
                className="max-h-24 min-h-10 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-gray-800 outline-none placeholder:text-gray-400 disabled:opacity-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#17251f] text-white transition hover:bg-[#284b38] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLoading ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Send size={17} />
                )}
              </button>
            </div>

            <p className="mt-2 text-center text-[10px] text-gray-400">
              CaterPro AI can make mistakes. Verify booking details before confirming.
            </p>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? "Close CaterPro AI" : "Open CaterPro AI"}
        className="fixed bottom-5 right-5 z-[100] flex h-14 w-14 items-center justify-center rounded-full bg-[#17251f] text-white shadow-xl transition hover:scale-105 hover:bg-[#284b38] sm:bottom-6 sm:right-6"
      >
        {isOpen ? (
          <X size={25} />
        ) : (
          <div className="relative">
            <MessageCircle size={26} />
            <span className="absolute -right-1 -top-1 flex h-3 w-3 rounded-full border-2 border-[#17251f] bg-green-400" />
          </div>
        )}
      </button>
    </>
  );
}