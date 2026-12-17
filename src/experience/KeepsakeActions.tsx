import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Image as ImageIcon, Linkedin, Loader2, Share2, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { captureCup } from "./snapshot";
import { makeKeepsake } from "./keepsake";
import { isTouchDevice } from "./tilt";

const PREWARM_MS = 3500;

const siteUrl = () => new URL(import.meta.env.BASE_URL, window.location.origin).href;

const postText = () =>
  `Rasal Jayasinghe just bought me a virtual coffee ☕\n\n` +
  `Loved this little 3D thank-you café, and my name is now chalked up on his coffee board.\n\n` +
  `Get your free coffee too 👇\n${siteUrl()}`;

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "you";

const copy = (text: string) =>
  navigator.clipboard ? navigator.clipboard.writeText(text).then(() => true, () => false) : Promise.resolve(false);

const toastStyle = "border-amber-100/15 bg-[#1a0f0a] text-amber-50";

const button = "flex items-center gap-2 rounded-xl px-4 py-3 font-medium transition-colors";

const KeepsakeActions = ({ name }: { name: string }) => {
  const [card, setCard] = useState<{ file: File; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const job = useRef<Promise<{ file: File; url: string }> | null>(null);

  const getCard = useCallback(() => {
    if (!job.current) {
      job.current = (async () => {
        const shot = await captureCup().catch(() => null);
        const blob = await makeKeepsake(name, shot);
        const file = new File([blob], `coffee-for-${slug(name)}.png`, { type: "image/png" });
        const next = { file, url: URL.createObjectURL(file) };
        setCard(next);
        return next;
      })();
      job.current.catch(() => {
        job.current = null;
      });
    }
    return job.current;
  }, [name]);

  useEffect(() => {
    const id = setTimeout(() => void getCard().catch(() => {}), PREWARM_MS);
    return () => clearTimeout(id);
  }, [getCard]);

  useEffect(() => () => {
    if (card) URL.revokeObjectURL(card.url);
  }, [card]);

  const canShareFile = (file: File) =>
    isTouchDevice() && typeof navigator.share === "function" && !!navigator.canShare?.({ files: [file] });

  const shareLinkedIn = async () => {
    const text = postText();
    const copied = await copy(text);
    if (isTouchDevice() && typeof navigator.share === "function") {
      const c = await getCard().catch(() => null);
      try {
        if (c && canShareFile(c.file)) await navigator.share({ files: [c.file], text });
        else await navigator.share({ text, url: siteUrl() });
        if (copied) toast({ title: "Post text copied", description: "Paste it into your LinkedIn post.", className: toastStyle });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(siteUrl())}`,
      "_blank",
      "width=600,height=640",
    );
    toast({
      title: copied ? "Post text copied" : "Opening LinkedIn",
      description: copied
        ? "Paste it into your LinkedIn post, then add your keepsake card as the image."
        : "Download your keepsake card to add it to your post.",
      className: toastStyle,
    });
  };

  const openKeepsake = async () => {
    setOpen(true);
    if (card) return;
    setBusy(true);
    await getCard().catch(() => toast({ title: "Couldn't make your card", description: "Please try again.", className: toastStyle }));
    setBusy(false);
  };

  const download = () => {
    if (!card) return;
    const a = document.createElement("a");
    a.href = card.url;
    a.download = card.file.name;
    a.click();
  };

  const shareFile = async () => {
    if (!card) return;
    await copy(postText());
    await navigator.share({ files: [card.file], text: postText() }).catch(() => {});
  };

  return (
    <>
      <button onClick={shareLinkedIn} className={`${button} bg-[#0A66C2] text-white hover:bg-[#0958a8]`}>
        <Linkedin className="h-4 w-4" /> Share on LinkedIn
      </button>
      <button
        onClick={openKeepsake}
        className={`${button} border border-amber-200/25 bg-amber-100/10 text-amber-50 hover:bg-amber-100/20`}
      >
        <ImageIcon className="h-4 w-4" /> Keepsake card
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.92, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.92, y: 16 }}
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-full w-[min(92vw,460px)] overflow-y-auto rounded-2xl border border-amber-100/15 bg-[#1a0f0a]/90 p-4 text-amber-50 shadow-2xl"
              >
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="absolute right-3 top-3 z-10 rounded-full bg-black/50 p-1.5 text-amber-50/80 hover:text-amber-50"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="mx-auto aspect-square max-w-[max(10rem,calc(100dvh-11rem))] overflow-hidden rounded-xl bg-[#120a06]">
                  {card ? (
                    <img src={card.url} alt={`Keepsake coffee card for ${name}`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center gap-2 text-sm text-amber-100/70">
                      <Loader2 className="h-4 w-4 animate-spin" /> {busy ? "Plating your card…" : "Preparing…"}
                    </div>
                  )}
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={download}
                    disabled={!card}
                    className={`${button} flex-1 justify-center bg-amber-500/90 text-black hover:bg-amber-400 disabled:opacity-50`}
                  >
                    <Download className="h-4 w-4" /> Download
                  </button>
                  {card && canShareFile(card.file) && (
                    <button
                      onClick={shareFile}
                      className={`${button} flex-1 justify-center border border-amber-200/25 bg-amber-100/10 hover:bg-amber-100/20`}
                    >
                      <Share2 className="h-4 w-4" /> Share
                    </button>
                  )}
                </div>
                <p className="mt-3 text-center text-xs text-amber-100/55">
                  {isTouchDevice()
                    ? "If the download doesn't start, long-press the card to save it."
                    : "Add it as the image on your LinkedIn post."}
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

export default KeepsakeActions;
