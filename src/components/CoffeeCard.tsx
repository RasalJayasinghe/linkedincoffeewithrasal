import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Check } from "lucide-react";

interface CoffeeCardProps {
  name: string;
}

const CoffeeCard = ({ name }: CoffeeCardProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const generateCard = async () => {
    setIsGenerating(true);

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // LinkedIn optimized size (1080x1080 for square posts)
    canvas.width = 1080;
    canvas.height = 1080;

    // Background gradient (warm coffee tones)
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, "#2C1810");
    gradient.addColorStop(0.5, "#3D2317");
    gradient.addColorStop(1, "#1A0F0A");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add subtle pattern overlay
    ctx.fillStyle = "rgba(255, 255, 255, 0.02)";
    for (let i = 0; i < 50; i++) {
      const x = Math.random() * canvas.width;
      const y = Math.random() * canvas.height;
      const radius = Math.random() * 100 + 50;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw decorative steam lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const startX = 480 + i * 60;
      ctx.moveTo(startX, 580);
      ctx.bezierCurveTo(
        startX - 20, 520,
        startX + 20, 460,
        startX - 10, 400
      );
      ctx.stroke();
    }

    // Coffee cup illustration
    // Saucer
    ctx.fillStyle = "#D4A574";
    ctx.beginPath();
    ctx.ellipse(540, 720, 180, 40, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#C49A6C";
    ctx.beginPath();
    ctx.ellipse(540, 710, 160, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cup body
    ctx.fillStyle = "#F5F0EB";
    ctx.beginPath();
    ctx.moveTo(400, 500);
    ctx.lineTo(420, 700);
    ctx.lineTo(660, 700);
    ctx.lineTo(680, 500);
    ctx.closePath();
    ctx.fill();

    // Cup rim
    ctx.fillStyle = "#E8E0D8";
    ctx.beginPath();
    ctx.ellipse(540, 500, 140, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coffee surface
    ctx.fillStyle = "#8B4513";
    ctx.beginPath();
    ctx.ellipse(540, 510, 120, 22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Coffee highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
    ctx.beginPath();
    ctx.ellipse(500, 505, 40, 10, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Cup handle
    ctx.strokeStyle = "#F5F0EB";
    ctx.lineWidth = 25;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(700, 600, 50, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Title
    ctx.fillStyle = "#F5F0EB";
    ctx.font = "bold 48px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Virtual Coffee ☕", 540, 200);

    // User's name
    ctx.fillStyle = "#D4A574";
    ctx.font = "bold 72px Georgia, serif";
    ctx.fillText(`Cheers, ${name}!`, 540, 320);

    // Subtitle
    ctx.fillStyle = "rgba(245, 240, 235, 0.7)";
    ctx.font = "32px Georgia, serif";
    ctx.fillText("Thanks for being part of my LinkedIn journey", 540, 850);

    // Branding
    ctx.fillStyle = "rgba(245, 240, 235, 0.5)";
    ctx.font = "24px Georgia, serif";
    ctx.fillText("From Rasal Jayasinghe", 540, 920);

    // Sparkle decorations
    ctx.fillStyle = "#D4A574";
    const sparklePositions = [
      [200, 300], [880, 280], [150, 600], [920, 550], [300, 800], [780, 820]
    ];
    sparklePositions.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    // Convert to blob and download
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
    <motion.button
      onClick={generateCard}
      disabled={isGenerating}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex items-center gap-3 px-6 py-3 bg-accent/20 text-foreground border border-accent/30 rounded-xl font-medium hover:bg-accent/30 transition-colors disabled:opacity-50"
    >
      {isGenerating ? (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            className="w-5 h-5 border-2 border-foreground/30 border-t-foreground rounded-full"
          />
          <span>Creating...</span>
        </>
      ) : isComplete ? (
        <>
          <Check className="w-5 h-5 text-green-500" />
          <span>Downloaded!</span>
        </>
      ) : (
        <>
          <Download className="w-5 h-5" />
          <span>Download Card</span>
        </>
      )}
    </motion.button>
  );
};

export default CoffeeCard;
