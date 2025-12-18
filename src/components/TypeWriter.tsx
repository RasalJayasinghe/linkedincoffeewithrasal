import { useState, useEffect } from "react";
import { motion } from "framer-motion";

interface TypeWriterProps {
  text: string;
  className?: string;
  delay?: number;
  speed?: number;
}

const TypeWriter = ({ text, className = "", delay = 0, speed = 40 }: TypeWriterProps) => {
  const [displayedText, setDisplayedText] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimeout = setTimeout(() => {
      setStarted(true);
    }, delay);

    return () => clearTimeout(startTimeout);
  }, [delay]);

  useEffect(() => {
    if (!started) return;

    let currentIndex = 0;
    const interval = setInterval(() => {
      if (currentIndex <= text.length) {
        setDisplayedText(text.slice(0, currentIndex));
        currentIndex++;
      } else {
        clearInterval(interval);
      }
    }, speed);

    return () => clearInterval(interval);
  }, [started, text, speed]);

  if (!started) {
    return <p className={className}>&nbsp;</p>;
  }

  return (
    <motion.p 
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {displayedText}
      {displayedText.length < text.length && (
        <span className="inline-block w-0.5 h-5 bg-accent ml-0.5 animate-pulse" />
      )}
    </motion.p>
  );
};

export default TypeWriter;
