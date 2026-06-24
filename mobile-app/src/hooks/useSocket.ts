import { useEffect, useState, useRef, useCallback } from "react";
import { io, type Socket } from "socket.io-client";
import { getSocketUrl } from "@/api/client";
import { getAuthToken } from "@/utils/secureStorage";
import type { ChatMessage } from "@/types/chat";

export type SocketEvent =
  | { type: "message"; payload: ChatMessage; timestamp: number }
  | { type: "message-sent"; payload: ChatMessage; timestamp: number }
  | { type: "typing"; payload: { from: string; isTyping?: boolean }; timestamp: number }
  | {
      type: "message-read";
      payload: { messageId: string; isRead: boolean; readAt?: string };
      timestamp: number;
    }
  | { type: "message-edited"; payload: ChatMessage; timestamp: number }
  | { type: "message-deleted"; payload: { messageId: string }; timestamp: number }
  | { type: "new-notification"; payload: unknown; timestamp: number }
  | {
      type: "group-updated";
      payload: {
        conversationId: string;
        type?: string;
        userId?: string;
        conversation?: unknown;
      };
      timestamp: number;
    }
  | { type: "group-left"; payload: { conversationId: string; dissolved?: boolean }; timestamp: number }
  | { type: "group-dissolved"; payload: { conversationId: string }; timestamp: number };

export function useSocket(enabled: boolean) {
  const [connected, setConnected] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const [events, setEvents] = useState<SocketEvent | null>(null);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;

    async function connect() {
      const token = await getAuthToken();
      if (!token || cancelled) return;

      const socket = io(getSocketUrl(), {
        path: "/socket.io",
        transports: ["websocket"],
        auth: { token },
        extraHeaders: { Authorization: `Bearer ${token}` },
        reconnection: true,
      });

      socketRef.current = socket;

      socket.on("connect", () => setConnected(true));
      socket.on("disconnect", () => setConnected(false));

      socket.on("receive-message", (payload: ChatMessage) => {
        setEvents({ type: "message", payload, timestamp: Date.now() });
      });
      socket.on("message-sent", (payload: ChatMessage) => {
        setEvents({ type: "message-sent", payload, timestamp: Date.now() });
      });
      socket.on("typing", (payload: { from: string; isTyping?: boolean }) => {
        setEvents({ type: "typing", payload, timestamp: Date.now() });
      });
      socket.on(
        "message-read",
        (payload: { messageId: string; isRead: boolean; readAt?: string }) => {
          setEvents({ type: "message-read", payload, timestamp: Date.now() });
        }
      );
      socket.on("message-edited", (payload: ChatMessage) => {
        setEvents({ type: "message-edited", payload, timestamp: Date.now() });
      });
      socket.on("message-deleted", (payload: { messageId: string }) => {
        setEvents({ type: "message-deleted", payload, timestamp: Date.now() });
      });
      socket.on("new-notification", (payload: unknown) => {
        setEvents({ type: "new-notification", payload, timestamp: Date.now() });
      });
      socket.on(
        "group-updated",
        (payload: {
          conversationId: string;
          type?: string;
          userId?: string;
          conversation?: unknown;
        }) => {
          setEvents({ type: "group-updated", payload, timestamp: Date.now() });
        }
      );
      socket.on(
        "group-left",
        (payload: { conversationId: string; dissolved?: boolean }) => {
          setEvents({ type: "group-left", payload, timestamp: Date.now() });
        }
      );
      socket.on("group-dissolved", (payload: { conversationId: string }) => {
        setEvents({ type: "group-dissolved", payload, timestamp: Date.now() });
      });
    }

    connect();

    return () => {
      cancelled = true;
      socketRef.current?.disconnect();
      socketRef.current = null;
      setConnected(false);
    };
  }, [enabled]);

  const sendMessage = useCallback(
    (data: { to: string; text?: string; media?: string; mediaType?: string; conversationId?: string }, ack?: (msg: ChatMessage) => void) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("send-message", data, ack);
      }
    },
    []
  );

  const sendGroupMessage = useCallback(
    (
      data: { conversationId: string; text?: string; media?: string; mediaType?: string },
      ack?: (msg: ChatMessage) => void
    ) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("send-group-message", data, ack);
      }
    },
    []
  );

  const emitTyping = useCallback((data: { to: string; isTyping?: boolean }) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("typing", data);
    }
  }, []);

  const markAsRead = useCallback((messageIds: string[]) => {
    if (socketRef.current?.connected && messageIds.length > 0) {
      socketRef.current.emit("mark-as-read", { messageIds });
    }
  }, []);

  const editMessage = useCallback(
    (
      data: { messageId: string; text: string },
      ack?: (response: { status?: string; message?: ChatMessage }) => void
    ) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("edit-message", data, ack);
      }
    },
    []
  );

  const deleteMessage = useCallback(
    (
      data: { messageId: string },
      ack?: (response: { status?: string }) => void
    ) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("delete-message", data, ack);
      }
    },
    []
  );

  return {
    connected,
    sendMessage,
    sendGroupMessage,
    emitTyping,
    markAsRead,
    editMessage,
    deleteMessage,
    events,
  };
}
