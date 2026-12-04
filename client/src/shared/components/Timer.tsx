import { useEffect, useState } from 'react';

type TimerProps = { onElapsed: () => void; seconds: number };

export function Timer(props: TimerProps) {
  return <Countdown key={props.seconds} {...props} />;
}

function Countdown({ onElapsed, seconds }: TimerProps) {
  const [leftSeconds, setLeftSeconds] = useState(seconds);

  useEffect(() => {
    let timeout: NodeJS.Timer | undefined;

    if (leftSeconds > 0) {
      timeout = setTimeout(() => {
        setLeftSeconds(leftSeconds => leftSeconds - 1);
      }, 1000);
    } else {
      onElapsed();
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout as NodeJS.Timeout);
      }
    };
  }, [leftSeconds, onElapsed]);

  return <>{leftSeconds} seconds</>;
}
