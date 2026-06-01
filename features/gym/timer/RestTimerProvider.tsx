"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";
import { restCompleteFeedback } from "../feedback";

interface RestTimerState {
  active: boolean;
  paused: boolean;
  totalSeconds: number;
  remainingSeconds: number;
  label: string;
}

interface RestTimerContextValue extends RestTimerState {
  start: (seconds: number, label?: string) => void;
  pause: () => void;
  resume: () => void;
  skip: () => void;
  addSeconds: (delta: number) => void;
}

const RestTimerContext = createContext<RestTimerContextValue | null>(null);

export function RestTimerProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<RestTimerState>({
    active: false,
    paused: false,
    totalSeconds: 0,
    remainingSeconds: 0,
    label: "",
  });

  // Absolute end timestamp (ms). Survives re-renders and tab backgrounding.
  const endAtRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const stopLoop = useCallback(() => {
    if (rafRef.current != null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    if (endAtRef.current == null) return;
    const remainingMs = endAtRef.current - Date.now();
    const remaining = Math.max(0, Math.ceil(remainingMs / 1000));

    setState((prev) => (prev.remainingSeconds === remaining ? prev : { ...prev, remainingSeconds: remaining }));

    if (remainingMs <= 0) {
      if (!firedRef.current) {
        firedRef.current = true;
        restCompleteFeedback();
      }
      stopLoop();
      setState((prev) => ({ ...prev, active: false, paused: false, remainingSeconds: 0 }));
      endAtRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [stopLoop]);

  const start = useCallback(
    (seconds: number, label = "Rest") => {
      stopLoop();
      firedRef.current = false;
      endAtRef.current = Date.now() + seconds * 1000;
      setState({
        active: true,
        paused: false,
        totalSeconds: seconds,
        remainingSeconds: seconds,
        label,
      });
      rafRef.current = requestAnimationFrame(tick);
    },
    [stopLoop, tick],
  );

  const pause = useCallback(() => {
    if (endAtRef.current == null) return;
    stopLoop();
    const remaining = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
    endAtRef.current = null;
    setState((prev) => ({ ...prev, paused: true, remainingSeconds: remaining }));
  }, [stopLoop]);

  const resume = useCallback(() => {
    setState((prev) => {
      if (!prev.paused) return prev;
      endAtRef.current = Date.now() + prev.remainingSeconds * 1000;
      rafRef.current = requestAnimationFrame(tick);
      return { ...prev, paused: false };
    });
  }, [tick]);

  const skip = useCallback(() => {
    stopLoop();
    endAtRef.current = null;
    firedRef.current = true;
    setState((prev) => ({ ...prev, active: false, paused: false, remainingSeconds: 0 }));
  }, [stopLoop]);

  const addSeconds = useCallback((delta: number) => {
    setState((prev) => {
      if (!prev.active) return prev;
      const newRemaining = Math.max(1, prev.remainingSeconds + delta);
      if (!prev.paused && endAtRef.current != null) {
        endAtRef.current = Date.now() + newRemaining * 1000;
      }
      return {
        ...prev,
        remainingSeconds: newRemaining,
        totalSeconds: Math.max(prev.totalSeconds, newRemaining),
      };
    });
  }, []);

  // Recompute immediately when tab regains focus (rAF pauses in background).
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && state.active && !state.paused) {
        stopLoop();
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [state.active, state.paused, stopLoop, tick]);

  useEffect(() => () => stopLoop(), [stopLoop]);

  return (
    <RestTimerContext.Provider value={{ ...state, start, pause, resume, skip, addSeconds }}>
      {children}
    </RestTimerContext.Provider>
  );
}

export function useRestTimer(): RestTimerContextValue {
  const ctx = useContext(RestTimerContext);
  if (!ctx) {
    throw new Error("useRestTimer must be used within RestTimerProvider");
  }
  return ctx;
}
