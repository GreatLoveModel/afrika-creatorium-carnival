import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ArrowLeft, ArrowRight, Globe, Heart, Shield, Sparkles } from 'lucide-react';

const features = [
  {
    icon: Globe,
    title: 'Africa to the World',
    description: 'A global celebration of African creativity—music, film, technology, and art—showcased on the world stage.',
  },
  {
    icon: Heart,
    title: 'Human Connection',
    description: 'More than a competition. A movement that brings people together through shared experiences and emotional technology.',
  },
  {
    icon: Shield,
    title: 'Creator-First',
    description: 'Transparent IP ownership, fair royalties, and ethical data practices. Your art, your rights, your future.',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered Creation',
    description: 'Creatorium AI helps you create demos, collaborate, and reach audiences—without losing your soul.',
  },
];

export default function WhatIsACC() {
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
      <section className="relative py-20 px-6">
        <div className="container max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-section-title text-foreground mb-6"
          >
            What is <span className="text-accent">Afrika Creatorium Carnival</span>?
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-body-large text-muted-foreground mb-8 max-w-2xl mx-auto"
          >
            Imagine Eurovision—but evolved. Creator-owned. Emotionally intelligent. 
            African in soul, global in ambition. This is the future of cultural celebration.
          </motion.p>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6 bg-secondary/30">
        <div className="container max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-card rounded-2xl p-8 shadow-sm border border-border/50 hover:shadow-md transition-shadow duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-display text-xl font-medium text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-20 px-6">
        <div className="container max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="font-display text-2xl md:text-3xl text-center text-foreground mb-12"
          >
            How is ACC Different?
          </motion.h2>

          <div className="grid md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="p-6 rounded-2xl border border-border bg-muted/30"
            >
              <h3 className="font-display text-lg text-muted-foreground mb-4">Traditional Competitions</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-destructive">✗</span>
                  Artists sign away rights
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive">✗</span>
                  Data exploited for ads
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive">✗</span>
                  One-time event, forgotten
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-destructive">✗</span>
                  Audience as passive viewers
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className="p-6 rounded-2xl border border-accent/30 bg-accent/5"
            >
              <h3 className="font-display text-lg text-accent mb-4">Afrika Creatorium Carnival</h3>
              <ul className="space-y-3 text-foreground">
                <li className="flex items-start gap-2">
                  <span className="text-accent">✓</span>
                  Creators own 100% of their IP
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">✓</span>
                  Ethical, consent-first data
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">✓</span>
                  Year-round cultural OS
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-accent">✓</span>
                  Fans shape the journey
                </li>
              </ul>
            </motion.div>
          </div>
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
            Ready to be part of something extraordinary?
          </motion.h2>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button variant="hero" size="lg" asChild>
              <Link to="/how-it-works">
                See How it Works
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="hero-outline" size="lg" asChild>
              <Link to="/">Join ACC</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
