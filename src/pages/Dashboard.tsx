import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Coffee, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

interface CoffeeRecipient {
  id: string;
  name: string;
  created_at: string;
}

const Dashboard = () => {
  const [recipients, setRecipients] = useState<CoffeeRecipient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch initial data
    const fetchRecipients = async () => {
      const { data, error } = await supabase
        .from("coffee_recipients")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching recipients:", error);
      } else {
        setRecipients(data || []);
      }
      setLoading(false);
    };

    fetchRecipients();

    // Subscribe to real-time updates
    const channel = supabase
      .channel("coffee-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "coffee_recipients",
        },
        (payload) => {
          setRecipients((prev) => [payload.new as CoffeeRecipient, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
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
            Real-time list of everyone who grabbed a virtual coffee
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
