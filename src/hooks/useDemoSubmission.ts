import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export interface DemoSubmission {
  title: string;
  description: string;
  genre: string;
  thumbnailFile?: File;
  demoFile?: File;
}

export function useDemoSubmission() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();

  const uploadFile = async (
    file: File,
    bucket: string,
    path: string
  ): Promise<string | null> => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (error) {
      console.error('Upload error:', error);
      return null;
    }

    // Get public URL
    const { data: urlData } = supabase.storage
      .from(bucket)
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  };

  const submitDemo = useCallback(
    async (submission: DemoSubmission) => {
      if (!user) {
        toast({
          title: 'Sign in required',
          description: 'Please sign in to submit your demo.',
          variant: 'destructive',
        });
        return { error: new Error('Not authenticated') };
      }

      setIsSubmitting(true);
      setUploadProgress(0);

      try {
        let thumbnailUrl: string | null = null;
        let demoUrl: string | null = null;

        // Upload thumbnail if provided
        if (submission.thumbnailFile) {
          setUploadProgress(10);
          const ext = submission.thumbnailFile.name.split('.').pop();
          const thumbnailPath = `${user.id}/${Date.now()}-thumbnail.${ext}`;
          thumbnailUrl = await uploadFile(
            submission.thumbnailFile,
            'creator-demos',
            thumbnailPath
          );
          setUploadProgress(30);
        }

        // Upload demo file if provided
        if (submission.demoFile) {
          setUploadProgress(40);
          const ext = submission.demoFile.name.split('.').pop();
          const demoPath = `${user.id}/${Date.now()}-demo.${ext}`;
          demoUrl = await uploadFile(
            submission.demoFile,
            'creator-demos',
            demoPath
          );
          setUploadProgress(70);
        }

        // Create demo record
        const { data, error } = await supabase
          .from('creator_demos')
          .insert({
            creator_id: user.id,
            title: submission.title,
            description: submission.description,
            genre: submission.genre,
            thumbnail_url: thumbnailUrl,
            demo_url: demoUrl,
            status: 'submitted',
          })
          .select()
          .single();

        setUploadProgress(100);

        if (error) {
          toast({
            title: 'Submission failed',
            description: error.message,
            variant: 'destructive',
          });
          return { error };
        }

        toast({
          title: 'Demo submitted! 🎉',
          description: 'Your demo is now in review. Good luck!',
        });

        return { data };
      } catch (error) {
        toast({
          title: 'Submission failed',
          description: 'An unexpected error occurred.',
          variant: 'destructive',
        });
        return { error };
      } finally {
        setIsSubmitting(false);
        setUploadProgress(0);
      }
    },
    [user, toast]
  );

  const updateDemo = useCallback(
    async (demoId: string, updates: Partial<DemoSubmission>) => {
      if (!user) return { error: new Error('Not authenticated') };

      const updateData: Record<string, unknown> = {};
      
      if (updates.title) updateData.title = updates.title;
      if (updates.description) updateData.description = updates.description;
      if (updates.genre) updateData.genre = updates.genre;

      // Handle file updates if needed
      if (updates.thumbnailFile) {
        const ext = updates.thumbnailFile.name.split('.').pop();
        const thumbnailPath = `${user.id}/${Date.now()}-thumbnail.${ext}`;
        const thumbnailUrl = await uploadFile(
          updates.thumbnailFile,
          'creator-demos',
          thumbnailPath
        );
        if (thumbnailUrl) updateData.thumbnail_url = thumbnailUrl;
      }

      if (updates.demoFile) {
        const ext = updates.demoFile.name.split('.').pop();
        const demoPath = `${user.id}/${Date.now()}-demo.${ext}`;
        const demoUrl = await uploadFile(
          updates.demoFile,
          'creator-demos',
          demoPath
        );
        if (demoUrl) updateData.demo_url = demoUrl;
      }

      const { data, error } = await supabase
        .from('creator_demos')
        .update(updateData)
        .eq('id', demoId)
        .eq('creator_id', user.id)
        .select()
        .single();

      if (error) {
        toast({
          title: 'Update failed',
          description: error.message,
          variant: 'destructive',
        });
        return { error };
      }

      toast({
        title: 'Demo updated!',
        description: 'Your changes have been saved.',
      });

      return { data };
    },
    [user, toast]
  );

  const deleteDemo = useCallback(
    async (demoId: string) => {
      if (!user) return { error: new Error('Not authenticated') };

      const { error } = await supabase
        .from('creator_demos')
        .delete()
        .eq('id', demoId)
        .eq('creator_id', user.id);

      if (error) {
        toast({
          title: 'Delete failed',
          description: error.message,
          variant: 'destructive',
        });
        return { error };
      }

      toast({
        title: 'Demo deleted',
        description: 'Your demo has been removed.',
      });

      return { success: true };
    },
    [user, toast]
  );

  return {
    submitDemo,
    updateDemo,
    deleteDemo,
    isSubmitting,
    uploadProgress,
  };
}
