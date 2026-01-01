import { useState, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import confetti from "canvas-confetti";
import CoffeeCup from "@/components/CoffeeCup";
import PersonalizedMessage from "@/components/PersonalizedMessage";
import SnowParticles from "@/components/SnowParticles";
import ChristmasDecorations from "@/components/ChristmasDecorations";
import newYear2026 from "@/assets/2026.png";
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
    <main 
      className="min-h-[100dvh] overflow-x-hidden relative"
      style={{
        background: "radial-gradient(ellipse at top center, hsl(270, 60%, 25%) 0%, hsl(265, 55%, 18%) 35%, hsl(260, 50%, 10%) 70%, hsl(255, 45%, 6%) 100%)",
      }}
    >
      {/* Vignette overlay for depth */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background: "radial-gradient(ellipse 80% 70% at 50% 40%, transparent 0%, hsl(260 50% 5% / 0.5) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Warm center glow */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
      >
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] md:w-[700px] md:h-[700px] rounded-full opacity-[0.12]"
          style={{ 
            background: "radial-gradient(circle, hsl(35 70% 55%) 0%, hsl(280 40% 40%) 40%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      {/* Christmas decorations (snowflakes, baubles, stars) */}
      <ChristmasDecorations />

      {/* Snow particles */}
      <SnowParticles />
      
      {/* Animated 2026 floating across screen */}
      <div 
        className="fixed top-6 md:top-10 left-0 right-0 pointer-events-none overflow-hidden z-5"
        aria-hidden="true"
      >
        <motion.div
          className="relative"
          initial={{ x: "-20vw" }}
          animate={{ 
            x: ["calc(-20vw)", "calc(120vw)"],
            y: [0, -10, 0, 8, 0],
          }}
          transition={{
            x: {
              duration: 18,
              repeat: Infinity,
              ease: "linear",
              repeatDelay: 6,
            },
            y: {
              duration: 3,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <motion.img
            src={newYear2026}
            alt=""
            className="w-20 h-auto sm:w-28 md:w-36 opacity-90"
            style={{
              filter: "drop-shadow(0 4px 20px hsl(35 90% 50% / 0.5))",
            }}
            animate={{
              rotate: [-3, 3, -3],
              scale: [1, 1.02, 1],
            }}
            transition={{
              rotate: {
                duration: 2.5,
                repeat: Infinity,
                ease: "easeInOut",
              },
              scale: {
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
          />
        </motion.div>
      </div>

      <div className="relative z-10 min-h-[100dvh] flex flex-col items-center px-4 py-4 sm:px-6 sm:py-6 md:py-10">
        {/* New Year Banner */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md mx-auto mb-3 sm:mb-4 md:mb-6 flex-shrink-0"
        >
          <div 
            className="relative overflow-hidden rounded-xl sm:rounded-2xl px-3 sm:px-6 py-2.5 sm:py-4 text-center"
            style={{
              background: "linear-gradient(135deg, hsl(40 80% 50% / 0.9) 0%, hsl(25 75% 40% / 0.9) 100%)",
              border: "1px solid hsl(40 70% 60% / 0.3)",
              boxShadow: "0 4px 30px hsl(35 70% 30% / 0.4), inset 0 1px 0 hsl(45 80% 70% / 0.3)",
            }}
          >
            <div className="flex items-center justify-center gap-2 sm:gap-3">
              <span className="text-base sm:text-xl">🎊</span>
              <div>
                <p className="font-script text-base sm:text-xl md:text-2xl text-white">
                  Happy New Year 2026!
                </p>
                <p className="text-[10px] sm:text-sm text-white/90 font-body">
                  Last day of 2025 — here's to new beginnings & warm cups ahead ✨
                </p>
              </div>
              <span className="text-base sm:text-xl">🥂</span>
            </div>
          </div>
        </motion.div>

        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center">
          {/* Brewing Complete Badge - Gamified */}
          <AnimatePresence>
            {state !== "served" && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="flex justify-center mb-4 sm:mb-6 md:mb-8"
              >
                <motion.div
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="group inline-flex items-center gap-2 sm:gap-2.5 px-4 sm:px-5 py-2 sm:py-2.5 rounded-full 
                    bg-gradient-to-r from-amber-500/20 to-orange-500/20
                    backdrop-blur-xl 
                    border border-amber-400/30
                    shadow-lg shadow-amber-500/10
                    ring-1 ring-amber-300/20"
                >
                  {/* Trophy icon */}
                  <span className="text-lg sm:text-xl">🏆</span>
                  
                  <span className="font-script text-base sm:text-lg md:text-xl text-amber-200 tracking-wide">
                    brewing complete!
                  </span>
                  
                  {/* Checkmark */}
                  <span className="text-green-400">✓</span>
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
                className="text-center mb-3 sm:mb-5 md:mb-8"
              >
                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", bounce: 0.3 }}
                  className="font-script text-lg sm:text-2xl md:text-3xl text-[hsl(45,80%,70%)] mb-1 sm:mb-2"
                >
                  a coffee&apos;s on me
                </motion.p>
                
              <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-lg sm:text-2xl md:text-4xl font-display font-semibold text-white leading-snug text-balance"
                  style={{ textShadow: "0 2px 20px hsl(270 50% 20% / 0.5)" }}
                >
                  Thank you for supporting me on LinkedIn this year!
                </motion.h1>
                
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="mt-2 sm:mt-3 md:mt-4 text-sm sm:text-base md:text-xl text-white/70 font-display italic"
                >
                  The coffee shop is now closed for the season ☕
                </motion.p>
              </motion.header>
            )}
          </AnimatePresence>

          {/* Coffee Cup */}
          <motion.div
            layout
            className="mb-3 sm:mb-5 md:mb-8"
            animate={{
              scale: state === "served" ? 0.9 : 1,
              y: state === "served" ? -20 : 0,
            }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <CoffeeCup state={state} />
          </motion.div>

          {/* Brewing Closed Message - Gamified */}
          <AnimatePresence mode="wait">
            {state === "idle" && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="space-y-4 sm:space-y-5 md:space-y-6 px-1 text-center"
              >
                {/* Closing message card */}
                <motion.div
                  className="relative overflow-hidden rounded-xl sm:rounded-2xl px-4 sm:px-6 py-4 sm:py-6"
                  style={{
                    background: "linear-gradient(135deg, hsl(270 40% 20% / 0.9) 0%, hsl(280 35% 15% / 0.9) 100%)",
                    border: "1px solid hsl(270 30% 50% / 0.3)",
                    backdropFilter: "blur(10px)",
                  }}
                  animate={{ 
                    boxShadow: [
                      "0 4px 30px hsl(270 50% 30% / 0.3)",
                      "0 4px 40px hsl(270 50% 40% / 0.4)",
                      "0 4px 30px hsl(270 50% 30% / 0.3)",
                    ]
                  }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8, type: "spring", bounce: 0.5 }}
                    className="text-3xl sm:text-4xl mb-3"
                  >
                    ☕✨
                  </motion.div>
                  
                  <h3 className="font-script text-xl sm:text-2xl md:text-3xl text-[hsl(45,80%,70%)] mb-2">
                    Brewing Season Complete!
                  </h3>
                  
                  <p className="text-sm sm:text-base text-white/80 font-body leading-relaxed">
                    We will meet all of you sometime again!
                  </p>
                  
                  <p className="text-xs sm:text-sm text-white/60 font-body mt-2">
                    Thank you for being part of this journey 💛
                  </p>
                </motion.div>

                {/* Coffee Recipients Button - More Focused */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1 }}
                  className="space-y-3"
                >
                  <Link
                    to="/dashboard"
                    className="group block"
                  >
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full px-5 sm:px-6 py-3.5 sm:py-4 text-sm sm:text-base font-medium rounded-xl sm:rounded-2xl transition-all duration-200"
                      style={{
                        background: "linear-gradient(135deg, hsl(35 65% 50%) 0%, hsl(25 60% 42%) 100%)",
                        color: "white",
                        boxShadow: "0 4px 20px hsl(30 60% 30% / 0.4), 0 0 40px hsl(35 70% 50% / 0.2)",
                      }}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <span>☕</span>
                        <span>See Who Had Coffee With Rasal</span>
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                      </span>
                    </motion.div>
                  </Link>
                  
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                    className="text-xs sm:text-sm text-white/50 font-body italic"
                  >
                    Stay tuned to know who had a coffee with Rasal ✨
                  </motion.p>
                </motion.div>
              </motion.div>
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
                <p className="text-sm sm:text-base text-white/70 font-body animate-pulse">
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
          className="mt-auto pt-4 pb-2 text-center flex-shrink-0"
        >
          <p className="text-xs text-white/40 font-body">
            Made with warmth by{" "}
            <a
              href="https://www.linkedin.com/in/rasaljayasinghe/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[hsl(45,70%,70%)] transition-colors underline underline-offset-2"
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
