"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface CountdownTimerProps {
  timeRemaining: number;
  maxTime: number;
  isRunning: boolean;
  onTick: (newTime: number) => void;
  onComplete: () => void;
}

export function CountdownTimer({
  timeRemaining,
  maxTime,
  isRunning,
  onTick,
  onComplete,
}: CountdownTimerProps) {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const pausedTimeRef = useRef<number>(timeRemaining);

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now();
      pausedTimeRef.current = timeRemaining;

      intervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        const newTime = Math.max(0, pausedTimeRef.current - elapsed);
        
        onTick(Math.ceil(newTime));

        if (newTime <= 0) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          onComplete();
        }
      }, 100);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, onTick, onComplete, timeRemaining]);

  const percentage = (timeRemaining / maxTime) * 100;
  const isUrgent = timeRemaining <= 3;
  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-20 h-20">
      {/* Background circle */}
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          className="text-secondary"
        />
        {/* Progress circle */}
        <circle
          cx="50"
          cy="50"
          r="45"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={cn(
            "transition-all duration-100",
            isUrgent ? "text-destructive" : "text-primary"
          )}
        />
      </svg>
      {/* Time display */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={cn(
            "text-2xl font-bold tabular-nums transition-colors",
            isUrgent && "text-destructive animate-pulse"
          )}
        >
          {timeRemaining}
        </span>
      </div>
    </div>
  );
}
