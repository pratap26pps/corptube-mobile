import { useEffect, useState } from "react";

export function useOtpTimer(initialSeconds = 60) {
  const [secondsLeft, setSecondsLeft] = useState(0);

  function start(seconds = initialSeconds) {
    setSecondsLeft(seconds);
  }

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft]);

  return {
    secondsLeft,
    canResend: secondsLeft === 0,
    start,
    label:
      secondsLeft > 0 ? `Resend in ${secondsLeft}s` : "Resend code",
  };
}
