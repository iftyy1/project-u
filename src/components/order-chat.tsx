"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, Send } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: number;
  senderId: number;
  senderName: string;
  content: string;
  createdAt: string;
}

interface OrderChatProps {
  orderId: number;
  currentUserId: number;
  otherPartyName: string;
  isActive: boolean;
}

export function OrderChat({ orderId, currentUserId, otherPartyName, isActive }: OrderChatProps) {
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${orderId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMsgs(data.messages ?? []);
      }
    } catch {
      // silent fail — polling will retry
    }
  }, [orderId]);

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 4000);
    return () => clearInterval(interval);
  }, [fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs.length]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const content = input.trim();
    if (!content || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (res.ok) {
        const data = await res.json();
        setMsgs((prev) => [...prev, data.message]);
        setInput("");
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base font-semibold">
          <MessageSquare className="h-4 w-4 text-orange-500" />
          Chat with {otherPartyName}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Message list */}
        <div className="max-h-72 min-h-[8rem] overflow-y-auto px-4 pb-2 space-y-2">
          {msgs.length === 0 && (
            <p className="text-center text-sm text-muted-foreground py-6">
              No messages yet. Say hi!
            </p>
          )}
          {msgs.map((msg) => {
            const isOwn = msg.senderId === currentUserId;
            return (
              <div
                key={msg.id}
                className={cn("flex flex-col gap-0.5", isOwn ? "items-end" : "items-start")}
              >
                <span className="text-[10px] text-muted-foreground px-1">
                  {isOwn ? "You" : msg.senderName}
                </span>
                <div
                  className={cn(
                    "max-w-[75%] px-3 py-2 text-sm leading-snug",
                    isOwn
                      ? "bg-orange-500 text-white rounded-2xl rounded-br-sm"
                      : "bg-muted text-foreground rounded-2xl rounded-bl-sm"
                  )}
                >
                  {msg.content}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <div className="border-t px-4 py-3">
          {isActive ? (
            <form onSubmit={handleSend} className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type a message…"
                className="flex-1 h-9 rounded-xl"
                disabled={sending}
                maxLength={1000}
              />
              <Button
                type="submit"
                size="icon"
                className="h-9 w-9 shrink-0 rounded-xl bg-orange-500 hover:bg-orange-600"
                disabled={sending || !input.trim()}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          ) : (
            <p className="text-center text-xs text-muted-foreground py-1">
              Order closed — chat is read-only
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
