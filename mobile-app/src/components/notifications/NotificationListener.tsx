import { useEffect, useState, type ComponentType } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { isRunningInExpoGo } from "expo";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";
import { NOTIFICATION_QUERY_KEYS } from "@/constants/notifications";
import { fetchUnreadCount } from "@/services/notifications.service";
import type { AppNotification } from "@/types/notifications";

type PushTokenRegistrarComponent = ComponentType<{ enabled: boolean }>;

function usePushTokenRegistrar(enabled: boolean): PushTokenRegistrarComponent | null {
  const [Registrar, setRegistrar] = useState<PushTokenRegistrarComponent | null>(null);

  useEffect(() => {
    if (isRunningInExpoGo() || !enabled) {
      setRegistrar(null);
      return;
    }

    let mounted = true;

    import("./PushTokenRegistrar").then((mod) => {
      if (mounted) {
        setRegistrar(() => mod.PushTokenRegistrar);
      }
    });

    return () => {
      mounted = false;
    };
  }, [enabled]);

  return Registrar;
}

/**
 * Invisible component — listens for real-time notifications and registers push token.
 */
export function NotificationListener() {
  const { user, isAuthenticated } = useAuth();
  const userId = user?._id ?? user?.id;
  const queryClient = useQueryClient();
  const { events } = useSocket(isAuthenticated);
  const PushRegistrar = usePushTokenRegistrar(isAuthenticated);

  useEffect(() => {
    if (!userId) return;
    queryClient.prefetchQuery({
      queryKey: NOTIFICATION_QUERY_KEYS.unreadCount,
      queryFn: fetchUnreadCount,
    });
  }, [userId, queryClient]);

  useEffect(() => {
    if (events?.type !== "new-notification") return;

    const payload = events.payload as {
      notification?: AppNotification;
      unreadCount?: number;
    };

    queryClient.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEYS.list() });
    queryClient.invalidateQueries({
      queryKey: NOTIFICATION_QUERY_KEYS.unreadCount,
    });

    if (typeof payload?.unreadCount === "number") {
      queryClient.setQueryData(
        NOTIFICATION_QUERY_KEYS.unreadCount,
        payload.unreadCount
      );
    }
  }, [events, queryClient]);

  if (!PushRegistrar) return null;

  return <PushRegistrar enabled={isAuthenticated} />;
}
