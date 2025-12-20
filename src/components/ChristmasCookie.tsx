import { motion, useReducedMotion } from "framer-motion";
import type { Easing } from "framer-motion";

interface ChristmasCookieProps {
  name: string;
  isVisible: boolean;
}

const ChristmasCookie = ({ name, isVisible }: ChristmasCookieProps) => {
  const prefersReducedMotion = useReducedMotion();
  
  // Aesthetically placed chocolate chips (not random)
  const chips = [
    // Top arc
    { top: "14%", left: "35%", size: 13, rotation: -8, floatDelay: 0 },
    { top: "16%", left: "58%", size: 11, rotation: 12, floatDelay: 0.5 },
    // Upper middle
    { top: "24%", left: "22%", size: 12, rotation: -15, floatDelay: 1 },
    { top: "26%", left: "72%", size: 14, rotation: 5, floatDelay: 1.5 },
    // Middle band (avoiding center for name)
    { top: "38%", left: "12%", size: 10, rotation: 20, floatDelay: 0.3 },
    { top: "42%", left: "82%", size: 11, rotation: -10, floatDelay: 0.8 },
    // Lower middle
    { top: "58%", left: "18%", size: 13, rotation: 8, floatDelay: 1.3 },
    { top: "56%", left: "78%", size: 12, rotation: -18, floatDelay: 0.2 },
    // Lower arc
    { top: "68%", left: "28%", size: 11, rotation: 15, floatDelay: 0.7 },
    { top: "70%", left: "65%", size: 14, rotation: -5, floatDelay: 1.2 },
    // Bottom
    { top: "78%", left: "42%", size: 10, rotation: -12, floatDelay: 0.4 },
    { top: "80%", left: "55%", size: 12, rotation: 22, floatDelay: 0.9 },
  ];

  if (!isVisible) return null;

  // Easing as proper tuple type
  const smoothEase: Easing = [0.25, 0.46, 0.45, 0.94];

  return (
    <motion.div
      initial={{ 
        opacity: 0, 
        scale: prefersReducedMotion ? 1 : 0.98, 
        y: prefersReducedMotion ? 0 : 8 
      }}
      animate={{ 
        opacity: 1, 
        scale: 1, 
        y: 0
      }}
      transition={{ 
        duration: prefersReducedMotion ? 0.2 : 0.45,
        ease: smoothEase
      }}
      className="relative w-72 h-72 md:w-96 md:h-96"
    >
      {/* Outer glow */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="absolute -inset-8 rounded-full blur-2xl -z-10"
        style={{
          background: `radial-gradient(circle, hsl(35 55% 55% / 0.5) 0%, transparent 70%)`,
        }}
      />

      {/* Cookie base with realistic gradient */}
      <div 
        className="absolute inset-0 rounded-full"
        style={{
          background: `
            radial-gradient(ellipse 120% 120% at 35% 25%, hsl(38 48% 68%) 0%, transparent 45%),
            radial-gradient(ellipse 100% 100% at 65% 75%, hsl(28 42% 48%) 0%, transparent 40%),
            radial-gradient(ellipse 80% 80% at 25% 70%, hsl(32 38% 52%) 0%, transparent 35%),
            radial-gradient(circle at 50% 50%, hsl(35 45% 60%) 0%, hsl(30 40% 52%) 50%, hsl(28 38% 46%) 100%)
          `,
          boxShadow: `
            inset 0 -12px 30px hsl(28 45% 35% / 0.4),
            inset 0 6px 15px hsl(42 55% 78% / 0.35),
            inset 4px 0 12px hsl(35 40% 65% / 0.2),
            inset -4px 0 12px hsl(28 35% 45% / 0.2),
            0 12px 40px hsl(28 45% 25% / 0.35),
            0 4px 15px hsl(28 40% 30% / 0.25)
          `,
        }}
      >
        {/* Grain/noise texture overlay */}
        <div 
          className="absolute inset-0 rounded-full opacity-[0.15] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
        
        {/* Subtle edge definition */}
        <div 
          className="absolute inset-1 rounded-full opacity-20"
          style={{
            background: `radial-gradient(circle at 30% 30%, hsl(40 50% 80%) 0%, transparent 50%)`,
          }}
        />
        
        {/* Cookie surface texture - subtle bumps */}
        <div 
          className="absolute inset-3 rounded-full opacity-10"
          style={{
            background: `
              radial-gradient(circle at 20% 30%, hsl(35 40% 70%) 0%, transparent 8%),
              radial-gradient(circle at 75% 25%, hsl(30 35% 55%) 0%, transparent 6%),
              radial-gradient(circle at 60% 70%, hsl(35 40% 65%) 0%, transparent 7%),
              radial-gradient(circle at 30% 65%, hsl(32 38% 60%) 0%, transparent 5%)
            `,
          }}
        />
      </div>

      {/* Chocolate chips with gentle floating */}
      {chips.map((chip, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            delay: prefersReducedMotion ? 0 : 0.3 + index * 0.03,
            duration: prefersReducedMotion ? 0.1 : 0.3,
            ease: "easeOut" as const
          }}
          className="absolute"
          style={{
            top: chip.top,
            left: chip.left,
          }}
        >
          <motion.div
            animate={prefersReducedMotion ? {} : {
              y: [0, -2, 0, 2, 0],
            }}
            transition={{
              delay: chip.floatDelay,
              duration: 5 + chip.floatDelay,
              repeat: Infinity,
              ease: "easeInOut" as const
            }}
            style={{
              width: chip.size,
              height: chip.size * 0.65,
              borderRadius: "45%",
              background: `linear-gradient(145deg, hsl(22 55% 28%) 0%, hsl(18 50% 18%) 50%, hsl(15 45% 12%) 100%)`,
              boxShadow: `
                inset 0 -2px 3px hsl(15 40% 8% / 0.6),
                inset 0 1px 2px hsl(28 45% 38% / 0.4),
                0 2px 4px hsl(15 45% 10% / 0.4),
                0 1px 2px hsl(15 40% 8% / 0.3)
              `,
              transform: `rotate(${chip.rotation}deg)`,
            }}
          />
        </motion.div>
      ))}

      {/* Piped frosting name with write-on effect */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: prefersReducedMotion ? 0.2 : 0.5, duration: 0.3 }}
        className="absolute inset-0 flex items-center justify-center overflow-hidden"
      >
        <div className="relative">
          {/* Mask container for write-on effect */}
          <motion.div
            initial={{ clipPath: prefersReducedMotion ? "inset(0)" : "inset(0 100% 0 0)" }}
            animate={{ clipPath: "inset(0 0% 0 0)" }}
            transition={{ 
              delay: prefersReducedMotion ? 0 : 0.6, 
              duration: prefersReducedMotion ? 0.1 : 0.7,
              ease: smoothEase
            }}
          >
            <span
              className="font-script text-4xl md:text-5xl text-center px-6 leading-tight block whitespace-nowrap"
              style={{
                color: "hsl(45 30% 96%)",
                textShadow: `
                  0 3px 6px hsl(25 30% 30% / 0.35),
                  0 1px 0 hsl(40 25% 88%),
                  1px 2px 0 hsl(35 20% 82%),
                  -1px 1px 0 hsl(40 20% 90%),
                  0 0 12px hsl(45 30% 98% / 0.4)
                `,
                letterSpacing: "0.02em",
                WebkitTextStroke: "0.5px hsl(35 20% 85%)",
                paintOrder: "stroke fill",
              }}
            >
              {name}
            </span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ChristmasCookie;
