import { useEffect, useRef, useState } from 'react';

type TimerProps = { onElapsed: () => void; seconds: number };

export function Timer(props: TimerProps) {
  return <Countdown key={props.seconds} {...props} />;
}

function Countdown({ onElapsed, seconds }: TimerProps) {
  const [leftSeconds, setLeftSeconds] = useState(seconds);
  const callback = useRef(onElapsed);
  const finished = useRef(false);

  useEffect(() => {
    callback.current = onElapsed;
  }, [onElapsed]);

  useEffect(() => {
    if (leftSeconds <= 0) {
      if (!finished.current) {
        finished.current = true;
        callback.current();
      }
      return;
    }

    const timeout = setTimeout(() => setLeftSeconds(previous => previous - 1), 1000);
    return () => clearTimeout(timeout);
  }, [leftSeconds]);

  return <>{leftSeconds} seconds</>;
}
