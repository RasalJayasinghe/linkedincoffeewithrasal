import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChristmasCookie from "@/components/ChristmasCookie";
import CoffeeCup from "@/components/CoffeeCup";
import LinkedInShareButton from "@/components/LinkedInShareButton";

type CookieState = "idle" | "cookieReady" | "coffeePouring" | "served";

const STORAGE_KEY = "christmas_cookie_name";

const ChristmasCookiePage = () => {
  const [state, setState] = useState<CookieState>("idle");
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");

  // Load saved name on mount
  useEffect(() => {
    const savedName = localStorage.getItem(STORAGE_KEY);
    if (savedName) {
      setName(savedName);
      setDisplayName(savedName);
      setState("cookieReady");
    }
  }, []);

  const formatName = (input: string): string => {
    const trimmed = input.trim();
    if (!trimmed) return "Friend";
    return trimmed
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  };

  const handleBakeCookie = () => {
    const formatted = formatName(name);
    setDisplayName(formatted);
    localStorage.setItem(STORAGE_KEY, formatted);
    setState("cookieReady");
  };

  const handlePourCoffee = () => {
    setState("coffeePouring");
    setTimeout(() => {
      setState("served");
    }, 1800);
  };

  const handleClearCookie = () => {
    localStorage.removeItem(STORAGE_KEY);
    setName("");
    setDisplayName("");
    setState("idle");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-secondary/30 to-background overflow-hidden">
      {/* Subtle festive background elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div
          animate={{ 
            y: [0, -20, 0],
            opacity: [0.1, 0.2, 0.1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-20 left-10 w-32 h-32 rounded-full bg-accent/10 blur-3xl"
        />
        <motion.div
          animate={{ 
            y: [0, 20, 0],
            opacity: [0.1, 0.15, 0.1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute bottom-40 right-10 w-40 h-40 rounded-full bg-warm-glow/10 blur-3xl"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 md:py-16 max-w-2xl">
        {/* Hero Section */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl text-foreground mb-4 leading-tight">
            I brewed 32 coffees in a single day ☕
          </h1>
          <p className="font-body text-muted-foreground text-lg md:text-xl max-w-lg mx-auto">
            This is a small gift for being part of my LinkedIn journey in 2025.
          </p>
        </motion.header>

        {/* Main Content Area */}
        <div className="flex flex-col items-center gap-8">
          <AnimatePresence mode="wait">
            {/* Idle State - Name Input */}
            {state === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="w-full max-w-md"
              >
                <div className="bg-card/80 backdrop-blur-sm rounded-3xl p-8 shadow-warm border border-border/50">
                  <label className="block text-center mb-6">
                    <span className="font-display text-xl text-foreground/80">
                      What's your name?
                    </span>
                  </label>
                  
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="coffee-input text-center mb-6"
                    onKeyDown={(e) => e.key === "Enter" && handleBakeCookie()}
                    autoFocus
                  />
                  
                  <button
                    onClick={handleBakeCookie}
                    className="coffee-button w-full"
                  >
                    Bake my cookie 🍪
                  </button>
                </div>
              </motion.div>
            )}

            {/* Cookie Ready State */}
            {state === "cookieReady" && (
              <motion.div
                key="cookieReady"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-8"
              >
                <ChristmasCookie name={displayName} isVisible={true} />
                
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="font-body text-muted-foreground text-lg italic"
                >
                  Freshly baked for {displayName} 🍪
                </motion.p>

                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 }}
                  onClick={handlePourCoffee}
                  className="coffee-button"
                >
                  Pour my coffee ☕
                </motion.button>
              </motion.div>
            )}

            {/* Coffee Pouring State */}
            {state === "coffeePouring" && (
              <motion.div
                key="coffeePouring"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-8"
              >
                <CoffeeCup state="pouring" />
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="font-body text-muted-foreground text-lg"
                >
                  Pouring your coffee...
                </motion.p>
              </motion.div>
            )}

            {/* Served State */}
            {state === "served" && (
              <motion.div
                key="served"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-8"
              >
                <CoffeeCup state="served" />
                
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-center"
                >
                  <p className="font-display text-2xl md:text-3xl text-foreground mb-2">
                    Cheers, {displayName} ☕
                  </p>
                  <p className="font-body text-muted-foreground text-lg">
                    Thanks for being part of my journey.
                  </p>
                </motion.div>

                {/* Share Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="flex flex-col items-center gap-4 mt-4"
                >
                  <LinkedInShareButton name={displayName} />
                  
                  <button
                    onClick={handleClearCookie}
                    className="font-body text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors"
                  >
                    Clear my cookie
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-16 text-center"
        >
          <p className="font-script text-xl text-muted-foreground">
            With gratitude, Rasal
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default ChristmasCookiePage;
