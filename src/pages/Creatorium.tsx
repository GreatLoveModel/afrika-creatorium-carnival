import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Music, Shuffle, PenTool, Users, Loader2, Play, Download, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useCreatoriumAI } from '@/hooks/useCreatoriumAI';
import { NavLink } from '@/components/NavLink';

const GENRES = ['Afrobeats', 'Amapiano', 'Dancehall', 'Reggae', 'Hip-Hop', 'R&B', 'Soca', 'Zouk'];
const INSTRUMENTS = ['Vocals', 'Guitar', 'Piano', 'Drums', 'Bass', 'Synth', 'Percussion', 'Horns'];
const SKILLS = ['Production', 'Songwriting', 'Mixing', 'Mastering', 'Arrangement', 'Sound Design'];

export default function Creatorium() {
  const {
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
    respondToMatch
  } = useCreatoriumAI();

  const [musicPrompt, setMusicPrompt] = useState('');
  const [musicGenre, setMusicGenre] = useState('');
  const [musicMood, setMusicMood] = useState('');
  
  const [remixUrl, setRemixUrl] = useState('');
  const [remixStyle, setRemixStyle] = useState('');
  
  const [lyricsTheme, setLyricsTheme] = useState('');
  const [lyricsStyle, setLyricsStyle] = useState('');

  const [profileForm, setProfileForm] = useState({
    genres: collabProfile?.genres || [],
    instruments: collabProfile?.instruments || [],
    skills: collabProfile?.skills || [],
    bio: collabProfile?.bio || '',
    looking_for: collabProfile?.looking_for || [],
    availability: collabProfile?.availability || 'open'
  });

  const handleGenerateMusic = async () => {
    if (!musicPrompt) return;
    await generateMusic(musicPrompt, { genre: musicGenre, mood: musicMood });
    setMusicPrompt('');
  };

  const handleGenerateRemix = async () => {
    if (!remixUrl || !remixStyle) return;
    await generateRemix(remixUrl, remixStyle);
    setRemixUrl('');
    setRemixStyle('');
  };

  const handleGenerateLyrics = async () => {
    if (!lyricsTheme || !lyricsStyle) return;
    await generateLyrics(lyricsTheme, lyricsStyle);
    setLyricsTheme('');
    setLyricsStyle('');
  };

  const toggleArrayItem = (arr: string[], item: string) => {
    return arr.includes(item) ? arr.filter(i => i !== item) : [...arr, item];
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading Creatorium...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <NavLink to="/" className="font-display text-xl font-medium text-foreground">
            ACC
          </NavLink>
          <nav className="flex items-center gap-4">
            <NavLink to="/submit-demo">Submit Demo</NavLink>
            <NavLink to="/dashboard/creator">Dashboard</NavLink>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="h-8 w-8 text-accent" />
              <h1 className="font-display text-4xl md:text-5xl font-bold">Creatorium AI</h1>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Generate music demos, create remixes, write lyrics, and find collaborators with AI-powered tools
            </p>
          </div>

          <Tabs defaultValue="generate" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="generate" className="flex items-center gap-2">
                <Music className="h-4 w-4" />
                <span className="hidden sm:inline">Generate</span>
              </TabsTrigger>
              <TabsTrigger value="remix" className="flex items-center gap-2">
                <Shuffle className="h-4 w-4" />
                <span className="hidden sm:inline">Remix</span>
              </TabsTrigger>
              <TabsTrigger value="lyrics" className="flex items-center gap-2">
                <PenTool className="h-4 w-4" />
                <span className="hidden sm:inline">Lyrics</span>
              </TabsTrigger>
              <TabsTrigger value="collab" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Collab</span>
              </TabsTrigger>
            </TabsList>

            {/* Music Generation */}
            <TabsContent value="generate" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Music className="h-5 w-5" />
                    AI Music Demo Generator
                  </CardTitle>
                  <CardDescription>
                    Describe your vision and get a detailed production plan for your music demo
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="music-prompt">Describe your music idea</Label>
                    <Textarea
                      id="music-prompt"
                      placeholder="e.g., An upbeat Afrobeats track about celebrating life with friends, featuring a catchy hook and danceable rhythm..."
                      value={musicPrompt}
                      onChange={(e) => setMusicPrompt(e.target.value)}
                      className="mt-1 min-h-[100px]"
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Genre</Label>
                      <Select value={musicGenre} onValueChange={setMusicGenre}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select genre" />
                        </SelectTrigger>
                        <SelectContent>
                          {GENRES.map((genre) => (
                            <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Mood</Label>
                      <Select value={musicMood} onValueChange={setMusicMood}>
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select mood" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="energetic">Energetic</SelectItem>
                          <SelectItem value="chill">Chill</SelectItem>
                          <SelectItem value="romantic">Romantic</SelectItem>
                          <SelectItem value="party">Party</SelectItem>
                          <SelectItem value="emotional">Emotional</SelectItem>
                          <SelectItem value="uplifting">Uplifting</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Button
                    onClick={handleGenerateMusic}
                    disabled={generating || !musicPrompt}
                    className="w-full bg-gradient-to-r from-accent to-primary"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Demo Concept
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Remix Tools */}
            <TabsContent value="remix" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shuffle className="h-5 w-5" />
                    AI Remix Creator
                  </CardTitle>
                  <CardDescription>
                    Transform existing tracks into new styles while keeping the essence
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="remix-url">Original Track URL</Label>
                    <Input
                      id="remix-url"
                      placeholder="Paste link to original track..."
                      value={remixUrl}
                      onChange={(e) => setRemixUrl(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="remix-style">Remix Style</Label>
                    <Textarea
                      id="remix-style"
                      placeholder="e.g., Turn this into a deep house remix with a darker vibe, slower tempo, and more bass..."
                      value={remixStyle}
                      onChange={(e) => setRemixStyle(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <Button
                    onClick={handleGenerateRemix}
                    disabled={generating || !remixUrl || !remixStyle}
                    className="w-full"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Creating Remix Concept...
                      </>
                    ) : (
                      <>
                        <Shuffle className="h-4 w-4 mr-2" />
                        Generate Remix Concept
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Lyrics Generator */}
            <TabsContent value="lyrics" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PenTool className="h-5 w-5" />
                    AI Lyrics Writer
                  </CardTitle>
                  <CardDescription>
                    Create original lyrics that capture African soul and carnival energy
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="lyrics-theme">Theme</Label>
                    <Input
                      id="lyrics-theme"
                      placeholder="e.g., Love, Unity, Celebration, Journey, Freedom..."
                      value={lyricsTheme}
                      onChange={(e) => setLyricsTheme(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="lyrics-style">Style</Label>
                    <Textarea
                      id="lyrics-style"
                      placeholder="e.g., Upbeat party anthem with call-and-response elements, incorporate Yoruba phrases..."
                      value={lyricsStyle}
                      onChange={(e) => setLyricsStyle(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <Button
                    onClick={handleGenerateLyrics}
                    disabled={generating || !lyricsTheme || !lyricsStyle}
                    className="w-full"
                  >
                    {generating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Writing Lyrics...
                      </>
                    ) : (
                      <>
                        <PenTool className="h-4 w-4 mr-2" />
                        Generate Lyrics
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Collaboration Matching */}
            <TabsContent value="collab" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Profile Setup */}
                <Card>
                  <CardHeader>
                    <CardTitle>Your Collaboration Profile</CardTitle>
                    <CardDescription>
                      Set up your profile to find the perfect collaborators
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Genres</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {GENRES.map((genre) => (
                          <Badge
                            key={genre}
                            variant={profileForm.genres.includes(genre) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => setProfileForm({
                              ...profileForm,
                              genres: toggleArrayItem(profileForm.genres, genre)
                            })}
                          >
                            {genre}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Instruments/Skills</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {INSTRUMENTS.map((inst) => (
                          <Badge
                            key={inst}
                            variant={profileForm.instruments.includes(inst) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => setProfileForm({
                              ...profileForm,
                              instruments: toggleArrayItem(profileForm.instruments, inst)
                            })}
                          >
                            {inst}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Looking For</Label>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {SKILLS.map((skill) => (
                          <Badge
                            key={skill}
                            variant={profileForm.looking_for.includes(skill) ? 'secondary' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => setProfileForm({
                              ...profileForm,
                              looking_for: toggleArrayItem(profileForm.looking_for, skill)
                            })}
                          >
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="collab-bio">Bio</Label>
                      <Textarea
                        id="collab-bio"
                        placeholder="Tell collaborators about yourself..."
                        value={profileForm.bio}
                        onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => updateCollabProfile(profileForm as any)}
                        className="flex-1"
                      >
                        Save Profile
                      </Button>
                      <Button
                        onClick={findCollaborators}
                        variant="outline"
                        disabled={generating}
                      >
                        {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Find Matches'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Matches */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Your Matches
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {matches.length > 0 ? (
                      <div className="space-y-4">
                        {matches.map((match) => (
                          <div
                            key={match.id}
                            className="p-4 rounded-lg border bg-card"
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-medium">
                                    {match.profile?.bio?.slice(0, 30) || 'Creator'}
                                  </span>
                                  <Badge variant="secondary">
                                    {Math.round(match.match_score)}% match
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {match.ai_reason}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-1 mb-3">
                              {match.profile?.genres?.slice(0, 3).map((g) => (
                                <Badge key={g} variant="outline" className="text-xs">{g}</Badge>
                              ))}
                            </div>
                            {match.status === 'pending' && (
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => respondToMatch(match.id, true)}
                                  className="flex-1"
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Connect
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => respondToMatch(match.id, false)}
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                            {match.status === 'accepted' && (
                              <Badge className="bg-green-500">Connected</Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        <p className="text-muted-foreground">
                          Set up your profile and click "Find Matches" to discover collaborators
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>

          {/* Recent Generations */}
          {generations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Generations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {generations.slice(0, 5).map((gen) => (
                    <div
                      key={gen.id}
                      className="p-4 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline" className="capitalize">{gen.type}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(gen.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm font-medium mb-2">{gen.prompt}</p>
                      {gen.status === 'completed' && gen.result_data && (
                        <div className="text-sm text-muted-foreground">
                          <pre className="whitespace-pre-wrap bg-background p-2 rounded text-xs overflow-auto max-h-40">
                            {JSON.stringify(gen.result_data, null, 2)}
                          </pre>
                        </div>
                      )}
                      {gen.status === 'processing' && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Processing...
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </main>
    </div>
  );
}
