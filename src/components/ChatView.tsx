import React, { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Send, 
  User, 
  Compass, 
  HelpCircle,
  PlayCircle
} from "lucide-react";
import { ChatMessage, Mission } from "../types";
import FormattedMarkdown from "./FormattedMarkdown";

interface ChatViewProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => void;
  missions: Mission[];
  calendarEvents: any[];
}

export default function ChatView({ 
  chatHistory, 
  onSendMessage, 
  missions, 
  calendarEvents 
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput("");
    setLoading(true);

    // Call state update in parent immediately so the user sees their bubble
    onSendMessage(userMessage);

    try {
      // Build full conversation history for the context-aware API
      const conversationHistory = [...chatHistory, { role: "user", content: userMessage }];

      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversationHistory,
          missions,
          calendarEvents
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Send AI reply back to the state manager
        onSendMessage(data.text);
      } else {
        throw new Error("Chat response failed.");
      }
    } catch (err) {
      console.error(err);
      onSendMessage("I apologize, I've encountered a temporary synchronization friction. Please try asking again.");
    } finally {
      setLoading(false);
    }
  };

  const starterQuestions = [
    "How can I restructure my schedule to complete the submission on Friday?",
    "I'm feeling anxious about the presentation. How do I start?",
    "Could you propose an execution roadmap for coding a Next.js server?",
  ];

  return (
    <div id="chat-container" className="h-[calc(100vh-12rem)] flex flex-col justify-between border border-border-custom bg-bone rounded-lg overflow-hidden shadow-sm max-w-4xl mx-auto">
      {/* Header Info */}
      <div className="bg-border-custom/30 border-b border-border-custom px-6 py-4 flex justify-between items-center shrink-0">
        <div className="space-y-0.5">
          <h3 className="text-sm font-display font-bold text-charcoal flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-amber-custom animate-pulse" /> Momentum AI Companion
          </h3>
          <p className="text-[10px] text-muted-grey font-mono uppercase">
            Context Aware • Connected to Active Missions & Google Calendar
          </p>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {chatHistory.map((msg, i) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={i}
              className={`flex gap-3 max-w-2xl ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              {/* Profile Bubble */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 border ${
                isUser ? "bg-charcoal border-charcoal text-bone" : "bg-bone border-border-custom text-amber-custom"
              }`}>
                {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4 text-amber-custom" />}
              </div>

              {/* Message text block */}
              <div className={`p-4 rounded-lg text-sm leading-relaxed ${
                isUser 
                  ? "bg-amber-custom/5 border border-amber-custom/10 text-charcoal font-light" 
                  : "bg-border-custom/20 border border-border-custom/40 text-charcoal font-light"
              }`}>
                {isUser ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <FormattedMarkdown content={msg.content} />
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex gap-3 mr-auto max-w-2xl">
            <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-bone border border-border-custom text-amber-custom">
              <Sparkles className="w-4 h-4 animate-spin text-amber-custom" />
            </div>
            <div className="p-4 bg-border-custom/20 border border-border-custom/40 rounded-lg text-sm text-muted-grey animate-pulse">
              Calibrating advice context...
            </div>
          </div>
        )}

        {chatHistory.length === 0 && (
          <div className="h-full flex flex-col justify-center items-center text-center space-y-6 max-w-md mx-auto py-12">
            <Sparkles className="w-10 h-10 text-border-custom" />
            <div className="space-y-1">
              <h3 className="text-base font-display font-bold text-charcoal">Calm, Focused Assistance</h3>
              <p className="text-xs text-muted-grey font-light leading-relaxed">
                Ask how to break down complex workloads, design schedule blocks, or unpack the psychological barrier that is holding you back.
              </p>
            </div>

            {/* Suggestions cards */}
            <div className="space-y-2 w-full text-left pt-4">
              <span className="text-[10px] font-mono text-muted-grey uppercase block mb-1">
                Suggested interactions:
              </span>
              {starterQuestions.map((q, i) => (
                <button
                  key={i}
                  onClick={() => setInput(q)}
                  className="w-full p-2.5 text-left text-xs bg-bone border border-border-custom hover:border-muted-grey text-muted-grey hover:text-charcoal rounded font-light transition-all cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form area */}
      <div className="p-4 border-t border-border-custom bg-bone shrink-0">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            placeholder="Type your message..."
            className="flex-1 bg-bone border border-border-custom rounded-md px-4 py-3 text-sm text-charcoal focus:ring-1 focus:ring-amber-custom focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-3 bg-charcoal hover:bg-opacity-95 disabled:opacity-40 disabled:cursor-not-allowed text-bone rounded-md flex items-center justify-center transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
