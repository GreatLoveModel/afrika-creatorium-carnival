import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Zap, Heart, Flame, Waves, Play, Square, Users, BarChart3, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { useLiveEvent } from '@/hooks/useLiveEvent';
import { useDemos } from '@/hooks/useDemos';
import { NavLink } from '@/components/NavLink';

const PULSE_TYPES = [
  { type: 'energy', icon: Zap, label: 'Energy', color: 'from-yellow-500 to-orange-500' },
  { type: 'love', icon: Heart, label: 'Love', color: 'from-pink-500 to-rose-500' },
  { type: 'fire', icon: Flame, label: 'Fire', color: 'from-red-500 to-orange-600' },
  { type: 'wave', icon: Waves, label: 'Wave', color: 'from-blue-500 to-cyan-500' },
] as const;

export default function LiveEvent() {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { event, events, votes, pulseAggregates, loading, sendCrowdPulse, castEventVote, createEvent, startEvent, endEvent } = useLiveEvent(eventId);
  const { demos } = useDemos();
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newEvent, setNewEvent] = useState({ title: '', description: '' });
  const [selectedPulse, setSelectedPulse] = useState<string | null>(null);

  const handleCreateEvent = async () => {
    const result = await createEvent({
      title: newEvent.title,
      description: newEvent.description,
      scheduled_at: new Date().toISOString(),
    });
    if (result.success && result.event) {
      navigate(`/live/${result.event.id}`);
    }
  };

  const handleSendPulse = async (type: 'energy' | 'love' | 'fire' | 'wave') => {
    setSelectedPulse(type);
    await sendCrowdPulse(type, 3);
    setTimeout(() => setSelectedPulse(null), 500);
  };

  const totalPulseEnergy = Object.values(pulseAggregates).reduce((sum, val) => sum + val, 0);
  const maxPulse = Math.max(...Object.values(pulseAggregates), 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Event viewer
  if (eventId && event) {
    return (
      <div className="min-h-screen bg-background">
        <header className={`border-b ${event.status === 'live' ? 'border-red-500 bg-red-500/10' : 'border-border bg-card/50'} backdrop-blur-sm sticky top-0 z-50`}>
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <NavLink to="/live" className="font-display text-xl font-medium text-foreground">
                ACC Live
              </NavLink>
              {event.status === 'live' && (
                <span className="flex items-center gap-1 px-2 py-1 bg-red-500 text-white text-xs rounded-full animate-pulse">
                  <Radio className="h-3 w-3" />
                  LIVE
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {votes.length} viewers
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-6 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{event.title}</CardTitle>
                  {event.description && (
                    <p className="text-muted-foreground">{event.description}</p>
                  )}
                </CardHeader>
                <CardContent>
                  {/* Broadcast placeholder */}
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    {event.status === 'live' ? (
                      <div className="text-center">
                        <Radio className="h-12 w-12 mx-auto mb-2 text-red-500 animate-pulse" />
                        <p className="text-lg font-medium">Live Stream</p>
                        <p className="text-sm text-muted-foreground">
                          {event.broadcast_url || 'Streaming in progress...'}
                        </p>
                      </div>
                    ) : event.status === 'scheduled' ? (
                      <div className="text-center">
                        <p className="text-lg font-medium">Event Starting Soon</p>
                        <p className="text-sm text-muted-foreground">
                          Scheduled for {new Date(event.scheduled_at!).toLocaleString()}
                        </p>
                      </div>
                    ) : (
                      <p className="text-muted-foreground">Event has ended</p>
                    )}
                  </div>

                  {/* Creator Controls */}
                  {event.status !== 'ended' && (
                    <div className="flex gap-2 mt-4">
                      {event.status === 'scheduled' && (
                        <Button onClick={startEvent} className="bg-green-600 hover:bg-green-700">
                          <Play className="h-4 w-4 mr-2" />
                          Go Live
                        </Button>
                      )}
                      {event.status === 'live' && (
                        <Button onClick={endEvent} variant="destructive">
                          <Square className="h-4 w-4 mr-2" />
                          End Event
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Demo Voting */}
              {event.status === 'live' && demos.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <ThumbsUp className="h-5 w-5" />
                      Vote for Demos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {demos.slice(0, 5).map((demo) => {
                        const demoVotes = votes.filter(v => v.demo_id === demo.id).length;
                        return (
                          <div
                            key={demo.id}
                            className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                          >
                            <div>
                              <p className="font-medium">{demo.title}</p>
                              <p className="text-sm text-muted-foreground">{demo.genre}</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="text-sm font-medium">{demoVotes} votes</span>
                              <Button
                                size="sm"
                                onClick={() => castEventVote(demo.id)}
                              >
                                Vote
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Crowd Pulse Panel */}
            <div className="space-y-6">
              {/* Pulse Visualization */}
              <Card className="overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground">
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Crowd Pulse
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {PULSE_TYPES.map(({ type, icon: Icon, label, color }) => (
                      <div key={type} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {label}
                          </span>
                          <span>{pulseAggregates[type] || 0}</span>
                        </div>
                        <div className="h-3 bg-muted rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full bg-gradient-to-r ${color} rounded-full`}
                            initial={{ width: 0 }}
                            animate={{ width: `${((pulseAggregates[type] || 0) / maxPulse) * 100}%` }}
                            transition={{ duration: 0.3 }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Total Energy */}
                  <div className="mt-6 p-4 rounded-lg bg-gradient-to-r from-accent/20 to-primary/20 text-center">
                    <p className="text-sm text-muted-foreground">Total Energy</p>
                    <p className="text-4xl font-display font-bold">{totalPulseEnergy}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Send Pulse */}
              {event.status === 'live' && (
                <Card>
                  <CardHeader>
                    <CardTitle>Send Your Energy</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-3">
                      {PULSE_TYPES.map(({ type, icon: Icon, label, color }) => (
                        <motion.button
                          key={type}
                          onClick={() => handleSendPulse(type)}
                          className={`p-4 rounded-xl bg-gradient-to-r ${color} text-white flex flex-col items-center gap-2 transition-transform`}
                          whileTap={{ scale: 0.95 }}
                          animate={selectedPulse === type ? { scale: [1, 1.1, 1] } : {}}
                        >
                          <Icon className="h-8 w-8" />
                          <span className="text-sm font-medium">{label}</span>
                        </motion.button>
                      ))}
                    </div>
                    <p className="text-xs text-center text-muted-foreground mt-4">
                      Tap to send energy to the crowd!
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Events list
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <NavLink to="/" className="font-display text-xl font-medium text-foreground">
            ACC
          </NavLink>
          <nav className="flex items-center gap-4">
            <NavLink to="/voting">Voting</NavLink>
            <NavLink to="/dashboard/fan">Dashboard</NavLink>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-display text-4xl font-bold">Live Events</h1>
              <p className="text-muted-foreground mt-1">
                Join live performances and send your energy to the crowd
              </p>
            </div>
            <Button onClick={() => setShowCreateForm(!showCreateForm)}>
              Create Event
            </Button>
          </div>

          {/* Create Event Form */}
          <AnimatePresence>
            {showCreateForm && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Create New Event</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="event-title">Event Title</Label>
                      <Input
                        id="event-title"
                        placeholder="e.g., ACC Night Live"
                        value={newEvent.title}
                        onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="event-desc">Description</Label>
                      <Textarea
                        id="event-desc"
                        placeholder="Describe your event..."
                        value={newEvent.description}
                        onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                        className="mt-1"
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button onClick={handleCreateEvent} disabled={!newEvent.title}>
                        Create Event
                      </Button>
                      <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Events */}
          {events.filter(e => e.status === 'live').length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2">
                <Radio className="h-6 w-6 text-red-500 animate-pulse" />
                Live Now
              </h2>
              <div className="grid gap-4">
                {events.filter(e => e.status === 'live').map((evt) => (
                  <Card
                    key={evt.id}
                    className="border-red-500/50 bg-red-500/5 cursor-pointer hover:bg-red-500/10 transition-colors"
                    onClick={() => navigate(`/live/${evt.id}`)}
                  >
                    <CardContent className="flex items-center justify-between p-6">
                      <div>
                        <h3 className="text-xl font-medium">{evt.title}</h3>
                        <p className="text-muted-foreground">{evt.description}</p>
                      </div>
                      <Button className="bg-red-600 hover:bg-red-700">
                        Join Live
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Upcoming Events */}
          {events.filter(e => e.status === 'scheduled').length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold mb-4">Upcoming</h2>
              <div className="grid gap-4">
                {events.filter(e => e.status === 'scheduled').map((evt) => (
                  <Card
                    key={evt.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => navigate(`/live/${evt.id}`)}
                  >
                    <CardContent className="flex items-center justify-between p-6">
                      <div>
                        <h3 className="text-xl font-medium">{evt.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {evt.scheduled_at && new Date(evt.scheduled_at).toLocaleString()}
                        </p>
                      </div>
                      <Button variant="outline">View Details</Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Past Events */}
          {events.filter(e => e.status === 'ended').length > 0 && (
            <div>
              <h2 className="font-display text-2xl font-bold mb-4 text-muted-foreground">Past Events</h2>
              <div className="grid gap-4 opacity-70">
                {events.filter(e => e.status === 'ended').map((evt) => (
                  <Card key={evt.id}>
                    <CardContent className="flex items-center justify-between p-6">
                      <div>
                        <h3 className="text-xl font-medium">{evt.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          Ended {evt.ended_at && new Date(evt.ended_at).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {events.length === 0 && (
            <Card className="text-center py-12">
              <CardContent>
                <Radio className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">No events yet</p>
                <p className="text-muted-foreground">Be the first to create a live event!</p>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </main>
    </div>
  );
}
