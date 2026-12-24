import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coffee, Linkedin, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchRecipients, Recipient, subscribeRecipients } from "@/experience/recipients";

const Dashboard = () => {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchRecipients().then((list) => {
      if (active) {
        setRecipients(list);
        setLoading(false);
      }
    });

    const unsubscribe = subscribeRecipients((recipient) => {
      setRecipients((previous) =>
        previous.some((item) => item.id === recipient.id) ? previous : [recipient, ...previous],
      );
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <main className="min-h-screen bg-background p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <Link to="/" className="inline-block mb-6 text-muted-foreground hover:text-foreground transition-colors text-sm">
            ← Back to coffee
          </Link>
          <h1 className="text-3xl md:text-4xl font-display font-semibold text-foreground mb-2">
            Coffee Recipients ☕
          </h1>
          <p className="text-muted-foreground font-body">
            Names and LinkedIn profiles from each brew — tap a link to reach out
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-center gap-2 mb-8 text-accent"
        >
          <Users className="w-5 h-5" />
          <span className="font-medium">{recipients.length} coffees served</span>
        </motion.div>

        {/* List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center text-muted-foreground py-12">
              Loading...
            </div>
          ) : recipients.length === 0 ? (
            <div className="text-center text-muted-foreground py-12">
              No coffee recipients yet. Be the first!
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {recipients.map((recipient, index) => (
                <motion.div
                  key={recipient.id}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  transition={{ delay: index * 0.03 }}
                  layout
                  className="flex items-center gap-4 p-4 bg-card/50 border border-border/50 rounded-xl backdrop-blur-sm"
                >
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center">
                    <Coffee className="w-5 h-5 text-accent" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">
                      {recipient.name}
                    </p>
                    {recipient.linkedin_url ? (
                      <a
                        href={recipient.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 flex items-center gap-1.5 truncate text-sm text-accent hover:underline"
                      >
                        <Linkedin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">
                          {recipient.linkedin_url.replace(/^https?:\/\//, "")}
                        </span>
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">No LinkedIn saved</p>
                    )}
                    <p className="text-sm text-muted-foreground">
                      {formatTime(recipient.created_at)}
                    </p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </main>
  );
};

export default Dashboard;
