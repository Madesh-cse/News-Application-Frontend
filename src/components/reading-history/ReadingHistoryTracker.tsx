
"use client";

import { useEffect, useRef } from "react";
import { useAuthStore } from "@/store/auth.store";
import { recordReadingHistory } from "@/services/reading-history.service";

interface ReadingHistoryTrackerProps {
  articleId: string;
}

export default function ReadingHistoryTracker({
  articleId,
}: ReadingHistoryTrackerProps) {
  const { accessToken, isAuthenticated, isInitialized } = useAuthStore();
  const recordedArticleId = useRef<string | null>(null);

  useEffect(() => {
    if (!isInitialized || !isAuthenticated || !accessToken) {
      return;
    }

    if (recordedArticleId.current === articleId) {
      return;
    }

    // Prevent duplicate requests during React Strict Mode.
    recordedArticleId.current = articleId;

    recordReadingHistory(accessToken, articleId).catch((error) => {
      console.error("Failed to record reading history:", error);
      recordedArticleId.current = null;
    });
  }, [articleId, accessToken, isAuthenticated, isInitialized]);

  return null;
}
