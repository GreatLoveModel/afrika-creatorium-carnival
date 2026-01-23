import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ArrowLeft, ArrowRight, Music, Film, Cpu, Palette, Heart, Users, Globe, Check, Shield } from 'lucide-react';

const interests = [
  { id: 'music', label: 'Music', icon: Music },
  { id: 'film', label: 'Film', icon: Film },
  { id: 'tech', label: 'Technology', icon: Cpu },
  { id: 'art', label: 'Art & Fashion', icon: Palette },
];

const connectionTypes = [
  { id: 'family', label: 'Family', icon: Heart, description: 'Connect with parents, children, siblings' },
  { id: 'friends', label: 'Friends', icon: Users, description: 'Stay close with your circle' },
  { id: 'community', label: 'Community', icon: Globe, description: 'Be part of something bigger' },
];

export default function FanOnboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [selectedConnection, setSelectedConnection] = useState<string>('');
  const [consentGiven, setConsentGiven] = useState(false);

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    navigate('/dashboard/fan');
  };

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

      {/* Progress */}
      <div className="container max-w-md mx-auto px-6 pt-8">
        <div className="flex gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                s <= step ? 'bg-accent' : 'bg-border'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-md mx-auto px-6 pb-20">
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">
              What excites you?
            </h1>
            <p className="text-muted-foreground mb-8">
              Choose your interests to personalize your ACC experience.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {interests.map((interest) => (
                <button
                  key={interest.id}
                  onClick={() => toggleInterest(interest.id)}
                  className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                    selectedInterests.includes(interest.id)
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <interest.icon className={`w-8 h-8 mb-3 ${
                    selectedInterests.includes(interest.id) ? 'text-accent' : 'text-muted-foreground'
                  }`} />
                  <span className={`font-medium ${
                    selectedInterests.includes(interest.id) ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {interest.label}
                  </span>
                </button>
              ))}
            </div>

            <Button
              variant="hero"
              size="lg"
              className="w-full"
              disabled={selectedInterests.length === 0}
              onClick={() => setStep(2)}
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </Button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
          >
            <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">
              How will you connect?
            </h1>
            <p className="text-muted-foreground mb-8">
              ACC is about human connection. What matters most to you?
            </p>

            <div className="space-y-4 mb-8">
              {connectionTypes.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setSelectedConnection(type.id)}
                  className={`w-full p-4 rounded-xl border-2 flex items-center gap-4 transition-all duration-300 ${
                    selectedConnection === type.id
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    selectedConnection === type.id ? 'bg-accent/20' : 'bg-muted'
                  }`}>
                    <type.icon className={`w-6 h-6 ${
                      selectedConnection === type.id ? 'text-accent' : 'text-muted-foreground'
                    }`} />
                  </div>
                  <div className="text-left">
                    <span className={`font-medium block ${
                      selectedConnection === type.id ? 'text-foreground' : 'text-muted-foreground'
                    }`}>
                      {type.label}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {type.description}
                    </span>
                  </div>
                  {selectedConnection === type.id && (
                    <Check className="w-5 h-5 text-accent ml-auto" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" size="lg" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                disabled={!selectedConnection}
                onClick={() => setStep(3)}
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.4 }}
          >
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
              <Shield className="w-8 h-8 text-accent" />
            </div>
            
            <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">
              Your Data, Your Choice
            </h1>
            <p className="text-muted-foreground mb-6">
              ACC is built on trust. Here's our promise to you:
            </p>

            <div className="bg-card rounded-xl p-6 border border-border mb-6">
              <ul className="space-y-4 text-sm">
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Your personal data is never sold to advertisers</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">Wellness data is opt-in and encrypted</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">You can export or delete your data anytime</span>
                </li>
                <li className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <span className="text-foreground">GDPR & POPIA compliant</span>
                </li>
              </ul>
            </div>

            <label className="flex items-start gap-3 mb-8 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-border text-accent focus:ring-accent"
              />
              <span className="text-sm text-muted-foreground">
                I understand and agree to ACC's data practices and{' '}
                <a href="#" className="text-accent underline">Privacy Policy</a>.
              </span>
            </label>

            <div className="flex gap-3">
              <Button variant="outline" size="lg" onClick={() => setStep(2)}>
                Back
              </Button>
              <Button
                variant="hero"
                size="lg"
                className="flex-1"
                disabled={!consentGiven}
                onClick={handleComplete}
              >
                Enter ACC
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
