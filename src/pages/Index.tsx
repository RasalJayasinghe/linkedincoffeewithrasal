import { useState, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import CoffeeCup from "@/components/CoffeeCup";
import PersonalizedMessage from "@/components/PersonalizedMessage";
import { supabase } from "@/integrations/supabase/client";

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

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg mx-auto">
          {/* Header - always visible but fades when served */}
          <AnimatePresence mode="wait">
            {state !== "served" && (
              <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="text-center mb-12"
              >
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-accent font-medium font-body text-sm tracking-wide uppercase mb-4"
                >
                  A Coffee&apos;s On Me
                </motion.p>
                
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-3xl md:text-4xl lg:text-5xl font-display font-semibold text-foreground leading-tight text-balance"
                >
                  You&apos;ve supported me on LinkedIn this year.
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 text-lg md:text-xl text-muted-foreground font-body"
                >
                  Let me buy you a virtual coffee ☕
                </motion.p>
              </motion.header>
            )}
          </AnimatePresence>

          {/* Coffee Cup */}
          <motion.div
            layout
            className="mb-10"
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
                className="space-y-4"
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
          className="absolute bottom-6 left-0 right-0 text-center space-y-2"
        >
          <Link
            to="/dashboard"
            className="text-xs text-muted-foreground/70 hover:text-accent transition-colors underline underline-offset-2"
          >
            View all coffee recipients →
          </Link>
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
