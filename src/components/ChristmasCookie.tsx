import { motion } from "framer-motion";

interface ChristmasCookieProps {
  name: string;
  isVisible: boolean;
}

const ChristmasCookie = ({ name, isVisible }: ChristmasCookieProps) => {
  // Generate random positions for chocolate chips
  const chips = [
    { top: "18%", left: "25%", size: 14 },
    { top: "22%", left: "60%", size: 12 },
    { top: "35%", left: "15%", size: 10 },
    { top: "40%", left: "75%", size: 13 },
    { top: "55%", left: "30%", size: 11 },
    { top: "52%", left: "65%", size: 14 },
    { top: "68%", left: "20%", size: 12 },
    { top: "72%", left: "55%", size: 10 },
    { top: "30%", left: "45%", size: 9 },
    { top: "62%", left: "42%", size: 11 },
  ];

  if (!isVisible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative w-64 h-64 md:w-80 md:h-80"
    >
      {/* Cookie base with texture */}
      <div 
        className="absolute inset-0 rounded-full shadow-warm"
        style={{
          background: `
            radial-gradient(ellipse at 30% 30%, hsl(35 45% 65%) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 70%, hsl(30 40% 50%) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, hsl(33 42% 58%) 0%, hsl(30 38% 52%) 100%)
          `,
          boxShadow: `
            inset 0 -8px 20px hsl(30 40% 40% / 0.3),
            inset 0 4px 10px hsl(40 50% 75% / 0.4),
            0 8px 30px hsl(30 40% 30% / 0.3)
          `,
        }}
      >
        {/* Cookie texture overlay */}
        <div 
          className="absolute inset-0 rounded-full opacity-30"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
        
        {/* Subtle cracks/lines for texture */}
        <div className="absolute inset-4 rounded-full opacity-10 border-2 border-dashed border-amber-900" />
      </div>

      {/* Chocolate chips */}
      {chips.map((chip, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            delay: 0.3 + index * 0.05, 
            duration: 0.4,
          }}
          className="absolute rounded-full"
          style={{
            top: chip.top,
            left: chip.left,
            width: chip.size,
            height: chip.size * 0.7,
            background: `linear-gradient(135deg, hsl(25 60% 25%) 0%, hsl(20 50% 15%) 100%)`,
            boxShadow: `
              inset 0 -2px 4px hsl(20 50% 10% / 0.5),
              inset 0 1px 2px hsl(30 40% 40% / 0.3),
              0 2px 4px hsl(20 50% 10% / 0.3)
            `,
            transform: `rotate(${Math.random() * 30 - 15}deg)`,
          }}
        />
      ))}

      {/* Icing name text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="absolute inset-0 flex items-center justify-center"
      >
        <motion.span
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          className="font-script text-3xl md:text-4xl text-center px-8"
          style={{
            color: "hsl(0 0% 98%)",
            textShadow: `
              0 2px 4px hsl(0 0% 0% / 0.2),
              0 0 8px hsl(0 0% 100% / 0.5),
              1px 1px 0 hsl(350 20% 90%),
              -1px -1px 0 hsl(350 20% 85%)
            `,
            letterSpacing: "0.05em",
          }}
        >
          {name}
        </motion.span>
      </motion.div>

      {/* Subtle glow effect */}
      <div 
        className="absolute -inset-4 rounded-full opacity-20 blur-xl -z-10"
        style={{
          background: `radial-gradient(circle, hsl(35 60% 60%) 0%, transparent 70%)`,
        }}
      />
    </motion.div>
  );
};

export default ChristmasCookie;
