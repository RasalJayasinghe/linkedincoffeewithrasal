import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Snowflake {
  id: number;
  x: number;
  size: number;
  fallDuration: number;
  swayDuration: number;
  delay: number;
  opacity: number;
  swayAmount: number;
  blur: number;
}

const SnowParticles = () => {
  const prefersReducedMotion = useReducedMotion();
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    // Generate snowflakes with varied properties for depth
    const flakes: Snowflake[] = Array.from({ length: 45 }, (_, i) => {
      const depth = Math.random(); // 0 = far, 1 = near
      return {
        id: i,
        x: Math.random() * 100,
        size: 2 + depth * 4, // far flakes smaller, near flakes larger
        fallDuration: 25 - depth * 12, // far flakes slower, near flakes faster
        swayDuration: 3 + Math.random() * 4, // varied sway speeds
        delay: Math.random() * 15,
        opacity: 0.1 + depth * 0.2, // far flakes dimmer
        swayAmount: 20 + Math.random() * 40, // horizontal drift amount
        blur: 0.5 + (1 - depth) * 1, // far flakes more blurred
      };
    });
    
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
            filter: `blur(${flake.blur}px)`,
          }}
          initial={{ y: -20, x: 0 }}
          animate={{
            y: ["0vh", "105vh"],
            x: [-flake.swayAmount / 2, flake.swayAmount / 2, -flake.swayAmount / 2],
          }}
          transition={{
            y: {
              duration: flake.fallDuration,
              repeat: Infinity,
              ease: "linear",
              delay: flake.delay,
            },
            x: {
              duration: flake.swayDuration,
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
