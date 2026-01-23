import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ConnectionCard } from '@/components/bloom/ConnectionCard';
import { PulseButton } from '@/components/bloom/PulseButton';
import { PulseNotification } from '@/components/bloom/PulseNotification';
import { useConnectBloom } from '@/hooks/useConnectBloom';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Heart, Users, Plus, Loader2 } from 'lucide-react';
import heroImage from '@/assets/hero-4.jpg';

export default function ConnectBloom() {
  const { user, loading: authLoading } = useAuth();
  const { connections, receivedPulses, loading, sendPulse, markPulseAsRead } = useConnectBloom();
  const [activePulse, setActivePulse] = useState<typeof receivedPulses[0] | null>(null);

  // Show newest pulse notification
  useEffect(() => {
    if (receivedPulses.length > 0 && !activePulse) {
      setActivePulse(receivedPulses[0]);
    }
  }, [receivedPulses, activePulse]);

  const handleDismissPulse = () => {
    if (activePulse) {
      markPulseAsRead(activePulse.id);
      setActivePulse(null);
    }
  };

  const handleSendPulse = async (
    connectionId: string,
    type: 'thinking_of_you' | 'encouragement' | 'celebration' | 'support',
    intensity: number
  ) => {
    await sendPulse(connectionId, type, intensity);
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link to="/dashboard/fan" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Dashboard</span>
          </Link>
          <ACCLogo size="sm" variant="dark" />
          <div className="w-16" />
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src={heroImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background" />
        </div>

        <div className="container max-w-4xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-accent" />
              <span className="text-accent font-semibold text-sm uppercase tracking-wider">Connect Bloom</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4">
              Feel the <span className="text-accent italic">Connection</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Send gentle pulses to your loved ones. A simple tap that says "I'm thinking of you" — 
              no words needed, just warmth across any distance.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-6">
        <div className="container max-w-4xl mx-auto">
          {!user ? (
            /* Not signed in */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-accent" />
              </div>
              <h2 className="font-display text-2xl text-foreground mb-4">
                Sign in to connect
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Create an account to start sending pulses and building your connection circle.
              </p>
              <div className="flex gap-4 justify-center">
                <Button variant="hero" asChild>
                  <Link to="/auth/signup">Join Now</Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link to="/auth/login">Sign In</Link>
                </Button>
              </div>
            </motion.div>
          ) : connections.length === 0 ? (
            /* No connections yet */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-6">
                <Users className="w-10 h-10 text-accent" />
              </div>
              <h2 className="font-display text-2xl text-foreground mb-4">
                Start your circle
              </h2>
              <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                Add your first connection — a parent, friend, or loved one — to start sharing pulses.
              </p>
              <Button variant="golden">
                <Plus className="w-4 h-4" />
                Add Connection
              </Button>
              <p className="text-sm text-muted-foreground mt-4">
                Coming soon: Invite connections via email or link
              </p>
            </motion.div>
          ) : (
            /* Has connections */
            <>
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="font-display text-2xl text-foreground">Your Circle</h2>
                  <p className="text-muted-foreground">{connections.length} connections</p>
                </div>
                <Button variant="outline">
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-12">
                {connections.map((connection) => (
                  <ConnectionCard
                    key={connection.id}
                    connection={connection}
                    onSendPulse={handleSendPulse}
                    isActive={true}
                  />
                ))}
              </div>

              {/* Quick pulse for all */}
              <div className="text-center py-8 border-t border-border">
                <p className="text-muted-foreground mb-4">Send a pulse to everyone</p>
                <PulseButton
                  onSendPulse={async (type, intensity) => {
                    for (const conn of connections) {
                      await sendPulse(conn.id, type, intensity);
                    }
                  }}
                />
              </div>
            </>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="container max-w-4xl mx-auto">
          <h2 className="font-display text-2xl text-foreground text-center mb-12">
            How Connect Bloom Works
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Pair',
                description: 'Connect with your loved ones through the app or wearable.',
              },
              {
                step: '02',
                title: 'Tap',
                description: 'A simple tap sends a gentle pulse of light and vibration.',
              },
              {
                step: '03',
                title: 'Feel',
                description: 'They receive your warmth instantly — no words needed.',
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-4xl font-display text-accent/30 mb-2">{item.step}</div>
                <h3 className="font-display text-xl text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pulse notification overlay */}
      {activePulse && (
        <PulseNotification
          pulse={activePulse}
          onDismiss={handleDismissPulse}
        />
      )}
    </div>
  );
}
