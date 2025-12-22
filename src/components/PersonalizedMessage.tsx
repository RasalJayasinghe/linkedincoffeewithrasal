import { motion } from "framer-motion";
import LinkedInShareButton from "./LinkedInShareButton";
import CoffeeCard from "./CoffeeCard";
import TypeWriter from "./TypeWriter";

interface PersonalizedMessageProps {
  name: string;
}

const PersonalizedMessage = ({ name }: PersonalizedMessageProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
      className="text-center space-y-8"
    >
      <div className="space-y-4">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-lg text-white/70 font-body"
        >
          Cheers,
        </motion.p>
        
        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-4xl md:text-5xl font-display font-semibold text-white"
          style={{ textShadow: "0 2px 20px hsl(270 50% 20% / 0.6)" }}
        >
          {name} <span className="inline-block animate-gentle-float">☕</span>
        </motion.h2>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="max-w-md mx-auto space-y-2"
      >
        <TypeWriter
          text="Thanks for being part of my LinkedIn journey this year."
          className="text-lg text-white font-body leading-relaxed"
          delay={1000}
          speed={30}
        />
        <TypeWriter
          text="This coffee is for every like, comment, and silent support."
          className="text-white/80 font-body"
          delay={2500}
          speed={25}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 4 }}
        className="pt-4 space-y-4"
      >
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <CoffeeCard name={name} />
          <LinkedInShareButton name={name} />
        </div>
        <p className="text-sm text-white/60">
          Download your personalized card, then share it on LinkedIn!
        </p>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 4.3 }}
        className="text-sm text-white/50 font-body pt-8"
      >
        Calories: 0 • Gratitude: Infinite
      </motion.p>
    </motion.div>
  );
};

export default PersonalizedMessage;
