import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AIGeneration {
  id: string;
  user_id: string;
  type: 'music' | 'remix' | 'lyrics' | 'collab_match';
  prompt: string;
  parameters: Record<string, unknown>;
  result_url?: string;
  result_data?: Record<string, unknown>;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  credits_used: number;
  created_at: string;
}

export interface CollaborationProfile {
  id: string;
  user_id: string;
  genres: string[];
  instruments: string[];
  skills: string[];
  bio?: string;
  looking_for: string[];
  availability: 'open' | 'busy' | 'closed';
  portfolio_urls: string[];
  match_score: number;
  created_at: string;
  updated_at: string;
}

export interface CollaborationMatch {
  id: string;
  user_a_id: string;
  user_b_id: string;
  match_score: number;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  ai_reason?: string;
  created_at: string;
  profile?: CollaborationProfile;
}

export function useCreatoriumAI() {
  const [generations, setGenerations] = useState<AIGeneration[]>([]);
  const [collabProfile, setCollabProfile] = useState<CollaborationProfile | null>(null);
  const [matches, setMatches] = useState<CollaborationMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      // Fetch generations
      const { data: genData } = await supabase
        .from('ai_generations')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setGenerations((genData || []) as AIGeneration[]);

      // Fetch collab profile
      const { data: profileData } = await supabase
        .from('collaboration_profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileData) {
        setCollabProfile(profileData as CollaborationProfile);
      }

      // Fetch matches
      const { data: matchData } = await supabase
        .from('collaboration_matches')
        .select('*')
        .or(`user_a_id.eq.${user.id},user_b_id.eq.${user.id}`)
        .order('match_score', { ascending: false });

      if (matchData) {
        // Fetch profiles for matches
        const otherUserIds = matchData.map(m => 
          m.user_a_id === user.id ? m.user_b_id : m.user_a_id
        );
        
        const { data: profiles } = await supabase
          .from('collaboration_profiles')
          .select('*')
          .in('user_id', otherUserIds);

        const matchesWithProfiles = matchData.map(m => ({
          ...m,
          profile: profiles?.find(p => 
            p.user_id === (m.user_a_id === user.id ? m.user_b_id : m.user_a_id)
          )
        }));

        setMatches(matchesWithProfiles as CollaborationMatch[]);
      }
    } catch (error) {
      console.error('Error fetching Creatorium data:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateMusic = async (prompt: string, parameters: Record<string, unknown> = {}) => {
    setGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Create generation record
      const { data: generation, error: insertError } = await supabase
        .from('ai_generations')
        .insert([{
          user_id: user.id,
          type: 'music',
          prompt,
          parameters: parameters as unknown as Record<string, never>,
          status: 'processing'
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      // Call AI edge function
      const { data, error } = await supabase.functions.invoke('creatorium-generate', {
        body: { 
          type: 'music',
          prompt,
          parameters,
          generationId: generation.id
        }
      });

      if (error) throw error;

      await fetchData();
      toast({ title: 'Music generated!', description: 'Your demo is ready' });
      return { success: true, generation: data };
    } catch (error) {
      toast({ title: 'Generation failed', variant: 'destructive' });
      return { success: false, error };
    } finally {
      setGenerating(false);
    }
  };

  const generateRemix = async (originalUrl: string, remixStyle: string, parameters: Record<string, unknown> = {}) => {
    setGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: generation, error: insertError } = await supabase
        .from('ai_generations')
        .insert([{
          user_id: user.id,
          type: 'remix',
          prompt: remixStyle,
          parameters: { ...parameters, originalUrl } as unknown as Record<string, never>,
          status: 'processing'
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      const { data, error } = await supabase.functions.invoke('creatorium-generate', {
        body: { 
          type: 'remix',
          originalUrl,
          remixStyle,
          parameters,
          generationId: generation.id
        }
      });

      if (error) throw error;

      await fetchData();
      toast({ title: 'Remix created!', description: 'Your remix is ready' });
      return { success: true, generation: data };
    } catch (error) {
      toast({ title: 'Remix failed', variant: 'destructive' });
      return { success: false, error };
    } finally {
      setGenerating(false);
    }
  };

  const generateLyrics = async (theme: string, style: string, parameters: Record<string, unknown> = {}) => {
    setGenerating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data: generation, error: insertError } = await supabase
        .from('ai_generations')
        .insert([{
          user_id: user.id,
          type: 'lyrics',
          prompt: `${theme} - ${style}`,
          parameters: parameters as unknown as Record<string, never>,
          status: 'processing'
        }])
        .select()
        .single();

      if (insertError) throw insertError;

      const { data, error } = await supabase.functions.invoke('creatorium-generate', {
        body: { 
          type: 'lyrics',
          theme,
          style,
          parameters,
          generationId: generation.id
        }
      });

      if (error) throw error;

      await fetchData();
      toast({ title: 'Lyrics generated!' });
      return { success: true, generation: data };
    } catch (error) {
      toast({ title: 'Generation failed', variant: 'destructive' });
      return { success: false, error };
    } finally {
      setGenerating(false);
    }
  };

  const updateCollabProfile = async (profileData: Partial<CollaborationProfile>) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('collaboration_profiles')
        .upsert({ ...profileData, user_id: user.id }, { onConflict: 'user_id' })
        .select()
        .single();

      if (error) throw error;

      setCollabProfile(data as CollaborationProfile);
      toast({ title: 'Profile updated!' });
      return { success: true, profile: data };
    } catch (error) {
      toast({ title: 'Failed to update profile', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const findCollaborators = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('creatorium-generate', {
        body: { type: 'collab_match' }
      });

      if (error) throw error;

      await fetchData();
      toast({ title: 'Found potential collaborators!' });
      return { success: true, matches: data };
    } catch (error) {
      toast({ title: 'Failed to find collaborators', variant: 'destructive' });
      return { success: false, error };
    } finally {
      setGenerating(false);
    }
  };

  const respondToMatch = async (matchId: string, accept: boolean) => {
    try {
      const { error } = await supabase
        .from('collaboration_matches')
        .update({ status: accept ? 'accepted' : 'rejected' })
        .eq('id', matchId);

      if (error) throw error;

      await fetchData();
      toast({ title: accept ? 'Match accepted!' : 'Match declined' });
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  return {
    generations,
    collabProfile,
    matches,
    loading,
    generating,
    generateMusic,
    generateRemix,
    generateLyrics,
    updateCollabProfile,
    findCollaborators,
    respondToMatch,
    refetch: fetchData
  };
}
