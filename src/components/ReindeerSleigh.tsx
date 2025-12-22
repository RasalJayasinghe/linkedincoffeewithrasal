import { motion, useReducedMotion } from "framer-motion";
import sleighSvg from "@/assets/reindeer-sleigh.svg";

interface ReindeerSleighProps {
  size?: "default" | "large";
}

const ReindeerSleigh = ({ size = "default" }: ReindeerSleighProps) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return null;
  }

  const sizeClasses = size === "large" 
    ? "w-28 h-auto md:w-40" 
    : "w-20 h-auto md:w-28";

  return (
    <div 
      className="fixed top-4 md:top-8 left-0 right-0 pointer-events-none overflow-hidden z-5"
      aria-hidden="true"
    >
      <motion.div
        className="relative"
        initial={{ x: "-15vw", y: 0 }}
        animate={{ 
          x: ["calc(-15vw)", "calc(115vw)"],
          y: [0, -8, 0, 6, 0],
        }}
        transition={{
          x: {
            duration: 20,
            repeat: Infinity,
            ease: "linear",
            repeatDelay: 8,
          },
          y: {
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          },
        }}
      >
        <motion.img
          src={sleighSvg}
          alt=""
          className={`${sizeClasses} opacity-70`}
          style={{
            filter: "drop-shadow(0 4px 12px hsl(220 30% 10% / 0.5))",
          }}
          animate={{
            rotate: [-2, 2, -2],
          }}
          transition={{
            rotate: {
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        />
      </motion.div>
    </div>
  );
};

export default ReindeerSleigh;
