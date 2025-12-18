import { motion } from "framer-motion";
import LinkedInShareButton from "./LinkedInShareButton";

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
          className="text-lg text-muted-foreground font-body"
        >
          Cheers,
        </motion.p>
        
        <motion.h2
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.7, duration: 0.5 }}
          className="text-4xl md:text-5xl font-display font-semibold text-foreground"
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
        <p className="text-lg text-foreground/80 font-body leading-relaxed">
          Thanks for being part of my LinkedIn journey this year.
        </p>
        <p className="text-muted-foreground font-body">
          This coffee is for every like, comment, and silent support.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3 }}
        className="pt-4"
      >
        <LinkedInShareButton name={name} />
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6 }}
        className="text-sm text-muted-foreground/60 font-body pt-8"
      >
        Calories: 0 • Gratitude: Infinite
      </motion.p>
    </motion.div>
  );
};

export default PersonalizedMessage;
