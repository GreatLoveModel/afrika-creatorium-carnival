import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Demo {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  demo_url: string | null;
  thumbnail_url: string | null;
  genre: string | null;
  status: string;
  vote_count: number;
  weighted_score: number;
  created_at: string;
  updated_at: string;
  creator?: {
    display_name: string | null;
    avatar_url: string | null;
    country: string | null;
  };
}

export function useDemos(status?: string) {
  const [demos, setDemos] = useState<Demo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDemos = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('creator_demos')
        .select('*')
        .order('weighted_score', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error: fetchError } = await query;

      if (fetchError) throw fetchError;

      // Fetch creator profiles separately
      const demosWithCreators = await Promise.all(
        (data || []).map(async (demo) => {
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name, avatar_url, country')
            .eq('user_id', demo.creator_id)
            .maybeSingle();
          
          return { ...demo, creator: profile || undefined } as Demo;
        })
      );

      setDemos(demosWithCreators);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [status]);

  // Subscribe to realtime updates
  useEffect(() => {
    fetchDemos();

    const channel = supabase
      .channel('demos-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'creator_demos'
        },
        () => {
          fetchDemos();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchDemos]);

  return {
    demos,
    loading,
    error,
    refetch: fetchDemos
  };
}

export function useDemo(demoId: string) {
  const [demo, setDemo] = useState<Demo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDemo = async () => {
      setLoading(true);

      try {
        const { data, error: fetchError } = await supabase
          .from('creator_demos')
          .select('*')
          .eq('id', demoId)
          .single();

        if (fetchError) throw fetchError;

        // Fetch creator profile separately
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name, avatar_url, country')
          .eq('user_id', data.creator_id)
          .maybeSingle();

        setDemo({ ...data, creator: profile || undefined } as Demo);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDemo();

    // Subscribe to realtime updates for this demo
    const channel = supabase
      .channel(`demo-${demoId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'creator_demos',
          filter: `id=eq.${demoId}`
        },
        (payload) => {
          setDemo(prev => prev ? { ...prev, ...payload.new } : null);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [demoId]);

  return { demo, loading, error };
}
