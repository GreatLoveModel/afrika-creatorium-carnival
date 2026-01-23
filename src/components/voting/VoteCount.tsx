import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface VoteCountProps {
  demoId: string;
  initialCount?: number;
  showWeighted?: boolean;
  className?: string;
}

export function VoteCount({ demoId, initialCount = 0, showWeighted = false, className }: VoteCountProps) {
  const [count, setCount] = useState(initialCount);
  const [weightedScore, setWeightedScore] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Fetch initial count
    const fetchCount = async () => {
      const { data } = await supabase
        .from('creator_demos')
        .select('vote_count, weighted_score')
        .eq('id', demoId)
        .single();

      if (data) {
        setCount(data.vote_count);
        setWeightedScore(data.weighted_score);
      }
    };

    fetchCount();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`vote-count-${demoId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'creator_demos',
          filter: `id=eq.${demoId}`
        },
        (payload) => {
          const newCount = payload.new.vote_count;
          const newWeighted = payload.new.weighted_score;
          
          if (newCount !== count) {
            setIsAnimating(true);
            setTimeout(() => setIsAnimating(false), 500);
          }
          
          setCount(newCount);
          setWeightedScore(newWeighted);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [demoId, count]);

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <motion.div 
        className="flex items-center gap-2"
        animate={isAnimating ? { scale: [1, 1.2, 1] } : {}}
      >
        <Heart className="w-5 h-5 text-primary fill-primary/30" />
        <AnimatePresence mode="wait">
          <motion.span
            key={count}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="font-semibold text-foreground"
          >
            {count.toLocaleString()}
          </motion.span>
        </AnimatePresence>
        <span className="text-muted-foreground text-sm">votes</span>
      </motion.div>

      {showWeighted && (
        <div className="flex items-center gap-2 text-sm">
          <TrendingUp className="w-4 h-4 text-accent" />
          <span className="text-muted-foreground">
            Score: <span className="text-foreground font-medium">{weightedScore.toFixed(1)}</span>
          </span>
        </div>
      )}
    </div>
  );
}
