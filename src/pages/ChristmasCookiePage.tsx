import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ChristmasCookie from "@/components/ChristmasCookie";
import SnowParticles from "@/components/SnowParticles";
import ReindeerSleigh from "@/components/ReindeerSleigh";
import { Linkedin } from "lucide-react";

type PageState = "idle" | "cookieReady";

const STORAGE_KEY = "christmas_cookie_supporter";
const MAX_NAME_LENGTH = 18;

// Storage helpers with cookie fallback
const storage = {
  get: (): string | null => {
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) return local;
    } catch {}
    const match = document.cookie.match(new RegExp(`(^| )${STORAGE_KEY}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  },
  
  set: (value: string): void => {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax`;
  },
  
  clear: (): void => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    document.cookie = `${STORAGE_KEY}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  }
};

// Name validation
const formatName = (input: string): string => {
  let name = input.trim().replace(/\s+/g, " ").slice(0, MAX_NAME_LENGTH);
  if (!name) return "Friend";
  return name
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const ChristmasCookiePage = () => {
  const [pageState, setPageState] = useState<PageState>("idle");
  const [inputName, setInputName] = useState("");
  const [bakedName, setBakedName] = useState("");
  const prefersReducedMotion = useReducedMotion();

  // Load saved name on mount
  useEffect(() => {
    const saved = storage.get();
    if (saved) {
      setInputName(saved);
      setBakedName(saved);
      setPageState("cookieReady");
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputName(e.target.value.slice(0, MAX_NAME_LENGTH));
  };

  const handleBake = () => {
    const formatted = formatName(inputName);
    setBakedName(formatted);
    storage.set(formatted);
    setPageState("cookieReady");
  };

  const handleClearCookie = () => {
    storage.clear();
    setInputName("");
    setBakedName("");
    setPageState("idle");
  };

  const handleShare = () => {
    const shareUrl = encodeURIComponent(window.location.href);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, "_blank", "width=600,height=600,noopener,noreferrer");
  };

  const timing = {
    fast: prefersReducedMotion ? 0.1 : 0.4,
    medium: prefersReducedMotion ? 0.15 : 0.6,
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[hsl(220_25%_12%)] via-[hsl(215_22%_14%)] to-[hsl(210_20%_10%)]">
      {/* Snow particles */}
      <SnowParticles />
      
      {/* Reindeer sleigh animation */}
      <ReindeerSleigh size="large" />

      {/* Vignette overlay */}
      <div 
        className="fixed inset-0 pointer-events-none z-10"
        style={{
          background: "radial-gradient(ellipse 70% 60% at 50% 45%, transparent 0%, hsl(220 25% 8% / 0.6) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Warm ambient glow */}
      <div 
        className="fixed inset-0 pointer-events-none z-0"
        aria-hidden="true"
      >
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full opacity-[0.08]"
          style={{ 
            background: "radial-gradient(circle, hsl(40 70% 50%) 0%, transparent 60%)",
            filter: "blur(60px)",
          }}
        />
      </div>

      <main className="relative z-20 container mx-auto px-6 py-12 md:py-20 max-w-lg">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: timing.medium }}
          className="text-center mb-10 md:mb-14"
        >
          {/* Decorative element */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15, duration: timing.fast }}
            className="flex items-center justify-center gap-4 mb-6"
          >
            <span className="w-8 h-px bg-[hsl(40_50%_70%)/0.3]" />
            <span className="text-2xl" role="img" aria-label="cookie">🍪</span>
            <span className="w-8 h-px bg-[hsl(40_50%_70%)/0.3]" />
          </motion.div>

          <h1 className="font-display text-3xl md:text-4xl lg:text-[2.75rem] text-[hsl(40_30%_92%)] mb-5 leading-[1.15] tracking-tight">
            A Little Something
            <br />
            <em className="text-[hsl(40_40%_75%)] not-italic font-normal">Just for You</em>
          </h1>
          
          <p className="font-body text-[hsl(220_15%_65%)] text-sm md:text-base max-w-xs mx-auto leading-relaxed">
            A small gift for being part of my LinkedIn journey in 2025.
          </p>
        </motion.header>

        {/* Decorative divider */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.25, duration: timing.medium }}
          className="w-20 h-px mx-auto mb-10 md:mb-14"
          style={{ background: "linear-gradient(90deg, transparent, hsl(40 50% 60% / 0.4), transparent)" }}
        />

        {/* Content Area */}
        <div className="relative min-h-[400px] flex flex-col items-center">
          <AnimatePresence mode="wait">
            
            {/* IDLE STATE */}
            {pageState === "idle" && (
              <motion.section
                key="idle"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: timing.fast }}
                className="w-full"
              >
                <div 
                  className="rounded-3xl p-8 md:p-10 border border-[hsl(40_30%_80%)/0.1]"
                  style={{
                    background: "linear-gradient(135deg, hsl(220 20% 18% / 0.8) 0%, hsl(215 18% 15% / 0.9) 100%)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 8px 32px hsl(220 30% 5% / 0.4), 0 2px 8px hsl(220 25% 8% / 0.3), inset 0 1px 0 hsl(40 30% 80% / 0.05)"
                  }}
                >
                  <label className="block text-center mb-8">
                    <span className="font-display text-xl md:text-2xl text-[hsl(40_25%_88%)]">
                      What's your name?
                    </span>
                    <span className="block font-body text-xs text-[hsl(220_15%_55%)] mt-2">
                      I'll bake something special
                    </span>
                  </label>
                  
                  <input
                    type="text"
                    value={inputName}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === "Enter" && handleBake()}
                    placeholder="Enter your name"
                    maxLength={MAX_NAME_LENGTH}
                    autoFocus
                    autoComplete="name"
                    autoCapitalize="words"
                    className="w-full px-5 py-4 text-base text-center rounded-2xl font-body transition-all duration-200 focus:outline-none"
                    style={{
                      background: "hsl(220 20% 22%)",
                      border: "1px solid hsl(40 30% 70% / 0.1)",
                      color: "hsl(40 25% 90%)",
                    }}
                  />
                  
                  <p className="text-xs text-[hsl(220_15%_50%)] text-center mt-3">
                    {inputName.length}/{MAX_NAME_LENGTH} characters
                  </p>
                  
                  <button
                    onClick={handleBake}
                    className="w-full mt-6 px-6 py-4 text-base font-medium rounded-2xl active:scale-[0.98] transition-all duration-200"
                    style={{
                      background: "linear-gradient(135deg, hsl(35 55% 45%) 0%, hsl(30 50% 38%) 100%)",
                      color: "hsl(40 30% 95%)",
                      boxShadow: "0 4px 16px hsl(35 50% 30% / 0.4), 0 2px 4px hsl(30 45% 25% / 0.3)",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    Bake my cookie
                  </button>
                </div>
              </motion.section>
            )}

            {/* COOKIE READY STATE */}
            {pageState === "cookieReady" && (
              <motion.section
                key="cookieReady"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: timing.fast }}
                className="flex flex-col items-center w-full"
              >
                {/* Golden glow behind cookie */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: prefersReducedMotion ? 0 : 0.2, duration: 0.8 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] md:w-[450px] md:h-[450px] rounded-full pointer-events-none -z-10"
                  style={{
                    background: "radial-gradient(circle, hsl(40 65% 50% / 0.15) 0%, hsl(35 55% 45% / 0.08) 40%, transparent 70%)",
                    filter: prefersReducedMotion ? "none" : "blur(40px)",
                  }}
                  aria-hidden="true"
                />

                {/* Cookie Card */}
                <div 
                  className="rounded-3xl p-8 md:p-12 border border-[hsl(40_30%_80%)/0.08] mb-8"
                  style={{
                    background: "linear-gradient(135deg, hsl(220 20% 16% / 0.7) 0%, hsl(215 18% 13% / 0.8) 100%)",
                    backdropFilter: "blur(20px)",
                    boxShadow: "0 12px 40px hsl(220 30% 5% / 0.5), 0 4px 12px hsl(220 25% 8% / 0.3), inset 0 1px 0 hsl(40 30% 80% / 0.04)"
                  }}
                >
                  <ChristmasCookie name={bakedName} isVisible={true} />
                </div>
                
                {/* Microcopy */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: prefersReducedMotion ? 0.1 : 0.9, duration: 0.4 }}
                  className="font-body text-[hsl(220_15%_55%)] text-sm mb-8 text-center"
                >
                  Freshly baked for <span className="text-[hsl(40_40%_75%)] font-medium">{bakedName}</span>
                </motion.p>

                {/* Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReducedMotion ? 0.15 : 1.1, duration: 0.4 }}
                  className="flex flex-col items-center gap-5"
                >
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-medium active:scale-[0.98] transition-transform duration-150"
                    style={{
                      background: "#0A66C2",
                      color: "hsl(0 0% 100%)",
                      boxShadow: "0 4px 12px hsl(210 80% 30% / 0.4)",
                      WebkitTapHighlightColor: "transparent",
                    }}
                  >
                    <Linkedin className="w-4 h-4" />
                    Share on LinkedIn
                  </button>
                  
                  <button
                    onClick={handleClearCookie}
                    className="font-body text-xs text-[hsl(220_15%_45%)] hover:text-[hsl(220_15%_60%)] transition-colors py-2"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    Clear my cookie
                  </button>
                </motion.div>
              </motion.section>
            )}

          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-16 md:mt-20 text-center"
        >
          <p className="font-script text-xl text-[hsl(40_35%_65%)/0.6]">
            With gratitude, Rasal
          </p>
        </motion.footer>
      </main>
    </div>
  );
};

export default ChristmasCookiePage;
