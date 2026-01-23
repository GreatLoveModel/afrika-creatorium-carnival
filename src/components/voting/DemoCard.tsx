import { motion } from 'framer-motion';
import { Play, User, MapPin, Music } from 'lucide-react';
import { VoteButton } from './VoteButton';
import { VoteCount } from './VoteCount';
import { Demo } from '@/hooks/useDemos';
import { cn } from '@/lib/utils';

interface DemoCardProps {
  demo: Demo;
  index?: number;
  className?: string;
}

export function DemoCard({ demo, index = 0, className }: DemoCardProps) {
  const statusColors = {
    submitted: 'bg-muted text-muted-foreground',
    in_voting: 'bg-primary/20 text-primary',
    selected: 'bg-accent/20 text-accent',
    live: 'bg-green-500/20 text-green-500',
    archived: 'bg-destructive/20 text-destructive'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={cn(
        "group relative bg-card/60 backdrop-blur-sm rounded-2xl border border-primary/10 overflow-hidden",
        "hover:border-primary/30 transition-all duration-300",
        className
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        {demo.thumbnail_url ? (
          <img 
            src={demo.thumbnail_url} 
            alt={demo.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
            <Music className="w-12 h-12 text-primary/40" />
          </div>
        )}
        
        {/* Play overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center"
          >
            <Play className="w-8 h-8 text-primary-foreground fill-current ml-1" />
          </motion.button>
        </div>

        {/* Status badge */}
        <div className={cn(
          "absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-medium",
          statusColors[demo.status as keyof typeof statusColors]
        )}>
          {demo.status.replace('_', ' ')}
        </div>

        {/* Genre badge */}
        {demo.genre && (
          <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm text-xs font-medium text-foreground">
            {demo.genre}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 space-y-4">
        <div>
          <h3 className="font-display text-xl font-semibold text-foreground line-clamp-1">
            {demo.title}
          </h3>
          {demo.description && (
            <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
              {demo.description}
            </p>
          )}
        </div>

        {/* Creator info */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/20 overflow-hidden flex items-center justify-center">
            {demo.creator?.avatar_url ? (
              <img 
                src={demo.creator.avatar_url} 
                alt={demo.creator.display_name || 'Creator'}
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-5 h-5 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-foreground truncate">
              {demo.creator?.display_name || 'Anonymous Creator'}
            </p>
            {demo.creator?.country && (
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <MapPin className="w-3 h-3" />
                {demo.creator.country}
              </p>
            )}
          </div>
        </div>

        {/* Vote section */}
        <div className="flex items-center justify-between pt-3 border-t border-primary/10">
          <VoteCount demoId={demo.id} initialCount={demo.vote_count} />
          <VoteButton demoId={demo.id} />
        </div>
      </div>
    </motion.div>
  );
}
