import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ArrowLeft, ArrowRight, Upload, Vote, Trophy, Globe, Users, Wallet } from 'lucide-react';

const creatorJourney = [
  {
    step: 1,
    icon: Upload,
    title: 'Submit Your Demo',
    description: 'Use Creatorium AI to create, polish, and submit your work. Music, film, tech, or art—all disciplines welcome.',
  },
  {
    step: 2,
    icon: Vote,
    title: 'Community Voting',
    description: 'Fans discover and vote for their favorites. Transparent, fair, and engagement-weighted to prevent fraud.',
  },
  {
    step: 3,
    icon: Trophy,
    title: 'Selection & Live Performance',
    description: 'Top creators perform live at the Afrika Creatorium Carnival. Broadcast globally, celebrated locally.',
  },
  {
    step: 4,
    icon: Globe,
    title: 'Year-Round Journey',
    description: 'ACC doesn\'t end after the event. Continue creating, earning royalties, and connecting with your audience.',
  },
];

const fanJourney = [
  {
    step: 1,
    icon: Users,
    title: 'Discover Creators',
    description: 'Browse demos across music, film, tech, and art. Find your new favorite artists.',
  },
  {
    step: 2,
    icon: Vote,
    title: 'Vote & Support',
    description: 'Your vote matters. Shape which creators make it to the main stage.',
  },
  {
    step: 3,
    icon: Wallet,
    title: 'Connect & Pulse',
    description: 'Send support through Connect™ Wearable. Feel connected to creators and loved ones.',
  },
];

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 glass border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back</span>
          </Link>
          <ACCLogo size="sm" variant="dark" />
          <div className="w-16" />
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 px-6 bg-gradient-to-b from-secondary/50 to-background">
        <div className="container max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-section-title text-foreground mb-6"
          >
            How <span className="text-accent">ACC</span> Works
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-body-large text-muted-foreground max-w-2xl mx-auto"
          >
            Whether you're a creator sharing your art or a fan discovering new talent, 
            ACC is designed to make your journey meaningful.
          </motion.p>
        </div>
      </section>

      {/* Creator Journey */}
      <section className="py-16 px-6">
        <div className="container max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground mb-12 text-center"
          >
            The Creator Journey
          </motion.h2>

          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-8 top-0 bottom-0 w-px bg-border hidden md:block" />
            
            <div className="space-y-8">
              {creatorJourney.map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative flex gap-6 md:gap-8"
                >
                  <div className="relative z-10 flex-shrink-0 w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center border border-accent/20">
                    <item.icon className="w-7 h-7 text-accent" />
                  </div>
                  <div className="flex-1 pt-2">
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                      Step {item.step}
                    </span>
                    <h3 className="font-display text-xl text-foreground mt-1 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Fan Journey */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="container max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground mb-12 text-center"
          >
            The Fan Experience
          </motion.h2>

          <div className="grid md:grid-cols-3 gap-6">
            {fanJourney.map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl p-6 text-center border border-border/50 hover:shadow-md transition-shadow duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mx-auto mb-4">
                  <item.icon className="w-7 h-7 text-accent" />
                </div>
                <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                  Step {item.step}
                </span>
                <h3 className="font-display text-lg text-foreground mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ownership Section */}
      <section className="py-20 px-6">
        <div className="container max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-2xl md:text-3xl text-foreground mb-6">
              Your Art. Your Rights. Your Future.
            </h2>
            <p className="text-body-large text-muted-foreground mb-8">
              At ACC, creators retain 100% ownership of their intellectual property. 
              Our transparent royalties system ensures you earn fairly from streams, 
              licensing, and beyond. No hidden clauses. No exploitation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6 bg-primary">
        <div className="container max-w-2xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-primary-foreground mb-6"
          >
            Start Your Journey
          </motion.h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="lg" asChild>
              <Link to="/">
                Join as Creator
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" asChild>
              <Link to="/connect-wearable">Explore Connect™</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
