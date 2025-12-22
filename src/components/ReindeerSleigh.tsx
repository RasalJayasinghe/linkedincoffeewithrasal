import { useReducedMotion } from "framer-motion";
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
    ? "w-40 h-auto md:w-64" 
    : "w-28 h-auto md:w-44";

  return (
    <div 
      className="fixed top-0 left-0 right-0 pointer-events-none overflow-hidden z-5"
      aria-hidden="true"
    >
      <img
        src={sleighSvg}
        alt=""
        className={`${sizeClasses} absolute top-[4vh] md:top-[6vh] animate-sleigh-ride`}
        style={{
          filter: "drop-shadow(0 4px 16px hsl(270 40% 15% / 0.6))",
        }}
      />
    </div>
  );
};

export default ReindeerSleigh;
