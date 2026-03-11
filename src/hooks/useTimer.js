import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Custom hook for countdown timer
 * @param {number} initialTime - Initial time in seconds
 * @param {boolean} autoStart - Whether to start immediately
 * @param {function} onComplete - Callback when timer reaches 0
 */
export function useTimer(initialTime, autoStart = false, onComplete = null) {
  const [timeLeft, setTimeLeft] = useState(initialTime);
  const [isRunning, setIsRunning] = useState(autoStart);
  const intervalRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  // Update callback ref when it changes
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Timer logic
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (timeLeft <= 0 && onCompleteRef.current) {
        onCompleteRef.current();
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  const reset = useCallback(
    (newTime = initialTime) => {
      setTimeLeft(newTime);
      setIsRunning(false);
    },
    [initialTime],
  );

  const restart = useCallback(
    (newTime = initialTime) => {
      setTimeLeft(newTime);
      setIsRunning(true);
    },
    [initialTime],
  );

  return {
    timeLeft,
    isRunning,
    start,
    pause,
    reset,
    restart,
    percentage: (timeLeft / initialTime) * 100,
  };
}

export default useTimer;
