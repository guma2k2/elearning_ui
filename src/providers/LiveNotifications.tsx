"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { listenToNotifications } from "@/services/notificationStream";
import {
  LEARNING_QUESTIONS_QUERY_KEY,
  NOTIFICATIONS_QUERY_KEY,
  TEACH_QUESTIONS_QUERY_KEY,
} from "@/utils/constants";

const QUESTION_TYPES: readonly string[] = ["NEW_QUESTION", "NEW_ANSWER"];

/** Keeps the bell and the open questions up to date, also on pages without the bell. */
export function LiveNotifications() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let connection: AbortController | undefined;

    const reloadNotifications = () =>
      void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

    const handleType = (type: string) => {
      reloadNotifications();
      if (!QUESTION_TYPES.includes(type)) return;
      [LEARNING_QUESTIONS_QUERY_KEY, TEACH_QUESTIONS_QUERY_KEY].forEach(
        (queryKey) => void queryClient.invalidateQueries({ queryKey })
      );
    };

    // Browsers allow 6 connections to a website over HTTP/1.1. With a stream in every
    // hidden tab, a few tabs would block all others.
    const listenWhileVisible = () => {
      connection?.abort();
      if (document.visibilityState !== "visible") return;
      connection = new AbortController();
      void listenToNotifications(
        { onConnected: reloadNotifications, onType: handleType },
        connection.signal
      );
    };

    listenWhileVisible();
    document.addEventListener("visibilitychange", listenWhileVisible);
    return () => {
      document.removeEventListener("visibilitychange", listenWhileVisible);
      connection?.abort();
    };
  }, [queryClient]);

  return null;
}
