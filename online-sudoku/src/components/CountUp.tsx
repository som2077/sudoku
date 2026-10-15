"use client";

import { useEffect, useRef, useState } from "react";

export interface CountUpProps {
  to: number;
  from?: number;
  duration?: number;
  className?: string;
  delay?: number;
  separator?: string;
  direction?: "up" | "down";
  startWhen?: boolean;
}

export default function CountUp({
  to,
  from = 0,
  duration = 1,
  className = "",
  delay = 0,
  separator = ",",
  direction = "up",
  startWhen = true,
}: CountUpProps) {
  const [count, setCount] = useState(from);
  const ref = useRef<HTMLSpanElement>(null);
  const prevToRef = useRef(from);

  useEffect(() => {
    if (!startWhen) return;

    let startVal = prevToRef.current;
    if (direction === "down" && startVal <= to) {
      startVal = Math.max(from, to + 100);
    }
    const endVal = to;
    prevToRef.current = to;

    let startTime: number | null = null;
    let animationFrameId: number;

    const timeoutId = setTimeout(() => {
      const step = (timestamp: number) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
        // Cubic ease-out
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentVal = Math.round(startVal + (endVal - startVal) * easeOut);
        setCount(currentVal);

        if (progress < 1) {
          animationFrameId = requestAnimationFrame(step);
        } else {
          setCount(endVal);
        }
      };
      animationFrameId = requestAnimationFrame(step);
    }, delay * 1000);

    return () => {
      clearTimeout(timeoutId);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [to, from, duration, delay, direction, startWhen]);

  const formatNumber = (num: number) => {
    if (!separator) return num.toString();
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, separator);
  };

  return (
    <span ref={ref} className={className}>
      {formatNumber(count)}
    </span>
  );
}
