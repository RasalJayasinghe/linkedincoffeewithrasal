import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ChristmasCookie from "@/components/ChristmasCookie";
import LinkedInShareButton from "@/components/LinkedInShareButton";

type CookieState = "idle" | "baking" | "ready";

const STORAGE_KEY = "christmas_cookie_name";

const ChristmasCookiePage = () => {
  const [state, setState] = useState<CookieState>("idle");
  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const prefersReducedMotion = useReducedMotion();

  // Animation durations respecting reduced motion
  const duration = {
    fast: prefersReducedMotion ? 0.1 : 0.45,
    medium: prefersReducedMotion ? 0.15 : 0.6,
    slow: prefersReducedMotion ? 0.2 : 0.7,
  };

  // Load saved name on mount
  useEffect(() => {
    const savedName = localStorage.getItem(STORAGE_KEY);
    if (savedName) {
      setName(savedName);
      setDisplayName(savedName);
      setState("ready");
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
    setState("baking");
    
    // Short baking animation delay
    setTimeout(() => {
      setState("ready");
    }, 800);
  };

  const handleClearCookie = () => {
    localStorage.removeItem(STORAGE_KEY);
    setName("");
    setDisplayName("");
    setState("idle");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(40_35%_97%)] via-[hsl(38_30%_95%)] to-[hsl(35_25%_93%)] overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div 
          className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-[0.08] blur-3xl"
          style={{
            background: `radial-gradient(circle, hsl(35 50% 60%) 0%, transparent 70%)`,
          }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-6 py-12 md:py-20 max-w-xl">
        {/* Hero Section */}
        <motion.header
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="text-center mb-10 md:mb-14"
        >
          {/* Small decorative element */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="flex items-center justify-center gap-3 mb-6"
          >
            <div className="w-8 h-px bg-foreground/20" />
            <span className="text-2xl">🍪</span>
            <div className="w-8 h-px bg-foreground/20" />
          </motion.div>

          <h1 className="font-display text-3xl md:text-4xl lg:text-5xl text-foreground mb-5 leading-[1.2] tracking-tight">
            A Little Something
            <br />
            <span className="italic text-foreground/80">Just for You</span>
          </h1>
          
          <p className="font-body text-muted-foreground text-base md:text-lg max-w-sm mx-auto leading-relaxed">
            A small gift for being part of my LinkedIn journey in 2025.
          </p>
        </motion.header>

        {/* Decorative divider */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="w-24 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent mx-auto mb-10 md:mb-14"
        />

        {/* Main Content Card */}
        <div className="flex flex-col items-center">
          <AnimatePresence mode="wait">
            {/* Idle State - Name Input */}
            {state === "idle" && (
              <motion.div
                key="idle"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.45 }}
                className="w-full"
              >
                <div 
                  className="bg-[hsl(40_30%_99%)] rounded-[24px] p-8 md:p-10 border border-foreground/[0.06]"
                  style={{
                    boxShadow: `
                      0 2px 8px hsl(35 30% 50% / 0.06),
                      0 8px 24px hsl(35 30% 40% / 0.08),
                      0 24px 48px hsl(35 25% 35% / 0.06)
                    `,
                  }}
                >
                  <label className="block text-center mb-8">
                    <span className="font-display text-xl md:text-2xl text-foreground/85 tracking-tight">
                      What's your name?
                    </span>
                    <span className="block font-body text-sm text-muted-foreground/70 mt-2">
                      I'll bake something special for you
                    </span>
                  </label>
                  
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-5 py-4 text-lg text-center bg-[hsl(38_25%_96%)] border border-foreground/[0.08] rounded-2xl placeholder:text-muted-foreground/50 focus:outline-none focus:border-foreground/15 focus:bg-[hsl(40_30%_98%)] transition-all duration-300 font-body"
                    onKeyDown={(e) => e.key === "Enter" && handleBakeCookie()}
                    autoFocus
                  />
                  
                  <button
                    onClick={handleBakeCookie}
                    className="w-full mt-6 px-6 py-4 text-lg font-medium bg-primary text-primary-foreground rounded-2xl shadow-md hover:shadow-lg active:scale-[0.98] transition-all duration-300"
                  >
                    Bake my cookie
                  </button>
                </div>
              </motion.div>
            )}

            {/* Baking State */}
            {state === "baking" && (
              <motion.div
                key="baking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-12"
              >
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="text-5xl"
                >
                  🍪
                </motion.div>
                <p className="font-body text-muted-foreground mt-4 text-sm">
                  Baking...
                </p>
              </motion.div>
            )}

            {/* Ready State */}
            {state === "ready" && (
              <motion.div
                key="ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center"
              >
                {/* Cookie Card */}
                <div 
                  className="bg-[hsl(40_30%_99%)] rounded-[24px] p-8 md:p-12 border border-foreground/[0.06] mb-8"
                  style={{
                    boxShadow: `
                      0 2px 8px hsl(35 30% 50% / 0.06),
                      0 8px 24px hsl(35 30% 40% / 0.08),
                      0 24px 48px hsl(35 25% 35% / 0.06)
                    `,
                  }}
                >
                  <ChristmasCookie name={displayName} isVisible={true} />
                </div>
                
                {/* Microcopy */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9 }}
                  className="font-body text-muted-foreground/80 text-sm mb-8 text-center"
                >
                  Freshly baked for <span className="font-medium text-foreground/70">{displayName}</span>
                </motion.p>

                {/* Share & Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1 }}
                  className="flex flex-col items-center gap-5"
                >
                  <LinkedInShareButton name={displayName} />
                  
                  <button
                    onClick={handleClearCookie}
                    className="font-body text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors"
                  >
                    Start over
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer signature */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.6 }}
          className="mt-16 md:mt-20 text-center"
        >
          <p className="font-script text-xl text-muted-foreground/60">
            With gratitude, Rasal
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default ChristmasCookiePage;
