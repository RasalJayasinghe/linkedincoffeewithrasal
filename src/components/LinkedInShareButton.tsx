import { motion } from "framer-motion";
import { Linkedin } from "lucide-react";

interface LinkedInShareButtonProps {
  name: string;
}

const LinkedInShareButton = ({ name }: LinkedInShareButtonProps) => {
  const shareText = encodeURIComponent(
    `Someone just bought me a virtual coffee ☕\nLoved this little LinkedIn thank-you from @Rasal Jayasinghe.\n\nGet your free coffee too 👇`
  );
  
  const shareUrl = encodeURIComponent(window.location.href);
  
  const linkedInShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`;

  const handleShare = () => {
    window.open(linkedInShareUrl, "_blank", "width=600,height=600");
  };

  return (
    <motion.button
      onClick={handleShare}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="inline-flex items-center gap-3 px-6 py-3 bg-[#0A66C2] text-primary-foreground rounded-xl font-medium shadow-lg hover:shadow-xl transition-shadow"
    >
      <Linkedin className="w-5 h-5" />
      <span>Share on LinkedIn</span>
    </motion.button>
  );
};

export default LinkedInShareButton;
