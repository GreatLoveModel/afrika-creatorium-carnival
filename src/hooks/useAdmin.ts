import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

interface AdminStats {
  totalUsers: number;
  totalDemos: number;
  totalVotes: number;
  totalEvents: number;
}

interface UserWithRoles {
  id: string;
  user_id: string;
  display_name: string | null;
  avatar_url: string | null;
  is_creator: boolean | null;
  country: string | null;
  discipline: string | null;
  created_at: string;
  user_roles: { role: string }[];
}

interface Demo {
  id: string;
  title: string;
  description: string | null;
  status: string | null;
  genre: string | null;
  vote_count: number | null;
  weighted_score: number | null;
  created_at: string;
  creator_id: string;
  profiles?: { display_name: string | null };
}

export function useAdmin() {
  const { user, session } = useAuth();
  const queryClient = useQueryClient();
  const [isAdmin, setIsAdmin] = useState(false);

  // Check if current user is admin
  useEffect(() => {
    async function checkAdmin() {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .single();

      setIsAdmin(!!data);
    }

    checkAdmin();
  }, [user]);

  // Get platform stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async (): Promise<AdminStats> => {
      if (!session?.access_token) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('admin-content', {
        body: { action: 'get-stats' },
      });

      if (error) throw error;
      return data.stats;
    },
    enabled: isAdmin && !!session,
  });

  // Get all users
  const { data: users, isLoading: usersLoading, refetch: refetchUsers } = useQuery({
    queryKey: ['admin-users'],
    queryFn: async (): Promise<UserWithRoles[]> => {
      if (!session?.access_token) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('admin-manage-users', {
        body: { action: 'list' },
      });

      if (error) throw error;
      return data.users;
    },
    enabled: isAdmin && !!session,
  });

  // Get all demos
  const { data: demos, isLoading: demosLoading, refetch: refetchDemos } = useQuery({
    queryKey: ['admin-demos'],
    queryFn: async (): Promise<Demo[]> => {
      if (!session?.access_token) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('admin-content', {
        body: { action: 'list-demos' },
      });

      if (error) throw error;
      return data.demos;
    },
    enabled: isAdmin && !!session,
  });

  // Assign role mutation
  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-manage-users', {
        body: { action: 'assign-role', userId, role },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Role assigned successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to assign role');
    },
  });

  // Remove role mutation
  const removeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-manage-users', {
        body: { action: 'remove-role', userId, role },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Role removed successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to remove role');
    },
  });

  // Update demo status mutation
  const updateDemoStatusMutation = useMutation({
    mutationFn: async ({ demoId, status }: { demoId: string; status: string }) => {
      const { data, error } = await supabase.functions.invoke('admin-content', {
        body: { action: 'update-demo-status', demoId, status },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Demo status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-demos'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to update demo');
    },
  });

  // Delete demo mutation
  const deleteDemoMutation = useMutation({
    mutationFn: async (demoId: string) => {
      const { data, error } = await supabase.functions.invoke('admin-content', {
        body: { action: 'delete-demo', demoId },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success('Demo deleted');
      queryClient.invalidateQueries({ queryKey: ['admin-demos'] });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete demo');
    },
  });

  // Register first admin (public, no auth required)
  const registerFirstAdmin = async (email: string, password: string, displayName?: string) => {
    const deviceId = crypto.randomUUID();
    localStorage.setItem('admin-device-id', deviceId);

    const { data, error } = await supabase.functions.invoke('register-first-admin', {
      body: { email, password, displayName, deviceId },
    });

    if (error) {
      throw new Error(error.message || 'Failed to register admin');
    }

    return data;
  };

  return {
    isAdmin,
    stats,
    statsLoading,
    users,
    usersLoading,
    refetchUsers,
    demos,
    demosLoading,
    refetchDemos,
    assignRole: assignRoleMutation.mutate,
    removeRole: removeRoleMutation.mutate,
    updateDemoStatus: updateDemoStatusMutation.mutate,
    deleteDemo: deleteDemoMutation.mutate,
    registerFirstAdmin,
    isAssigningRole: assignRoleMutation.isPending,
    isUpdatingDemo: updateDemoStatusMutation.isPending,
  };
}
