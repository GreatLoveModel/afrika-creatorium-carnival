import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface LiveEvent {
  id: string;
  title: string;
  description?: string;
  creator_id: string;
  status: 'scheduled' | 'live' | 'ended';
  scheduled_at?: string;
  started_at?: string;
  ended_at?: string;
  broadcast_url?: string;
  crowd_pulse_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface EventVote {
  id: string;
  event_id: string;
  user_id: string;
  demo_id?: string;
  vote_type: string;
  intensity: number;
  created_at: string;
}

export interface CrowdPulse {
  id: string;
  event_id: string;
  user_id: string;
  pulse_type: 'energy' | 'love' | 'fire' | 'wave';
  intensity: number;
  created_at: string;
}

export function useLiveEvent(eventId?: string) {
  const [event, setEvent] = useState<LiveEvent | null>(null);
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [votes, setVotes] = useState<EventVote[]>([]);
  const [crowdPulses, setCrowdPulses] = useState<CrowdPulse[]>([]);
  const [pulseAggregates, setPulseAggregates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    if (eventId) {
      fetchEvent(eventId);
      subscribeToEvent(eventId);
    } else {
      fetchEvents();
    }
  }, [eventId]);

  const fetchEvents = async () => {
    try {
      const { data, error } = await supabase
        .from('live_events')
        .select('*')
        .order('scheduled_at', { ascending: true });

      if (error) throw error;
      setEvents((data || []) as LiveEvent[]);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvent = async (id: string) => {
    try {
      const { data: eventData, error: eventError } = await supabase
        .from('live_events')
        .select('*')
        .eq('id', id)
        .single();

      if (eventError) throw eventError;
      setEvent(eventData as LiveEvent);

      // Fetch votes
      const { data: votesData } = await supabase
        .from('event_votes')
        .select('*')
        .eq('event_id', id);

      setVotes((votesData || []) as EventVote[]);

      // Fetch recent crowd pulses (last 30 seconds for visualization)
      const thirtySecondsAgo = new Date(Date.now() - 30000).toISOString();
      const { data: pulsesData } = await supabase
        .from('crowd_pulses')
        .select('*')
        .eq('event_id', id)
        .gte('created_at', thirtySecondsAgo);

      setCrowdPulses((pulsesData || []) as CrowdPulse[]);
      aggregatePulses((pulsesData || []) as CrowdPulse[]);
    } catch (error) {
      console.error('Error fetching event:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToEvent = (id: string) => {
    const votesChannel = supabase
      .channel(`event-votes-${id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'event_votes', filter: `event_id=eq.${id}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setVotes(prev => [...prev, payload.new as EventVote]);
          }
        }
      )
      .subscribe();

    const pulsesChannel = supabase
      .channel(`crowd-pulses-${id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'crowd_pulses', filter: `event_id=eq.${id}` },
        (payload) => {
          const newPulse = payload.new as CrowdPulse;
          setCrowdPulses(prev => {
            const updated = [...prev, newPulse].filter(
              p => new Date(p.created_at).getTime() > Date.now() - 30000
            );
            aggregatePulses(updated);
            return updated;
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(votesChannel);
      supabase.removeChannel(pulsesChannel);
    };
  };

  const aggregatePulses = (pulses: CrowdPulse[]) => {
    const aggregates: Record<string, number> = { energy: 0, love: 0, fire: 0, wave: 0 };
    pulses.forEach(p => {
      aggregates[p.pulse_type] = (aggregates[p.pulse_type] || 0) + p.intensity;
    });
    setPulseAggregates(aggregates);
  };

  const sendCrowdPulse = async (pulseType: 'energy' | 'love' | 'fire' | 'wave', intensity: number = 1) => {
    if (!eventId) return { success: false };

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('crowd_pulses')
        .insert({
          event_id: eventId,
          user_id: user.id,
          pulse_type: pulseType,
          intensity
        });

      if (error) throw error;
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  const castEventVote = async (demoId: string, voteType: string = 'support', intensity: number = 1) => {
    if (!eventId) return { success: false };

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { error } = await supabase
        .from('event_votes')
        .upsert({
          event_id: eventId,
          user_id: user.id,
          demo_id: demoId,
          vote_type: voteType,
          intensity
        }, { onConflict: 'event_id,user_id,demo_id' });

      if (error) throw error;
      toast({ title: 'Vote cast!' });
      return { success: true };
    } catch (error) {
      toast({ title: 'Failed to vote', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const createEvent = async (eventData: { title: string; description?: string; scheduled_at?: string }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('live_events')
        .insert([{
          title: eventData.title,
          description: eventData.description || null,
          scheduled_at: eventData.scheduled_at || null,
          creator_id: user.id,
          status: 'scheduled',
          crowd_pulse_enabled: true
        }])
        .select()
        .single();

      if (error) throw error;
      toast({ title: 'Event created!' });
      return { success: true, event: data as LiveEvent };
    } catch (error) {
      toast({ title: 'Failed to create event', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const startEvent = async () => {
    if (!eventId) return { success: false };

    try {
      const { error } = await supabase
        .from('live_events')
        .update({ status: 'live', started_at: new Date().toISOString() })
        .eq('id', eventId);

      if (error) throw error;
      await fetchEvent(eventId);
      toast({ title: 'Event is now LIVE!' });
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  const endEvent = async () => {
    if (!eventId) return { success: false };

    try {
      const { error } = await supabase
        .from('live_events')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('id', eventId);

      if (error) throw error;
      await fetchEvent(eventId);
      toast({ title: 'Event ended' });
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  };

  return {
    event,
    events,
    votes,
    crowdPulses,
    pulseAggregates,
    loading,
    sendCrowdPulse,
    castEventVote,
    createEvent,
    startEvent,
    endEvent,
    refetch: eventId ? () => fetchEvent(eventId) : fetchEvents
  };
}
