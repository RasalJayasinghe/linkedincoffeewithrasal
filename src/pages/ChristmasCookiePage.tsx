import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import ChristmasCookie from "@/components/ChristmasCookie";
import { Linkedin } from "lucide-react";

type PageState = "idle" | "baking" | "ready";

const STORAGE_KEY = "christmas_cookie_supporter";
const MAX_NAME_LENGTH = 18;

// Storage helpers with cookie fallback
const storage = {
  get: (): string | null => {
    // Try localStorage first
    try {
      const local = localStorage.getItem(STORAGE_KEY);
      if (local) return local;
    } catch {}
    
    // Fallback to cookie
    const match = document.cookie.match(new RegExp(`(^| )${STORAGE_KEY}=([^;]+)`));
    return match ? decodeURIComponent(match[2]) : null;
  },
  
  set: (value: string): void => {
    // Set localStorage
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {}
    
    // Also set cookie as fallback (expires in 30 days)
    const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();
    document.cookie = `${STORAGE_KEY}=${encodeURIComponent(value)};expires=${expires};path=/;SameSite=Lax`;
  },
  
  clear: (): void => {
    // Clear localStorage
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    
    // Clear cookie
    document.cookie = `${STORAGE_KEY}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
  }
};

// Name validation and formatting
const formatName = (input: string): string => {
  let name = input
    .trim()                           // Trim whitespace
    .replace(/\s+/g, " ")             // Collapse multiple spaces
    .slice(0, MAX_NAME_LENGTH);       // Max 18 characters
  
  if (!name) return "Friend";         // Fallback label
  
  // Capitalize each word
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
      setPageState("ready");
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Allow typing but enforce max length
    const value = e.target.value.slice(0, MAX_NAME_LENGTH);
    setInputName(value);
  };

  const handleBake = () => {
    const formatted = formatName(inputName);
    setBakedName(formatted);
    storage.set(formatted);
    setPageState("baking");
    
    // Transition to ready after baking animation
    const delay = prefersReducedMotion ? 200 : 600;
    setTimeout(() => setPageState("ready"), delay);
  };

  const handleClearCookie = () => {
    storage.clear();
    setInputName("");
    setBakedName("");
    setPageState("idle");
  };

  const handleShare = () => {
    const shareUrl = encodeURIComponent(window.location.href);
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`;
    window.open(linkedInUrl, "_blank", "width=600,height=600,noopener,noreferrer");
  };

  // Animation timing
  const timing = {
    fast: prefersReducedMotion ? 0.1 : 0.35,
    medium: prefersReducedMotion ? 0.15 : 0.5,
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[hsl(42_32%_97%)] via-[hsl(40_28%_95%)] to-[hsl(38_24%_93%)]">
      {/* Ambient background glow */}
      <div 
        className="fixed inset-0 pointer-events-none"
        aria-hidden="true"
      >
        <div 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl"
          style={{ background: "radial-gradient(circle, hsl(35 50% 55%) 0%, transparent 70%)" }}
        />
      </div>

      <main className="relative z-10 container mx-auto px-5 py-10 md:py-16 max-w-lg">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: timing.medium }}
          className="text-center mb-8 md:mb-12"
        >
          {/* Decorative element */}
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="w-6 h-px bg-foreground/15" />
            <span className="text-xl" role="img" aria-label="cookie">🍪</span>
            <span className="w-6 h-px bg-foreground/15" />
          </div>

          <h1 className="font-display text-2xl md:text-3xl lg:text-4xl text-foreground mb-4 leading-snug tracking-tight">
            A Little Something
            <br />
            <em className="text-foreground/75 not-italic">Just for You</em>
          </h1>
          
          <p className="font-body text-muted-foreground text-sm md:text-base max-w-xs mx-auto leading-relaxed">
            A small gift for being part of my LinkedIn journey in 2025.
          </p>
        </motion.header>

        {/* Divider */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.2, duration: timing.medium }}
          className="w-16 h-px bg-foreground/10 mx-auto mb-8 md:mb-12"
        />

        {/* Content Area - State-driven visibility */}
        <div className="relative min-h-[420px] flex flex-col items-center">
          <AnimatePresence mode="wait">
            
            {/* IDLE STATE: Name Input */}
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
                  className="bg-[hsl(45_30%_99%)] rounded-3xl p-7 md:p-9 border border-foreground/5"
                  style={{
                    boxShadow: "0 4px 20px hsl(35 30% 40% / 0.08), 0 1px 4px hsl(35 25% 35% / 0.05)"
                  }}
                >
                  <label className="block text-center mb-6">
                    <span className="font-display text-lg md:text-xl text-foreground/85">
                      What's your name?
                    </span>
                    <span className="block font-body text-xs text-muted-foreground/65 mt-1.5">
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
                    className="w-full px-4 py-3.5 text-base text-center bg-[hsl(40_25%_97%)] border border-foreground/[0.07] rounded-2xl placeholder:text-muted-foreground/45 focus:outline-none focus:border-foreground/12 focus:bg-[hsl(42_28%_98%)] transition-colors duration-200 font-body"
                  />
                  
                  {/* Character count hint */}
                  <p className="text-xs text-muted-foreground/40 text-center mt-2">
                    {inputName.length}/{MAX_NAME_LENGTH} characters
                  </p>
                  
                  <button
                    onClick={handleBake}
                    className="w-full mt-5 px-5 py-3.5 text-base font-medium bg-primary text-primary-foreground rounded-2xl active:scale-[0.98] transition-transform duration-150"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    Bake my cookie
                  </button>
                </div>
              </motion.section>
            )}

            {/* BAKING STATE: Loading */}
            {pageState === "baking" && (
              <motion.section
                key="baking"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center justify-center py-20"
              >
                <motion.span
                  animate={prefersReducedMotion ? {} : { rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="text-4xl"
                  role="img"
                  aria-label="baking"
                >
                  🍪
                </motion.span>
                <p className="font-body text-muted-foreground/70 mt-3 text-sm">
                  Baking...
                </p>
              </motion.section>
            )}

            {/* READY STATE: Cookie Display */}
            {pageState === "ready" && (
              <motion.section
                key="ready"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: timing.fast }}
                className="flex flex-col items-center w-full"
              >
                {/* Cookie Card */}
                <div 
                  className="bg-[hsl(45_30%_99%)] rounded-3xl p-6 md:p-10 border border-foreground/5 mb-6"
                  style={{
                    boxShadow: "0 4px 20px hsl(35 30% 40% / 0.08), 0 1px 4px hsl(35 25% 35% / 0.05)"
                  }}
                >
                  <ChristmasCookie name={bakedName} isVisible={true} />
                </div>
                
                {/* Microcopy */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: prefersReducedMotion ? 0.1 : 0.8, duration: 0.3 }}
                  className="font-body text-muted-foreground/70 text-xs mb-6 text-center"
                >
                  Freshly baked for <span className="text-foreground/65 font-medium">{bakedName}</span>
                </motion.p>

                {/* Actions */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: prefersReducedMotion ? 0.15 : 1, duration: 0.3 }}
                  className="flex flex-col items-center gap-4"
                >
                  <button
                    onClick={handleShare}
                    className="inline-flex items-center gap-2.5 px-5 py-2.5 bg-[#0A66C2] text-[hsl(0_0%_100%)] rounded-xl text-sm font-medium active:scale-[0.98] transition-transform duration-150"
                    style={{ WebkitTapHighlightColor: "transparent" }}
                  >
                    <Linkedin className="w-4 h-4" />
                    Share on LinkedIn
                  </button>
                  
                  <button
                    onClick={handleClearCookie}
                    className="font-body text-xs text-muted-foreground/50 hover:text-muted-foreground/70 transition-colors py-2"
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
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-12 md:mt-16 text-center"
        >
          <p className="font-script text-lg text-muted-foreground/50">
            With gratitude, Rasal
          </p>
        </motion.footer>
      </main>
    </div>
  );
};

export default ChristmasCookiePage;
