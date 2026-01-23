import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export interface PulseConnection {
  id: string;
  sender_id: string;
  receiver_id: string;
  connection_name: string | null;
  is_active: boolean;
  created_at: string;
  receiver_profile?: {
    display_name: string | null;
    avatar_url: string | null;
  };
}

export interface Pulse {
  id: string;
  connection_id: string;
  sender_id: string;
  pulse_type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support';
  intensity: number;
  message: string | null;
  is_read: boolean;
  created_at: string;
}

const PULSE_TYPES = {
  thinking_of_you: { label: 'Thinking of You', color: 'accent' },
  encouragement: { label: 'Encouragement', color: 'emerald' },
  celebration: { label: 'Celebration', color: 'amber' },
  support: { label: 'Support', color: 'blue' },
};

export function useConnectBloom() {
  const [connections, setConnections] = useState<PulseConnection[]>([]);
  const [receivedPulses, setReceivedPulses] = useState<Pulse[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch connections
  const fetchConnections = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('pulse_connections')
      .select('*')
      .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
      .eq('is_active', true);

    if (error) {
      console.error('Error fetching connections:', error);
      return;
    }

    // Fetch receiver profiles separately
    const connectionsWithProfiles: PulseConnection[] = [];
    for (const conn of data || []) {
      const otherUserId = conn.sender_id === user.id ? conn.receiver_id : conn.sender_id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name, avatar_url')
        .eq('user_id', otherUserId)
        .single();

      connectionsWithProfiles.push({
        ...conn,
        receiver_profile: profile || undefined,
      });
    }

    setConnections(connectionsWithProfiles);
    setLoading(false);
  }, [user]);

  // Fetch unread pulses
  const fetchPulses = useCallback(async () => {
    if (!user) return;

    const connectionIds = connections.map((c) => c.id);
    if (connectionIds.length === 0) return;

    const { data, error } = await supabase
      .from('pulses')
      .select('*')
      .in('connection_id', connectionIds)
      .neq('sender_id', user.id)
      .eq('is_read', false)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching pulses:', error);
      return;
    }

    setReceivedPulses((data || []).map(p => ({
      ...p,
      pulse_type: p.pulse_type as Pulse['pulse_type'],
    })));
  }, [user, connections]);

  // Send a pulse
  const sendPulse = useCallback(
    async (
      connectionId: string,
      pulseType: Pulse['pulse_type'] = 'thinking_of_you',
      intensity: number = 1,
      message?: string
    ) => {
      if (!user) return { error: new Error('Not authenticated') };

      const { data, error } = await supabase.from('pulses').insert({
        connection_id: connectionId,
        sender_id: user.id,
        pulse_type: pulseType,
        intensity,
        message: message || null,
      }).select().single();

      if (error) {
        toast({
          title: 'Failed to send pulse',
          description: error.message,
          variant: 'destructive',
        });
        return { error };
      }

      toast({
        title: 'Pulse sent! 💫',
        description: `Your ${PULSE_TYPES[pulseType].label} was delivered.`,
      });

      return { data };
    },
    [user, toast]
  );

  // Mark pulse as read
  const markPulseAsRead = useCallback(async (pulseId: string) => {
    const { error } = await supabase
      .from('pulses')
      .update({ is_read: true })
      .eq('id', pulseId);

    if (!error) {
      setReceivedPulses((prev) => prev.filter((p) => p.id !== pulseId));
    }
  }, []);

  // Create a connection
  const createConnection = useCallback(
    async (receiverEmail: string, connectionName: string) => {
      if (!user) return { error: new Error('Not authenticated') };

      // Find user by email via profiles
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('user_id', receiverEmail);

      // For now, we'll need to find user by their ID or implement an invite system
      toast({
        title: 'Connection feature',
        description: 'Invite system coming soon. For now, connect using user IDs.',
      });

      return { error: new Error('Invite system not yet implemented') };
    },
    [user, toast]
  );

  // Subscribe to real-time pulses
  useEffect(() => {
    if (!user || connections.length === 0) return;

    const channel = supabase
      .channel('pulses-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'pulses',
        },
        (payload) => {
          const pulse = payload.new as Pulse;
          
          // Only show if it's for one of our connections and we're the receiver
          const isOurConnection = connections.some((c) => c.id === pulse.connection_id);
          if (isOurConnection && pulse.sender_id !== user.id) {
            setReceivedPulses((prev) => [pulse, ...prev]);
            
            toast({
              title: '💫 New Pulse Received!',
              description: `Someone is ${PULSE_TYPES[pulse.pulse_type as keyof typeof PULSE_TYPES]?.label.toLowerCase() || 'thinking of you'}`,
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, connections, toast]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  useEffect(() => {
    if (connections.length > 0) {
      fetchPulses();
    }
  }, [connections, fetchPulses]);

  return {
    connections,
    receivedPulses,
    loading,
    sendPulse,
    markPulseAsRead,
    createConnection,
    refetch: fetchConnections,
    PULSE_TYPES,
  };
}
