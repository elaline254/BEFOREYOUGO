"use client";

type ClockListener = () => void;

let currentTime = 0;
let clockInterval: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<ClockListener>();

export function getClientTimeSnapshot(): number {
  return currentTime;
}

export function getServerTimeSnapshot(): number {
  // Keep server rendering and initial client hydration deterministic.
  return 0;
}

export function subscribeToClientClock(listener: ClockListener): () => void {
  listeners.add(listener);

  if (clockInterval === null) {
    currentTime = Date.now();
    clockInterval = setInterval(() => {
      currentTime = Date.now();
      listeners.forEach((subscriber) => subscriber());
    }, 60_000);
  }

  return () => {
    listeners.delete(listener);

    if (listeners.size === 0 && clockInterval !== null) {
      clearInterval(clockInterval);
      clockInterval = null;
    }
  };
}
