"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Client } from "@stomp/stompjs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { FormInput } from "@/components/Form";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldGroup } from "@/components/ui/Field";
import {
  chatMessageSchema,
  type ChatMessageFormValues,
} from "@/features/collaboration/schemas/collaborationSchemas";
import { publicEnv } from "@/lib/env";
import { useAuthStore } from "@/store/authStore";
import { ROUTES } from "@/utils/constants";

interface ChatMessage {
  sender: string;
  content: string;
}

interface ChatRoomClientProps {
  roomId: string;
}

export function ChatRoomClient({ roomId }: ChatRoomClientProps) {
  const user = useAuthStore((state) => state.user);
  const clientRef = useRef<Client | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [connected, setConnected] = useState(false);

  const defaultSender = user
    ? `${user.firstName} ${user.lastName}`.trim()
    : "";

  const { control, handleSubmit, resetField } = useForm<ChatMessageFormValues>({
    resolver: zodResolver(chatMessageSchema),
    values: { sender: defaultSender, content: "" },
  });

  useEffect(() => {
    const stompClient = new Client({
      brokerURL: publicEnv.NEXT_PUBLIC_WS_URL,
      reconnectDelay: 5000,
    });

    stompClient.onConnect = () => {
      setConnected(true);
      stompClient.subscribe(`/topic/rooms/${roomId}`, (frame) => {
        try {
          const incoming = JSON.parse(frame.body) as ChatMessage;
          setMessages((prev) => [...prev, incoming]);
        } catch {
          toast.error("Received malformed chat message.");
        }
      });
    };

    stompClient.onDisconnect = () => setConnected(false);
    stompClient.onWebSocketClose = () => setConnected(false);
    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      clientRef.current = null;
      void stompClient.deactivate();
    };
  }, [roomId]);

  const onSubmit = (values: ChatMessageFormValues) => {
    const client = clientRef.current;
    if (!client?.connected) {
      toast.error("Chat server is not connected.");
      return;
    }

    client.publish({
      destination: `/app/chat/${roomId}`,
      body: JSON.stringify({
        sender: values.sender,
        content: values.content,
      }),
    });
    resetField("content");
  };

  return (
    <div className="mx-auto flex h-screen max-w-4xl flex-col px-4 py-4">
      <header className="mb-4 flex items-center justify-between gap-3 border-b pb-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.HOME}>
              <ArrowLeft className="h-4 w-4" />
              Back
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-semibold">Chat Room: {roomId}</h1>
          </div>
        </div>
        <Badge variant={connected ? "default" : "secondary"}>
          {connected ? "Connected" : "Connecting..."}
        </Badge>
      </header>

      <Card className="mb-4 flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No messages yet. Say hello!
          </p>
        ) : (
          <div className="space-y-3">
            {messages.map((message, index) => (
              <div
                key={`${message.sender}-${index}`}
                className="rounded-lg border bg-muted/30 px-3.5 py-2.5 text-sm"
              >
                <span className="font-semibold text-primary">
                  {message.sender}
                </span>
                <p className="mt-0.5 whitespace-pre-line">{message.content}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <form
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        noValidate
      >
        <FieldGroup className="gap-3 sm:flex-row sm:items-start">
          <div className="sm:w-48">
            <FormInput
              control={control}
              name="sender"
              placeholder="Your name"
              aria-label="Your name"
            />
          </div>
          <div className="flex-1">
            <FormInput
              control={control}
              name="content"
              placeholder="Type a message..."
              aria-label="Message"
            />
          </div>
          <Button type="submit" disabled={!connected}>
            <Send className="h-4 w-4" />
            Send
          </Button>
        </FieldGroup>
      </form>
    </div>
  );
}
