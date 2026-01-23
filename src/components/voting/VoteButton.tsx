import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Compass, Users, Check, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useVoting, VoteType } from '@/hooks/useVoting';
import { cn } from '@/lib/utils';

interface VoteButtonProps {
  demoId: string;
  variant?: 'compact' | 'full';
  className?: string;
}

const voteOptions: { type: VoteType; icon: typeof Heart; label: string; description: string }[] = [
  { type: 'support', icon: Heart, label: 'Support', description: 'Show your support' },
  { type: 'direction', icon: Compass, label: 'Direction', description: 'Guide their direction' },
  { type: 'collaboration', icon: Users, label: 'Collaborate', description: 'Express interest in collaboration' }
];

export function VoteButton({ demoId, variant = 'compact', className }: VoteButtonProps) {
  const { vote, removeVote, loading, hasVoted, userVote } = useVoting(demoId);
  const [showOptions, setShowOptions] = useState(false);

  const handleVote = async (voteType: VoteType) => {
    if (hasVoted && userVote === voteType) {
      await removeVote(demoId);
    } else {
      await vote(demoId, voteType);
    }
    setShowOptions(false);
  };

  if (variant === 'compact') {
    return (
      <motion.div className={cn("relative", className)}>
        <Button
          variant={hasVoted ? "golden" : "connection"}
          size="sm"
          onClick={() => hasVoted ? removeVote(demoId) : handleVote('support')}
          disabled={loading}
          className="gap-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : hasVoted ? (
            <>
              <Check className="w-4 h-4" />
              Voted
            </>
          ) : (
            <>
              <Heart className="w-4 h-4" />
              Vote
            </>
          )}
        </Button>
      </motion.div>
    );
  }

  return (
    <div className={cn("relative", className)}>
      <Button
        variant={hasVoted ? "golden" : "connection"}
        onClick={() => setShowOptions(!showOptions)}
        disabled={loading}
        className="gap-2 w-full"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : hasVoted ? (
          <>
            <Check className="w-5 h-5" />
            <span>You voted: {userVote}</span>
          </>
        ) : (
          <>
            <Heart className="w-5 h-5" />
            <span>Cast Your Vote</span>
          </>
        )}
      </Button>

      <AnimatePresence>
        {showOptions && !hasVoted && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 right-0 mt-2 bg-card/95 backdrop-blur-lg rounded-xl border border-primary/20 overflow-hidden z-50"
          >
            {voteOptions.map((option) => (
              <button
                key={option.type}
                onClick={() => handleVote(option.type)}
                className="w-full flex items-center gap-3 p-4 hover:bg-primary/10 transition-colors text-left"
              >
                <option.icon className="w-5 h-5 text-primary" />
                <div>
                  <p className="font-medium text-foreground">{option.label}</p>
                  <p className="text-sm text-muted-foreground">{option.description}</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
