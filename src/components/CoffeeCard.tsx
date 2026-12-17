import { useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Check, Eye, X } from "lucide-react";

interface CoffeeCardProps {
  name: string;
}

const CoffeeCard = ({ name }: CoffeeCardProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const generateCard = async () => {
    setIsGenerating(true);
    setShowPreview(false);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = 1080;
    canvas.height = 1080;

    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#2C1810");
    gradient.addColorStop(0.5, "#3D2317");
    gradient.addColorStop(1, "#1A0F0A");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = Math.random() * 100 + 50;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const startX = 480 + i * 60;
      ctx.moveTo(startX, 580);
      ctx.bezierCurveTo(startX - 20, 520, startX + 20, 460, startX - 10, 400);
      ctx.stroke();
    }

    ctx.fillStyle = "#D4A574";
    ctx.beginPath();
    ctx.ellipse(540, 720, 180, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#C49A6C";
    ctx.beginPath();
    ctx.ellipse(540, 710, 160, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#F5F0EB";
    ctx.beginPath();
    ctx.moveTo(400, 500);
    ctx.lineTo(420, 700);
    ctx.lineTo(660, 700);
    ctx.lineTo(680, 500);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#E8E0D8";
    ctx.beginPath();
    ctx.ellipse(540, 500, 140, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#8B4513";
    ctx.beginPath();
    ctx.ellipse(540, 510, 120, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.beginPath();
    ctx.ellipse(500, 505, 40, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#F5F0EB";
    ctx.lineWidth = 25;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(700, 600, 50, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.fillStyle = "#F5F0EB";
    ctx.font = "bold 48px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Virtual Coffee ☕", 540, 200);

    ctx.fillStyle = "#D4A574";
    ctx.font = "bold 72px Georgia, serif";
    ctx.fillText(`Cheers, ${name}!`, 540, 320);

    ctx.fillStyle = "rgba(245, 240, 235, 0.7)";
    ctx.font = "32px Georgia, serif";
    ctx.fillText("Thanks for being part of my LinkedIn journey", 540, 850);

    ctx.fillStyle = "rgba(245, 240, 235, 0.5)";
    ctx.font = "24px Georgia, serif";
    ctx.fillText("From Rasal Jayasinghe", 540, 920);

    ctx.fillStyle = "#D4A574";
    const sparklePositions = [
      [200, 300], [880, 280], [150, 600], [920, 550], [300, 800], [780, 820]
    ];
    sparklePositions.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `coffee-for-${name.toLowerCase().replace(/\s+/g, "-")}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setIsGenerating(false);
      setIsComplete(true);
      setTimeout(() => setIsComplete(false), 3000);
    }, "image/png");
  };

  return (
    <>
      <div className="flex gap-2">
        <motion.button
          onClick={() => setShowPreview(true)}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-medium transition-colors"
          style={{
            background: "hsl(270 30% 25% / 0.6)",
            border: "1px solid hsl(270 30% 50% / 0.3)",
            color: "white",
            backdropFilter: "blur(10px)",
          }}
        >
          <Eye className="w-5 h-5" />
          <span>Preview</span>
        </motion.button>

        <motion.button
          onClick={generateCard}
          disabled={isGenerating}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center gap-3 px-6 py-3 rounded-xl font-medium transition-colors disabled:opacity-50"
          style={{
            background: "hsl(270 35% 30% / 0.7)",
            border: "1px solid hsl(45 60% 60% / 0.3)",
            color: "hsl(45 70% 80%)",
            backdropFilter: "blur(10px)",
          }}
        >
          {isGenerating ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              <span>Creating...</span>
            </>
          ) : isComplete ? (
            <>
              <Check className="w-5 h-5 text-green-400" />
              <span>Downloaded!</span>
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              <span>Download</span>
            </>
          )}
        </motion.button>
      </div>

      {/* Preview Modal */}
      {createPortal(
      <AnimatePresence>
        {showPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowPreview(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setShowPreview(false)}
                className="absolute -top-12 right-0 p-2 text-white/70 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Card Preview */}
              <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-[#2C1810] via-[#3D2317] to-[#1A0F0A] p-6 flex flex-col items-center justify-between">
                {/* Title */}
                <div className="text-center pt-4">
                  <p className="text-[#F5F0EB] text-lg font-serif font-bold">Virtual Coffee ☕</p>
                  <p className="text-[#D4A574] text-2xl md:text-3xl font-serif font-bold mt-2">Cheers, {name}!</p>
                </div>

                {/* Coffee Cup Illustration */}
                <div className="relative flex-1 flex items-center justify-center w-full">
                  {/* Steam */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-3">
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="w-0.5 h-8 bg-white/10 rounded-full"
                        animate={{ y: [-5, 5], opacity: [0.1, 0.2, 0.1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                      />
                    ))}
                  </div>
                  
                  {/* Simplified Cup */}
                  <div className="relative">
                    <div className="w-24 h-20 bg-[#F5F0EB] rounded-b-3xl relative">
                      <div className="absolute -top-2 left-0 right-0 h-4 bg-[#E8E0D8] rounded-t-xl" />
                      <div className="absolute top-0 left-2 right-2 h-3 bg-[#8B4513] rounded-full" />
                      <div className="absolute top-1 left-4 w-6 h-1.5 bg-white/20 rounded-full" />
                    </div>
                    {/* Handle */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full w-4 h-8 border-4 border-[#F5F0EB] rounded-r-full" />
                    {/* Saucer */}
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-32 h-4 bg-[#D4A574] rounded-full" />
                  </div>
                </div>

                {/* Footer */}
                <div className="text-center pb-2">
                  <p className="text-[#F5F0EB]/70 text-xs font-serif">Thanks for being part of my LinkedIn journey</p>
                  <p className="text-[#F5F0EB]/50 text-[10px] font-serif mt-1">From Rasal Jayasinghe</p>
                </div>

                {/* Sparkles */}
                {[[10, 20], [90, 15], [5, 60], [95, 55], [15, 85], [85, 88]].map(([left, top], i) => (
                  <motion.div
                    key={i}
                    className="absolute w-1.5 h-1.5 bg-[#D4A574] rounded-full"
                    style={{ left: `${left}%`, top: `${top}%` }}
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>

              <p className="text-center text-white/60 text-sm mt-4">This is how your card will look!</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

export default CoffeeCard;
