import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Snowflake {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const SnowParticles = () => {
  const prefersReducedMotion = useReducedMotion();
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    // Don't render snow if reduced motion is preferred
    if (prefersReducedMotion) return;

    // Generate snowflakes
    const flakes: Snowflake[] = Array.from({ length: 35 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 3 + 2,
      duration: Math.random() * 15 + 20,
      delay: Math.random() * 10,
      opacity: Math.random() * 0.25 + 0.08,
    }));
    
    setSnowflakes(flakes);
  }, [prefersReducedMotion]);

  if (prefersReducedMotion || snowflakes.length === 0) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 pointer-events-none overflow-hidden z-0"
      aria-hidden="true"
    >
      {snowflakes.map((flake) => (
        <motion.div
          key={flake.id}
          className="absolute rounded-full bg-white"
          style={{
            left: `${flake.x}%`,
            width: flake.size,
            height: flake.size,
            opacity: flake.opacity,
            filter: "blur(0.5px)",
          }}
          initial={{ y: -20 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [0, Math.sin(flake.id) * 30, 0],
          }}
          transition={{
            y: {
              duration: flake.duration,
              repeat: Infinity,
              ease: "linear",
              delay: flake.delay,
            },
            x: {
              duration: flake.duration / 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: flake.delay,
            },
          }}
        />
      ))}
    </div>
  );
};

export default SnowParticles;
