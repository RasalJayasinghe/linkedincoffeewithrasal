import { motion } from "framer-motion";

interface CoffeeCupProps {
  state: "idle" | "pouring" | "served";
}

const CoffeeCup = ({ state }: CoffeeCupProps) => {
  const showCoffee = state === "pouring" || state === "served";
  const showSteam = state === "served";
  const showProgressRing = state === "pouring";
  const showSparkles = state === "served";

  return (
    <div className="relative w-64 h-72 mx-auto">
      {/* Progress ring during pouring */}
      {showProgressRing && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg className="w-72 h-72 -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-border/30"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              className="text-accent"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, ease: "easeInOut" }}
              style={{
                strokeDasharray: "283",
                strokeDashoffset: "0",
              }}
            />
          </svg>
        </div>
      )}

      {/* Sparkle effects when served */}
      {showSparkles && (
        <>
          {[...Array(8)].map((_, i) => {
            const angle = (i * 45) * (Math.PI / 180);
            const radius = 100 + Math.random() * 30;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            return (
              <motion.div
                key={i}
                className="absolute left-1/2 top-1/2 pointer-events-none"
                initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  x: x,
                  y: y - 20,
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.1,
                  ease: "easeOut",
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" className="text-warm-glow">
                  <motion.path
                    d="M12 0L14.59 9.41L24 12L14.59 14.59L12 24L9.41 14.59L0 12L9.41 9.41L12 0Z"
                    fill="currentColor"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  />
                </svg>
              </motion.div>
            );
          })}
        </>
      )}

      {/* Background glow when served */}
      {showSteam && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 -z-10 bg-warm-glow/20 rounded-full blur-3xl animate-warm-pulse"
        />
      )}

      {/* Steam particles */}
      {showSteam && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-16 pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 0 }}
              animate={{ opacity: [0, 0.6, 0], y: -40 }}
              transition={{
                duration: 2.5,
                delay: i * 0.4,
                repeat: Infinity,
                ease: "easeOut",
              }}
              className="absolute w-3 h-8 rounded-full bg-gradient-to-t from-steam/40 to-transparent"
              style={{
                left: `${20 + i * 15}%`,
                filter: "blur(2px)",
              }}
            />
          ))}
        </div>
      )}

      {/* Cup */}
      <svg
        viewBox="0 0 200 220"
        className="w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Cup shadow */}
        <ellipse
          cx="85"
          cy="210"
          rx="65"
          ry="8"
          className="fill-foreground/5"
        />

        {/* Saucer */}
        <ellipse
          cx="85"
          cy="195"
          rx="75"
          ry="12"
          className="fill-cream"
        />
        <ellipse
          cx="85"
          cy="192"
          rx="70"
          ry="10"
          className="fill-secondary"
        />

        {/* Cup body */}
        <path
          d="M 30 70 L 40 180 Q 85 195 130 180 L 140 70 Q 85 80 30 70"
          className="fill-cream"
        />
        
        {/* Cup inner shadow */}
        <path
          d="M 35 75 L 43 175 Q 85 188 127 175 L 135 75 Q 85 84 35 75"
          className="fill-secondary/80"
        />

        {/* Coffee liquid */}
        {showCoffee && (
          <motion.g
            initial={{ clipPath: "inset(100% 0 0 0)" }}
            animate={{ clipPath: "inset(0% 0 0 0)" }}
            transition={{ duration: 1.8, ease: "easeOut" }}
          >
            <path
              d="M 38 80 L 45 170 Q 85 182 125 170 L 132 80 Q 85 88 38 80"
              className="fill-coffee-dark"
            />
            {/* Coffee surface shine */}
            <ellipse
              cx="85"
              cy="82"
              rx="45"
              ry="6"
              className="fill-coffee-medium"
            />
            {/* Crema highlight */}
            <ellipse
              cx="75"
              cy="82"
              rx="20"
              ry="3"
              className="fill-coffee-light/30"
            />
          </motion.g>
        )}

        {/* Cup rim highlight */}
        <ellipse
          cx="85"
          cy="70"
          rx="55"
          ry="8"
          className="fill-cream"
        />
        <ellipse
          cx="85"
          cy="68"
          rx="52"
          ry="6"
          className="fill-secondary"
        />

        {/* Handle */}
        <path
          d="M 140 90 Q 175 95 180 130 Q 180 165 145 165"
          fill="none"
          strokeWidth="12"
          strokeLinecap="round"
          className="stroke-cream"
        />
        <path
          d="M 140 95 Q 170 100 173 130 Q 173 158 145 160"
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          className="stroke-secondary/60"
        />
      </svg>

      {/* Floating animation wrapper */}
      {state === "served" && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
    </div>
  );
};

export default CoffeeCup;
