import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { useToast } from './use-toast';

export type VoteType = 'support' | 'direction' | 'collaboration';

interface VoteResult {
  success: boolean;
  error?: string;
  rateLimited?: boolean;
}

export function useVoting(demoId?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const [userVote, setUserVote] = useState<VoteType | null>(null);

  // Check if user has already voted on this demo
  useEffect(() => {
    if (!user || !demoId) return;

    const checkVote = async () => {
      const { data } = await supabase
        .from('votes')
        .select('vote_type')
        .eq('user_id', user.id)
        .eq('demo_id', demoId)
        .maybeSingle();

      if (data) {
        setHasVoted(true);
        setUserVote(data.vote_type as VoteType);
      }
    };

    checkVote();
  }, [user, demoId]);

  const checkRateLimit = useCallback(async (): Promise<boolean> => {
    if (!user) return false;

    const { data } = await supabase
      .rpc('check_vote_rate_limit', { _user_id: user.id });

    return data ?? false;
  }, [user]);

  const getVoteWeight = useCallback(async (): Promise<number> => {
    if (!user) return 1.0;

    const { data } = await supabase
      .rpc('calculate_vote_weight', { _user_id: user.id });

    return data ?? 1.0;
  }, [user]);

  const vote = useCallback(async (
    targetDemoId: string,
    voteType: VoteType = 'support'
  ): Promise<VoteResult> => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to vote",
        variant: "destructive"
      });
      return { success: false, error: 'Not authenticated' };
    }

    setLoading(true);

    try {
      // Check rate limit
      const canVote = await checkRateLimit();
      if (!canVote) {
        toast({
          title: "Rate Limited",
          description: "You've reached your voting limit. Please try again later.",
          variant: "destructive"
        });
        return { success: false, rateLimited: true };
      }

      // Get engagement-weighted vote weight
      const weight = await getVoteWeight();

      // Simple device fingerprint (browser info)
      const deviceFingerprint = btoa(
        navigator.userAgent + navigator.language + screen.width
      ).slice(0, 32);

      const { error } = await supabase
        .from('votes')
        .insert({
          user_id: user.id,
          demo_id: targetDemoId,
          vote_type: voteType,
          weight,
          device_fingerprint: deviceFingerprint
        });

      if (error) {
        if (error.code === '23505') {
          toast({
            title: "Already Voted",
            description: "You've already voted on this demo",
            variant: "destructive"
          });
          return { success: false, error: 'Already voted' };
        }
        throw error;
      }

      setHasVoted(true);
      setUserVote(voteType);

      toast({
        title: "Vote Recorded!",
        description: `Your ${voteType} vote has been counted`,
      });

      return { success: true };
    } catch (error: any) {
      toast({
        title: "Vote Failed",
        description: error.message,
        variant: "destructive"
      });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, [user, checkRateLimit, getVoteWeight, toast]);

  const removeVote = useCallback(async (targetDemoId: string): Promise<VoteResult> => {
    if (!user) return { success: false, error: 'Not authenticated' };

    setLoading(true);

    try {
      const { error } = await supabase
        .from('votes')
        .delete()
        .eq('user_id', user.id)
        .eq('demo_id', targetDemoId);

      if (error) throw error;

      setHasVoted(false);
      setUserVote(null);

      toast({
        title: "Vote Removed",
        description: "Your vote has been removed",
      });

      return { success: true };
    } catch (error: any) {
      toast({
        title: "Failed to Remove Vote",
        description: error.message,
        variant: "destructive"
      });
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  return {
    vote,
    removeVote,
    loading,
    hasVoted,
    userVote
  };
}
