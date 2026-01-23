import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ArrowLeft, Heart, Shield, Activity, Zap, Users, Watch } from 'lucide-react';
import connectImage from '@/assets/hero-3.jpg';

const features = [
  {
    icon: Heart,
    title: 'Feel Connection',
    description: 'Send and receive gentle pulses of light and vibration. Let loved ones know you\'re thinking of them.',
  },
  {
    icon: Activity,
    title: 'Wellness Aware',
    description: 'Optional health and emotional wellness insights. Private, opt-in, and never shared without consent.',
  },
  {
    icon: Shield,
    title: 'Safety First',
    description: 'Emergency alerts and location sharing when you choose. Peace of mind for families.',
  },
  {
    icon: Zap,
    title: 'Creator Support',
    description: 'Send a pulse to your favorite artist during performances. They\'ll feel your energy.',
  },
];

const tiers = [
  {
    name: 'Lite',
    price: '$49',
    features: ['Basic pulse connection', 'LED light feedback', '7-day battery'],
    recommended: false,
  },
  {
    name: 'Core',
    price: '$99',
    features: ['Full pulse & vibration', 'Heart rate aware', '14-day battery', 'Multi-person pairing'],
    recommended: true,
  },
  {
    name: 'Pro',
    price: '$149',
    features: ['All Core features', 'Advanced wellness', 'Safety alerts', 'Premium materials'],
    recommended: false,
  },
];

export default function ConnectWearable() {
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
      <section className="relative py-20 px-6 overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <img src={connectImage} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-background" />
        </div>
        
        <div className="container max-w-5xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Watch className="w-5 h-5 text-accent" />
                <span className="text-accent font-semibold text-sm uppercase tracking-wider">Connect™ Wearable</span>
              </div>
              <h1 className="text-section-title text-foreground mb-6">
                Connection You Can <span className="text-accent italic">Feel</span>
              </h1>
              <p className="text-body-large text-muted-foreground mb-8">
                A simple tap on your wrist sends warmth across any distance. 
                For parents checking in with children. Friends supporting each other. 
                Fans connecting with creators. Human moments, technology-enabled.
              </p>
              <Button variant="hero" size="lg">
                Pre-order Now
              </Button>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="aspect-square rounded-3xl overflow-hidden shadow-elevated">
                <img src={connectImage} alt="Connect Wearable" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 bg-accent rounded-2xl flex items-center justify-center shadow-lg pulse-connection">
                <Heart className="w-10 h-10 text-accent-foreground" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="container max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground mb-12 text-center"
          >
            More Than a Device
          </motion.h2>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="flex gap-4 bg-card rounded-xl p-6 border border-border/50"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h3 className="font-display text-lg text-foreground mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section className="py-20 px-6">
        <div className="container max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground mb-4 text-center"
          >
            Choose Your Connection
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
            className="text-muted-foreground text-center mb-12 max-w-xl mx-auto"
          >
            Every tier includes free pairing with one person. Additional pairings available.
          </motion.p>

          <div className="grid md:grid-cols-3 gap-6">
            {tiers.map((tier, index) => (
              <motion.div
                key={tier.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={`relative rounded-2xl p-6 border ${
                  tier.recommended 
                    ? 'border-accent bg-accent/5 shadow-lg' 
                    : 'border-border bg-card'
                }`}
              >
                {tier.recommended && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground text-xs font-semibold px-3 py-1 rounded-full">
                    Recommended
                  </div>
                )}
                <h3 className="font-display text-xl text-foreground mb-2">{tier.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-bold text-foreground">{tier.price}</span>
                </div>
                <ul className="space-y-3 mb-6">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="text-accent">✓</span>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button 
                  variant={tier.recommended ? 'hero' : 'outline'} 
                  className="w-full"
                >
                  Pre-order {tier.name}
                </Button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Ethics Banner */}
      <section className="py-12 px-6 bg-primary">
        <div className="container max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="flex flex-col md:flex-row items-center justify-center gap-6"
          >
            <Shield className="w-12 h-12 text-accent" />
            <div className="text-left">
              <h3 className="font-display text-xl text-primary-foreground mb-1">
                Your Data is Yours
              </h3>
              <p className="text-primary-foreground/80 text-sm">
                All wellness and location data is opt-in, encrypted, and never sold. 
                GDPR & POPIA compliant. Read our full privacy promise.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-6">
        <div className="container max-w-2xl mx-auto text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-foreground mb-6"
          >
            Ready to connect?
          </motion.h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="golden" size="lg">
              <Users className="w-4 h-4" />
              Pair with Someone
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/">Explore ACC</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
