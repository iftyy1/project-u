"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Pusher from "pusher-js";
import { Send } from "lucide-react";

interface ChatMessage {
  id: number;
  orderId: number;
  senderId: number;
  senderName: string;
  content: string;
  createdAt: string;
}

interface OrderChatProps {
  orderId: number;
  currentUserId: number;
  currentUserName: string;
  orderStatus: string;
}

export function OrderChat({
  orderId,
  currentUserId,
  currentUserName,
  orderStatus,
}: OrderChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const isClosed = orderStatus === "completed" || orderStatus === "rejected";

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Fetch existing messages on mount
  useEffect(() => {
    async function fetchMessages() {
      try {
        const res = await fetch(`/api/orders/${orderId}/messages`);
        if (res.ok) {
          const data = await res.json();
          setMessages(data.messages);
        }
      } catch (err) {
        console.error("Failed to fetch messages:", err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMessages();
  }, [orderId]);

  // Scroll to bottom when messages update
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Subscribe to Pusher channel
  useEffect(() => {
    const pusherKey = process.env.NEXT_PUBLIC_PUSHER_KEY;
    const pusherCluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

    if (!pusherKey || !pusherCluster) {
      console.error("Pusher env vars not set");
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });

    const channel = pusher.subscribe(`order-${orderId}`);

    channel.bind("new-message", (data: ChatMessage) => {
      setMessages((prev) => {
        // Prevent duplicates (in case our own message comes back)
        if (prev.some((m) => m.id === data.id)) return prev;
        return [...prev, data];
      });
    });

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
      pusher.disconnect();
    };
  }, [orderId]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = newMessage.trim();
    if (!content || isSending) return;

    // Optimistic update
    const optimisticMsg: ChatMessage = {
      id: Date.now(), // temporary ID
      orderId,
      senderId: currentUserId,
      senderName: currentUserName,
      content,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticMsg]);
    setNewMessage("");
    setIsSending(true);

    try {
      const res = await fetch(`/api/orders/${orderId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const data = await res.json();
        // Replace optimistic message with real one
        setMessages((prev) =>
          prev.map((m) => (m.id === optimisticMsg.id ? data.message : m))
        );
      } else {
        // Remove optimistic message on failure
        setMessages((prev) =>
          prev.filter((m) => m.id !== optimisticMsg.id)
        );
      }
    } catch {
      setMessages((prev) =>
        prev.filter((m) => m.id !== optimisticMsg.id)
      );
    } finally {
      setIsSending(false);
    }
  }

  function formatTime(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  }

  function formatDateSeparator(dateStr: string) {
    const d = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (d.toDateString() === today.toDateString()) return "Today";
    if (d.toDateString() === yesterday.toDateString()) return "Yesterday";

    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  }

  // Group messages by date for date separators
  function getDateKey(dateStr: string) {
    return new Date(dateStr).toDateString();
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-4 py-3 border-b bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <h2 className="font-semibold text-sm">Order Chat</h2>
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          {isClosed
            ? "This conversation has ended"
            : "Messages are visible to both buyer and seller"}
        </p>
      </div>

      {/* Messages area */}
      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-1 max-h-[360px] min-h-[200px] bg-gradient-to-b from-background to-muted/20"
      >
        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-orange-500 border-t-transparent" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <div className="text-3xl mb-2">💬</div>
            <p className="text-sm text-muted-foreground">
              No messages yet
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isClosed
                ? "This order is closed"
                : "Send a message to start chatting"}
            </p>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => {
              const isOwn = msg.senderId === currentUserId;
              const showDateSep =
                idx === 0 ||
                getDateKey(msg.createdAt) !==
                  getDateKey(messages[idx - 1].createdAt);

              // Show avatar/name for consecutive messages from same sender
              const prevMsg = messages[idx - 1];
              const isNewSender =
                !prevMsg || prevMsg.senderId !== msg.senderId || showDateSep;

              return (
                <div key={msg.id}>
                  {/* Date separator */}
                  {showDateSep && (
                    <div className="flex items-center gap-2 my-3">
                      <div className="flex-1 h-px bg-border" />
                      <span className="text-[10px] text-muted-foreground font-medium px-2">
                        {formatDateSeparator(msg.createdAt)}
                      </span>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                  )}

                  {/* Message bubble */}
                  <div
                    className={`flex ${isOwn ? "justify-end" : "justify-start"} ${
                      isNewSender ? "mt-3" : "mt-0.5"
                    }`}
                  >
                    <div
                      className={`max-w-[80%] ${
                        isOwn ? "items-end" : "items-start"
                      } flex flex-col`}
                    >
                      {/* Sender name */}
                      {isNewSender && !isOwn && (
                        <span className="text-[10px] text-muted-foreground font-medium mb-0.5 ml-3">
                          {msg.senderName}
                        </span>
                      )}

                      <div
                        className={`px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${
                          isOwn
                            ? "bg-gradient-to-br from-orange-500 to-amber-500 text-white rounded-br-md"
                            : "bg-muted/70 dark:bg-muted text-foreground rounded-bl-md"
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">
                          {msg.content}
                        </p>
                      </div>

                      {/* Timestamp */}
                      <span
                        className={`text-[10px] text-muted-foreground mt-0.5 ${
                          isOwn ? "mr-1 text-right" : "ml-3"
                        }`}
                      >
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input area */}
      {!isClosed ? (
        <form
          onSubmit={handleSend}
          className="border-t p-3 flex items-center gap-2 bg-card"
        >
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            maxLength={1000}
            className="flex-1 bg-muted/50 rounded-full px-4 py-2.5 text-sm border-0 outline-none focus:ring-2 focus:ring-orange-500/30 transition-shadow placeholder:text-muted-foreground/60"
          />
          <button
            type="submit"
            disabled={!newMessage.trim() || isSending}
            className="shrink-0 w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-md hover:scale-105 active:scale-95 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <div className="border-t px-4 py-3 text-center bg-muted/30">
          <p className="text-xs text-muted-foreground">
            💬 Chat ended — order is {orderStatus}
          </p>
        </div>
      )}
    </div>
  );
}
