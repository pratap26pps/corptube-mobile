import { io, type Socket } from "socket.io-client";
import { getSocketUrl } from "@/api/client";
import { getAuthToken } from "@/utils/secureStorage";

let socket: Socket | null = null;

export async function getSocket(): Promise<Socket> {
  if (socket?.connected) return socket;

  const token = await getAuthToken();

  socket = io(getSocketUrl(), {
    path: "/socket.io",
    transports: ["websocket"],
    autoConnect: true,
    auth: { token },
    extraHeaders: token ? { Authorization: `Bearer ${token}` } : {},
  });

  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

/** Socket event names — aligned with web useSocket.js */
export const SOCKET_EVENTS = {
  sendMessage: "send-message",
  receiveMessage: "receive-message",
  messageSent: "message-sent",
  messageEdited: "message-edited",
  messageDeleted: "message-deleted",
  messageRead: "message-read",
  typing: "typing",
  markAsRead: "mark-as-read",
  newNotification: "new-notification",
} as const;
