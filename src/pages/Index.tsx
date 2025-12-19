import { useState, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import CoffeeCup from "@/components/CoffeeCup";
import PersonalizedMessage from "@/components/PersonalizedMessage";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

type CoffeeState = "idle" | "pouring" | "served";

const Index = () => {
  const [state, setState] = useState<CoffeeState>("idle");
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");

  const formatName = (input: string): string => {
    const trimmed = input.trim();
    if (!trimmed) return "Friend";
    
    // Capitalize first letter, limit length
    const formatted = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
    return formatted.length > 20 ? formatted.slice(0, 20) : formatted;
  };

  const triggerConfetti = () => {
    // Coffee-themed confetti burst
    const colors = ["#8B4513", "#D2691E", "#DEB887", "#F5DEB3", "#FFDAB9"];
    
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors,
    });

    // Second burst for more impact
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
    }, 150);
  };

  const saveRecipient = async (recipientName: string) => {
    const { error } = await supabase
      .from("coffee_recipients")
      .insert({ name: recipientName });
    
    if (error) {
      console.error("Error saving recipient:", error);
    }
  };

  const handlePourCoffee = (e: FormEvent) => {
    e.preventDefault();
    if (state !== "idle") return;

    if (!name.trim()) {
      toast({
        title: "☕ Oops! The barista needs your name!",
        description: "Every great coffee deserves a name on the cup. What should we call you?",
      });
      return;
    }

    const formattedName = formatName(name);
    setDisplayName(formattedName);
    setState("pouring");

    // Transition to served after pour animation
    setTimeout(() => {
      setState("served");
      saveRecipient(formattedName);
    }, 2000);
  };

  // Trigger confetti when state changes to served
  useEffect(() => {
    if (state === "served") {
      triggerConfetti();
    }
  }, [state]);

  return (
    <main className="min-h-screen bg-background overflow-hidden">
      {/* Ambient background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-warm-glow/5 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-between px-4 py-8 md:py-12 md:justify-center">
        <div className="w-full max-w-lg mx-auto flex-1 flex flex-col justify-center md:flex-none">
          {/* Day 2 Badge */}
          <AnimatePresence>
            {state !== "served" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -10 }}
                transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}
                className="flex justify-center mb-4 md:mb-6"
              >
                <motion.div
                  animate={{
                    boxShadow: [
                      "0 0 0 0 hsl(var(--accent) / 0.2)",
                      "0 0 20px 4px hsl(var(--accent) / 0.3)",
                      "0 0 0 0 hsl(var(--accent) / 0.2)",
                    ],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 border border-accent/30 backdrop-blur-sm"
                >
                  <motion.span
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    className="text-lg"
                  >
                    ☕
                  </motion.span>
                  <span className="font-display font-semibold text-accent text-sm md:text-base">
                    Day 2 of Brewing
                  </span>
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    className="text-lg"
                  >
                    🔥
                  </motion.span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Header - always visible but fades when served */}
          <AnimatePresence mode="wait">
            {state !== "served" && (
              <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-6 md:mb-12"
              >
                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", bounce: 0.3 }}
                  className="font-script text-2xl md:text-3xl text-accent mb-2 md:mb-3"
                >
                  a coffee&apos;s on me
                </motion.p>
                
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl md:text-4xl lg:text-5xl font-display font-semibold text-foreground leading-tight text-balance [text-shadow:var(--text-shadow-soft)]"
                >
                  You&apos;ve supported me on LinkedIn this year.
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-3 md:mt-4 text-base md:text-xl text-muted-foreground font-display italic"
                >
                  Let me buy you a virtual coffee ☕
                </motion.p>
              </motion.header>
            )}
          </AnimatePresence>

          {/* Coffee Cup */}
          <motion.div
            layout
            className="mb-6 md:mb-10"
            animate={{
              scale: state === "served" ? 0.9 : 1,
              y: state === "served" ? -20 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <CoffeeCup state={state} />
          </motion.div>

          {/* Input Form - only show in idle state */}
          <AnimatePresence mode="wait">
            {state === "idle" && (
              <motion.form
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                onSubmit={handlePourCoffee}
                className="space-y-3 md:space-y-4"
              >
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="What's your name?"
                  className="coffee-input text-center"
                  maxLength={30}
                  autoComplete="name"
                />
                
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="coffee-button w-full"
                >
                  Pour my coffee ☕
                </motion.button>
                
                <Link
                  to="/dashboard"
                  className="block text-center text-xs text-muted-foreground/70 hover:text-accent transition-colors underline underline-offset-2"
                >
                  View all coffee recipients →
                </Link>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Pouring State */}
          <AnimatePresence>
            {state === "pouring" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center"
              >
                <p className="text-muted-foreground font-body animate-pulse">
                  Brewing your coffee...
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Served State - Personalized Message */}
          <AnimatePresence>
            {state === "served" && (
              <PersonalizedMessage name={displayName} />
            )}
          </AnimatePresence>
        </div>

        {/* Footer credit */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-6 text-center"
        >
          <p className="text-xs text-muted-foreground/50 font-body">
            Made with warmth by{" "}
            <a
              href="https://www.linkedin.com/in/rasaljayasinghe/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-accent transition-colors underline underline-offset-2"
            >
              Rasal Jayasinghe
            </a>
          </p>
        </motion.footer>
      </div>
    </main>
  );
};

export default Index;
