// src/hooks/useQuoteTicker.js
import { useEffect, useState } from "react";

const useQuoteTicker = (isActive, totalQuotes, interval = 4000) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!isActive || !totalQuotes) return undefined;
    const ticker = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalQuotes);
    }, interval);
    return () => clearInterval(ticker);
  }, [isActive, interval, totalQuotes]);

  useEffect(() => {
    if (!isActive) setIndex(0);
  }, [isActive]);

  return index;
};

export default useQuoteTicker;