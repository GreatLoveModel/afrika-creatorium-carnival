import { motion } from 'framer-motion';
import { Music, Loader2 } from 'lucide-react';
import { DemoCard } from './DemoCard';
import { useDemos } from '@/hooks/useDemos';

interface VotingGridProps {
  status?: string;
  maxItems?: number;
}

export function VotingGrid({ status = 'in_voting', maxItems }: VotingGridProps) {
  const { demos, loading, error } = useDemos(status);
  
  const displayDemos = maxItems ? demos.slice(0, maxItems) : demos;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-destructive">Failed to load demos: {error}</p>
      </div>
    );
  }

  if (demos.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20"
      >
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
          <Music className="w-10 h-10 text-primary/60" />
        </div>
        <h3 className="font-display text-2xl text-foreground mb-2">No Demos Yet</h3>
        <p className="text-muted-foreground max-w-md mx-auto">
          Demos currently {status === 'in_voting' ? 'open for voting' : `with status "${status}"`} will appear here.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayDemos.map((demo, index) => (
        <DemoCard key={demo.id} demo={demo} index={index} />
      ))}
    </div>
  );
}
