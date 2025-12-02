// src/hooks/useQuoteTicker.js
import { useEffect, useState } from "react";

const useQuoteTicker = (isActive, totalQuotes, interval = 4000) => {
  const [index, setIndex] = useState(0);

  // Spin the quote carousel only while the loader is visible.
  useEffect(() => {
    if (!isActive || !totalQuotes) return undefined;
    const ticker = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalQuotes);
    }, interval);
    return () => clearInterval(ticker);
  }, [isActive, interval, totalQuotes]);

  // Snap back to the first quote after every run.
  useEffect(() => {
    if (!isActive) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIndex(0);
    }
  }, [isActive]);

  return index;
};

export default useQuoteTicker;