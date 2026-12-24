import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Coffee, NotebookPen, RotateCcw, Search, Smartphone, Sparkles, X } from "lucide-react";
import KeepsakeActions from "@/experience/KeepsakeActions";
import { BOARD_LAYOUTS, PHASE_DURATIONS, Phase, View } from "@/experience/constants";
import {
  addRecipient,
  fetchRecipients,
  isLinkedInProfileUrl,
  isLocalMode,
  normalizeLinkedInUrl,
  Recipient,
  subscribeRecipients,
} from "@/experience/recipients";
import { playClink } from "@/experience/audio";
import { isTouchDevice, requestTilt, startTilt, tiltNeedsPermission } from "@/experience/tilt";
import { hasWebGL } from "@/lib/webgl";

const CafeScene = lazy(() => import("@/experience/CafeScene"));

const NEXT: Partial<Record<Phase, Phase>> = { pouring: "art", art: "writing", writing: "sliding", sliding: "served" };
const CAPTIONS: Partial<Record<Phase, string>> = {
  pouring: "Pulling your shot…",
  art: "Drawing a little latte art…",
  writing: "Writing your name on the cup…",
  sliding: "Here you go!",
};

const Loader = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-[#120a06] text-amber-100/70">
    <Coffee className="mr-2 h-5 w-5 animate-pulse" /> Warming up the espresso machine…
  </div>
);

const isPortrait = () => window.innerWidth < window.innerHeight;

const glass = "rounded-2xl border border-amber-100/15 bg-[#1a0f0a]/70 shadow-2xl backdrop-blur-md";

