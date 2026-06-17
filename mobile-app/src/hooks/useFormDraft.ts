import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import {
  deleteFormDraft,
  fetchFormDraft,
  saveFormDraft,
} from "@/services/drafts.service";

function hasMeaningfulDraft(data: Record<string, unknown> | null | undefined) {
  if (!data || typeof data !== "object") return false;
  const str = JSON.stringify(data);
  return str.length > 40;
}

interface UseFormDraftOptions<T> {
  formKey: string;
  data: T;
  step?: number;
  enabled?: boolean;
  onRestore?: (payload: { data: T; step: number }) => void;
  showRestoreAlert?: boolean;
}

export function useFormDraft<T extends Record<string, unknown>>({
  formKey,
  data,
  step = 0,
  enabled = true,
  onRestore,
  showRestoreAlert = true,
}: UseFormDraftOptions<T>) {
  const [ready, setReady] = useState(!enabled);
  const skipSaveRef = useRef(true);
  const loadedRef = useRef(false);

  useEffect(() => {
    if (!enabled || loadedRef.current) return;
    loadedRef.current = true;

    fetchFormDraft(formKey)
      .then((draft) => {
        if (draft?.data && onRestore) {
          onRestore({ data: draft.data as T, step: draft.step ?? 0 });
          if (showRestoreAlert) {
            Alert.alert("Draft restored", "Continue where you left off.");
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        setReady(true);
        setTimeout(() => {
          skipSaveRef.current = false;
        }, 400);
      });
  }, [enabled, formKey, onRestore, showRestoreAlert]);

  useEffect(() => {
    if (!enabled || !ready || skipSaveRef.current) return;
    if (!hasMeaningfulDraft(data)) return;

    const timer = setTimeout(() => {
      saveFormDraft(formKey, data, step).catch(() => {});
    }, 900);

    return () => clearTimeout(timer);
  }, [enabled, ready, formKey, data, step]);

  const clearDraft = useCallback(async () => {
    skipSaveRef.current = true;
    try {
      await deleteFormDraft(formKey);
    } catch {
      /* ignore */
    }
  }, [formKey]);

  return { clearDraft, ready };
}
