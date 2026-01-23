import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { useDemoSubmission } from '@/hooks/useDemoSubmission';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Loader2, Upload, Music, Image, Check, FileAudio } from 'lucide-react';
import { cn } from '@/lib/utils';

const genres = [
  'Afrobeats', 'Amapiano', 'Highlife', 'Afro-Soul', 'Afro-Pop',
  'Afro-Fusion', 'Gospel', 'Hip-Hop', 'R&B', 'Electronic', 'Other'
];

export default function DemoSubmission() {
  const { user, loading: authLoading } = useAuth();
  const { submitDemo, isSubmitting, uploadProgress } = useDemoSubmission();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [demoFile, setDemoFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setThumbnailFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setThumbnailPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDemoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDemoFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const { error } = await submitDemo({
      title,
      description,
      genre,
      thumbnailFile: thumbnailFile || undefined,
      demoFile: demoFile || undefined,
    });

    if (!error) {
      navigate('/dashboard/creator');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <header className="sticky top-0 z-50 glass border-b border-border/50">
          <div className="container flex items-center justify-between h-16 px-4">
            <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span className="text-sm">Home</span>
            </Link>
            <ACCLogo size="sm" variant="dark" />
            <div className="w-16" />
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center px-6">
          <div className="text-center">
            <Music className="w-16 h-16 text-accent mx-auto mb-4" />
            <h1 className="font-display text-2xl text-foreground mb-4">Sign in to submit</h1>
            <p className="text-muted-foreground mb-6">
              Create an account or sign in to submit your demo to ACC.
            </p>
            <div className="flex gap-4 justify-center">
              <Button variant="hero" asChild>
                <Link to="/auth/signup">Create Account</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/auth/login">Sign In</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link to="/dashboard/creator" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Dashboard</span>
          </Link>
          <ACCLogo size="sm" variant="dark" />
          <div className="w-16" />
        </div>
      </header>

      <div className="container max-w-2xl mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Music className="w-5 h-5 text-accent" />
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">Submit Demo</span>
            </div>
            <h1 className="font-display text-3xl text-foreground mb-2">
              Share Your Creation
            </h1>
            <p className="text-muted-foreground">
              Upload your demo to enter the Afrika Creatorium Carnival
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Demo Title *</Label>
              <Input
                id="title"
                placeholder="Give your demo a memorable title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="h-12"
              />
            </div>

            {/* Genre */}
            <div className="space-y-2">
              <Label>Genre *</Label>
              <div className="flex flex-wrap gap-2">
                {genres.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGenre(g)}
                    className={cn(
                      'px-4 py-2 rounded-full text-sm transition-all',
                      genre === g
                        ? 'bg-accent text-accent-foreground'
                        : 'bg-muted text-muted-foreground hover:bg-accent/20'
                    )}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Tell us about your demo, your inspiration, and what makes it unique..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={4}
              />
            </div>

            {/* Thumbnail Upload */}
            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div
                className={cn(
                  'relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer hover:border-accent/50',
                  thumbnailPreview ? 'border-accent' : 'border-border'
                )}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleThumbnailChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {thumbnailPreview ? (
                  <div className="relative">
                    <img
                      src={thumbnailPreview}
                      alt="Preview"
                      className="max-h-48 mx-auto rounded-lg"
                    />
                    <div className="absolute top-2 right-2 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                ) : (
                  <>
                    <Image className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click or drag to upload cover image
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      JPG, PNG, or WEBP (recommended 1200x1200)
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Demo File Upload */}
            <div className="space-y-2">
              <Label>Demo File *</Label>
              <div
                className={cn(
                  'relative border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer hover:border-accent/50',
                  demoFile ? 'border-accent bg-accent/5' : 'border-border'
                )}
              >
                <input
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleDemoFileChange}
                  required
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {demoFile ? (
                  <div className="flex items-center justify-center gap-3">
                    <FileAudio className="w-10 h-10 text-accent" />
                    <div className="text-left">
                      <p className="font-medium text-foreground">{demoFile.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(demoFile.size / (1024 * 1024)).toFixed(2)} MB
                      </p>
                    </div>
                    <div className="w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Click or drag to upload your demo
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      MP3, WAV, MP4, or MOV (max 100MB)
                    </p>
                  </>
                )}
              </div>
            </div>

            {/* Upload Progress */}
            {isSubmitting && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uploading...</span>
                  <span className="text-accent">{uploadProgress}%</span>
                </div>
                <Progress value={uploadProgress} />
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              variant="hero"
              size="lg"
              className="w-full"
              disabled={isSubmitting || !title || !description || !genre || !demoFile}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Music className="w-4 h-4" />
                  Submit Demo
                </>
              )}
            </Button>
          </form>

          {/* Info */}
          <div className="mt-8 p-4 bg-muted/50 rounded-xl">
            <h3 className="font-display text-sm text-foreground mb-2">What happens next?</h3>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Your demo enters the review queue</li>
              <li>• Once approved, it goes live for fan voting</li>
              <li>• Top-voted demos move to the next round</li>
              <li>• You retain full ownership of your IP</li>
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