const Experience = () => {
  const [webgl] = useState(hasWebGL);
  const [phase, setPhase] = useState<Phase>("order");
  const [input, setInput] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [urlError, setUrlError] = useState("");
  const [name, setName] = useState("");
  const [me, setMe] = useState<string | null>(null);
  const [cheersKey, setCheersKey] = useState(0);
  const [burstKey, setBurstKey] = useState(0);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [view, setView] = useState<View>("cafe");
  const [anchor, setAnchor] = useState<number | null>(null);
  const [portrait, setPortrait] = useState(isPortrait);
  const [query, setQuery] = useState("");
  const [tiltOn, setTiltOn] = useState(false);
  const [local, setLocal] = useState(false);

  const upsert = useCallback((r: Recipient) => {
    setRecipients((prev) => (prev.some((p) => p.id === r.id) ? prev : [r, ...prev]));
  }, []);

  useEffect(() => {
    fetchRecipients().then((list) => {
      setRecipients(list);
      setLocal(isLocalMode());
    });
    return subscribeRecipients(upsert);
  }, [upsert]);

  useEffect(() => {
    const d = PHASE_DURATIONS[phase];
    const next = NEXT[phase];
    if (!d || !next) return;
    const id = setTimeout(() => setPhase(next), d);
    return () => clearTimeout(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "served") return;
    setBurstKey((k) => k + 1);
    playClink();
    if (isTouchDevice() && !tiltNeedsPermission()) {
      startTilt();
      setTiltOn(true);
    }
  }, [phase]);

  useEffect(() => {
    const onResize = () => setPortrait(isPortrait());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const boardLayout = BOARD_LAYOUTS[portrait ? "tall" : "wide"];
  const perPage = boardLayout.cols * boardLayout.rows;
  const pageCount = Math.max(1, Math.ceil(recipients.length / perPage));
  const boardPage = Math.min(anchor === null ? pageCount - 1 : Math.floor(anchor / perPage), pageCount - 1);

  const ordered = useMemo(
    () => [...recipients].sort((a, b) => a.created_at.localeCompare(b.created_at)),
    [recipients],
  );
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? ordered.filter((r) => r.name.toLowerCase().includes(q)).length : 0;
  }, [ordered, query]);

  const search = (value: string) => {
    setQuery(value);
    const q = value.trim().toLowerCase();
    if (!q) return;
    const i = ordered.findIndex((r) => r.name.toLowerCase().includes(q));
    if (i >= 0) setAnchor(i);
  };

  const openBoard = () => {
    const mine = me ? ordered.findIndex((r) => r.id === me) : -1;
    setAnchor(mine >= 0 ? mine : null);
    setView("board");
  };

  const order = (e: React.FormEvent) => {
    e.preventDefault();
    const n = input.trim().slice(0, 24);
    if (!n || phase !== "order") return;
    if (!isLinkedInProfileUrl(linkedin)) {
      setUrlError("Paste your LinkedIn, like linkedin.com/in/your-name");
      return;
    }
    const url = normalizeLinkedInUrl(linkedin);
    setUrlError("");
    setName(n);
    setPhase("pouring");
    addRecipient(n, url).then((r) => {
      setMe(r.id);
      upsert(r);
      setLocal(isLocalMode());
    });
  };

  const cheers = () => {
    playClink();
    setCheersKey((k) => k + 1);
    setBurstKey((k) => k + 1);
  };

  const reset = () => {
    setPhase("order");
    setInput("");
    setLinkedin("");
    setUrlError("");
  };

  if (!webgl) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#120a06] p-6 text-center text-amber-50">
        <Coffee className="h-10 w-10" />
        <p>Your browser can't show the 3D café.</p>
        <Link to="/classic" className="underline">Open the classic version</Link>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#120a06] font-body text-amber-50">
      <div className="absolute inset-0">
        <Suspense fallback={<Loader />}>
          <CafeScene
            phase={phase}
            name={name}
            cheersKey={cheersKey}
            burstKey={burstKey}
            view={view}
            recipients={recipients}
            boardLayout={boardLayout}
            boardPage={boardPage}
            boardPageCount={pageCount}
            meId={me}
            query={query}
          />
        </Suspense>
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <div className="pointer-events-auto">
          <h1 className="font-display text-lg text-amber-50 sm:text-2xl">A Coffee's On Me ☕</h1>
          <p className="text-xs text-amber-100/60">a thank-you from Rasal Jayasinghe</p>
        </div>
        <button
          onClick={() => (view === "cafe" ? openBoard() : setView("cafe"))}
          className={`pointer-events-auto flex shrink-0 items-center gap-2 whitespace-nowrap px-4 py-2 text-sm ${glass} hover:border-amber-200/40`}
        >
          {view === "cafe" ? <NotebookPen className="h-4 w-4" /> : <Coffee className="h-4 w-4" />}
          {view === "cafe" ? (
            <>
              <span className="hidden sm:inline">Coffee board ·</span>
              <span className="sm:hidden">Board ·</span> {recipients.length}
            </>
          ) : (
            "Back to the café"
          )}
        </button>
      </header>

      <AnimatePresence>
        {view === "board" && (
          <motion.div
            key="board"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.6 } }}
            exit={{ opacity: 0, y: 20 }}
            className={`absolute bottom-4 inset-x-0 mx-auto w-[min(92vw,440px)] p-4 [@media(max-height:500px)]:bottom-2 [@media(max-height:500px)]:p-2.5 ${glass}`}
          >
            <div className="mb-3 [@media(max-height:500px)]:mb-1.5 flex items-center justify-between gap-3">
              <div>
                <p className="font-display text-lg">
                  {recipients.length} {recipients.length === 1 ? "coffee" : "coffees"} brewed
                </p>
                <p className="text-xs text-amber-100/60 [@media(max-height:500px)]:hidden">
                  New names get chalked up live.
                  {local && " Showing coffees saved on this device while the live database is offline."}
                </p>
              </div>
              {pageCount > 1 && (
                <div className="flex shrink-0 items-center gap-1 text-sm">
                  <button
                    onClick={() => setAnchor(Math.max(0, boardPage - 1) * perPage)}
                    disabled={boardPage === 0}
                    aria-label="Previous page"
                    className="rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="tabular-nums text-amber-100/70">
                    {boardPage + 1}/{pageCount}
                  </span>
                  <button
                    onClick={() => setAnchor(Math.min(pageCount - 1, boardPage + 1) * perPage)}
                    disabled={boardPage === pageCount - 1}
                    aria-label="Next page"
                    className="rounded-lg p-1.5 hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
            <label className="flex items-center gap-2 rounded-xl bg-black/40 px-3 py-2">
              <Search className="h-4 w-4 text-amber-100/60" />
              <input
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder="Find your name"
                className="w-full bg-transparent text-sm outline-none placeholder:text-amber-100/40"
              />
              {query && (
                <>
                  <span className="shrink-0 text-xs text-amber-100/50">
                    {matches} {matches === 1 ? "match" : "matches"}
                  </span>
                  <button onClick={() => setQuery("")} aria-label="Clear search">
                    <X className="h-4 w-4" />
                  </button>
                </>
              )}
            </label>
          </motion.div>
        )}

        {view === "cafe" && phase === "order" && (
          <motion.form
            key="order"
            onSubmit={order}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.2 } }}
            exit={{ opacity: 0, y: 30 }}
            className={`absolute bottom-6 inset-x-0 mx-auto w-[min(92vw,440px)] p-5 sm:bottom-10 ${glass}`}
          >
            <h2 className="font-display text-2xl">Grab a seat — this one's on me.</h2>
            <p className="mb-4 mt-1 text-sm text-amber-100/70">
              Tell the barista your name and LinkedIn so I can say thanks.
            </p>
            <div className="space-y-2">
              <input
                autoFocus
                value={input}
                maxLength={24}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Your name"
                aria-label="Your name"
                className="w-full rounded-xl border border-amber-100/20 bg-black/40 px-4 py-3 outline-none placeholder:text-amber-100/40 focus:border-amber-300/60"
              />
              <input
                inputMode="url"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                value={linkedin}
                onChange={(e) => {
                  setLinkedin(e.target.value);
                  if (urlError) setUrlError("");
                }}
                placeholder="linkedin.com/in/your-name"
                aria-label="Your LinkedIn URL"
                className="w-full rounded-xl border border-amber-100/20 bg-black/40 px-4 py-3 outline-none placeholder:text-amber-100/40 focus:border-amber-300/60"
              />
              {urlError ? <p className="text-xs text-rose-300">{urlError}</p> : null}
              <button
                type="submit"
                disabled={!input.trim() || !linkedin.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 font-medium text-white shadow-lg transition disabled:opacity-40"
              >
                <Coffee className="h-4 w-4" /> Brew
              </button>
            </div>
          </motion.form>
        )}


        {view === "cafe" && phase === "served" && (
          <motion.div
            key="served"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 0.4 } }}
            exit={{ opacity: 0, y: 30 }}
            className={`absolute bottom-4 inset-x-0 mx-auto w-[min(94vw,520px)] p-4 sm:bottom-8 sm:p-5 ${glass}`}
          >
            <h2 className="font-display text-2xl">Cheers, {name}! ☕</h2>
            <p className="mt-1 text-sm text-amber-100/70">
              Thanks for being part of my journey. Drag the cup to spin it, tap to sip
              {tiltOn ? ", tilt your phone to slosh it." : "."}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button onClick={cheers} className="flex items-center gap-2 rounded-xl bg-amber-500/90 px-4 py-3 font-medium text-black">
                <Sparkles className="h-4 w-4" /> Cheers
              </button>
              <KeepsakeActions name={name} />
            </div>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-amber-100/70">
              <button onClick={openBoard} className="flex items-center gap-1 hover:text-amber-50">
                <NotebookPen className="h-4 w-4" /> Find your name on the board
              </button>
              {!tiltOn && isTouchDevice() && tiltNeedsPermission() && (
                <button
                  onClick={async () => setTiltOn(await requestTilt())}
                  className="flex items-center gap-1 hover:text-amber-50"
                >
                  <Smartphone className="h-4 w-4" /> Enable tilt
                </button>
              )}
              <button onClick={reset} className="flex items-center gap-1 hover:text-amber-50">
                <RotateCcw className="h-4 w-4" /> Brew another
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === "cafe" && CAPTIONS[phase] && (
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="pointer-events-none absolute inset-x-0 bottom-10 text-center font-script text-3xl text-amber-100 drop-shadow-lg"
          >
            {CAPTIONS[phase]}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Experience;
