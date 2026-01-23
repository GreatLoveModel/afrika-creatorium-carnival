import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface BloomInvite {
  id: string;
  sender_id: string;
  recipient_email?: string;
  invite_code: string;
  status: 'pending' | 'accepted' | 'expired' | 'cancelled';
  connection_name?: string;
  expires_at: string;
  created_at: string;
}

export function useBloomInvites() {
  const [invites, setInvites] = useState<BloomInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchInvites();
  }, []);

  const fetchInvites = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('bloom_invites')
        .select('*')
        .eq('sender_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setInvites((data || []) as BloomInvite[]);
    } catch (error) {
      console.error('Error fetching invites:', error);
    } finally {
      setLoading(false);
    }
  };

  const createInvite = async (connectionName: string, recipientEmail?: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('bloom_invites')
        .insert({
          sender_id: user.id,
          recipient_email: recipientEmail,
          connection_name: connectionName
        })
        .select()
        .single();

      if (error) throw error;

      // Send email notification if email provided
      if (recipientEmail && data) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('display_name')
          .eq('user_id', user.id)
          .single();

        await supabase.functions.invoke('send-bloom-invite', {
          body: {
            inviteId: data.id,
            recipientEmail,
            senderName: profile?.display_name || 'Someone special',
            connectionName,
            inviteCode: data.invite_code
          }
        });
      }

      await fetchInvites();
      toast({ 
        title: 'Invite created!', 
        description: recipientEmail 
          ? `Invite sent to ${recipientEmail}` 
          : 'Share the link with your loved one'
      });

      return { success: true, invite: data as BloomInvite };
    } catch (error) {
      toast({ title: 'Failed to create invite', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const getInviteByCode = async (code: string) => {
    try {
      const { data, error } = await supabase
        .from('bloom_invites')
        .select('*')
        .eq('invite_code', code)
        .single();

      if (error) throw error;
      return { success: true, invite: data as BloomInvite };
    } catch (error) {
      return { success: false, error };
    }
  };

  const acceptInvite = async (code: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Get the invite
      const { data: invite, error: fetchError } = await supabase
        .from('bloom_invites')
        .select('*')
        .eq('invite_code', code)
        .eq('status', 'pending')
        .single();

      if (fetchError || !invite) throw new Error('Invite not found or expired');

      // Update invite status
      const { error: updateError } = await supabase
        .from('bloom_invites')
        .update({ status: 'accepted' })
        .eq('id', invite.id);

      if (updateError) throw updateError;

      // Create the pulse connection
      const { error: connectionError } = await supabase
        .from('pulse_connections')
        .insert({
          sender_id: invite.sender_id,
          receiver_id: user.id,
          connection_name: invite.connection_name
        });

      if (connectionError) throw connectionError;

      toast({ title: 'Connection established!', description: 'You can now send pulses to each other' });
      return { success: true };
    } catch (error) {
      toast({ title: 'Failed to accept invite', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const cancelInvite = async (inviteId: string) => {
    try {
      const { error } = await supabase
        .from('bloom_invites')
        .update({ status: 'cancelled' })
        .eq('id', inviteId);

      if (error) throw error;

      await fetchInvites();
      toast({ title: 'Invite cancelled' });
      return { success: true };
    } catch (error) {
      toast({ title: 'Failed to cancel invite', variant: 'destructive' });
      return { success: false, error };
    }
  };

  const generateShareLink = (inviteCode: string) => {
    return `${window.location.origin}/connect-bloom/invite/${inviteCode}`;
  };

  return {
    invites,
    loading,
    createInvite,
    getInviteByCode,
    acceptInvite,
    cancelInvite,
    generateShareLink,
    refetch: fetchInvites
  };
}
