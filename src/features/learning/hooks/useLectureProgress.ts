import { useEffect, useEffectEvent, useRef } from "react";
import { useUpdateLecture } from "@/features/learning/api/learningApi";
import { saveLectureProgress } from "@/services/lectureProgress";
import type { LearningLecturePost, LearnLecture } from "@/types/learning";

const SAVE_INTERVAL_MS = 30_000;

/** Saves the position in a video. The API works out from it how much was watched. */
export function useLectureProgress(
  slug: string,
  lecture: LearnLecture,
  enabled: boolean
) {
  const updateLecture = useUpdateLecture(slug);
  // Null until the video is at its saved position. Saving earlier would erase it.
  const positionRef = useRef<{ second: number; ended: boolean } | null>(null);
  const lastSentSecondRef = useRef<number | null>(lecture.watchingSecond);
  const lastSentAtRef = useRef(0);
  const isSendingRef = useRef(false);
  const waitingRef = useRef<LearningLecturePost | null>(null);

  const send = async (payload: LearningLecturePost, keepalive: boolean) => {
    try {
      const { finished } = await saveLectureProgress(payload, { keepalive });
      if (finished) {
        updateLecture(lecture.id, { finished });
      }
    } catch {
      // Not shown to the student: the next save sends the newer position.
      lastSentSecondRef.current = null;
    }
  };

  // The API counts the time since the previous save. Sending old positions late
  // would use up that time, so only the newest one waits.
  const sendWaiting = async () => {
    if (isSendingRef.current) return;
    isSendingRef.current = true;
    while (waitingRef.current) {
      const payload = waitingRef.current;
      waitingRef.current = null;
      await send(payload, false);
    }
    isSendingRef.current = false;
  };

  const save = ({ isStart = false, isClosing = false } = {}) => {
    const position = positionRef.current;
    if (!enabled || !position) return;
    // Rounded up at the end, like the duration, or short videos never finish.
    const watchingSecond = position.ended
      ? Math.ceil(position.second)
      : Math.floor(position.second);
    if (!isStart && watchingSecond === lastSentSecondRef.current) return;

    const payload = {
      lectureId: lecture.id,
      watchingSecond,
      // Only used for an old video whose duration is unknown.
      finished: position.ended,
    };
    lastSentSecondRef.current = watchingSecond;
    lastSentAtRef.current = Date.now();
    updateLecture(lecture.id, { watchingSecond });

    if (isClosing) {
      waitingRef.current = null;
      void send(payload, true);
      return;
    }
    waitingRef.current = payload;
    void sendWaiting();
  };

  const track = (video: HTMLVideoElement) => {
    positionRef.current = { second: video.currentTime, ended: video.ended };
  };

  const saveRegularly = () => {
    if (Date.now() - lastSentAtRef.current >= SAVE_INTERVAL_MS) {
      save();
    }
  };

  const saveOnHide = useEffectEvent(() => {
    if (document.visibilityState === "hidden") {
      save({ isClosing: true });
    }
  });
  const saveOnLeave = useEffectEvent(() => save());

  useEffect(() => {
    document.addEventListener("visibilitychange", saveOnHide);
    return () => {
      document.removeEventListener("visibilitychange", saveOnHide);
      saveOnLeave();
    };
  }, []);

  return { track, save, saveRegularly };
}
