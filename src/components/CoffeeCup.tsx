import { motion } from "framer-motion";

interface CoffeeCupProps {
  state: "idle" | "pouring" | "served";
}

const CoffeeCup = ({ state }: CoffeeCupProps) => {
  const showCoffee = state === "pouring" || state === "served";
  const showSteam = state === "served";

  return (
    <div className="relative w-64 h-72 mx-auto">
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
