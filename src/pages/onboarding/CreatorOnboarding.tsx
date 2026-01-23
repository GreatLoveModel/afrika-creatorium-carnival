import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { ArrowLeft, ArrowRight, Music, Film, Cpu, Palette, MapPin, Check, Shield, Wallet, Sparkles } from 'lucide-react';

const disciplines = [
  { id: 'music', label: 'Music', icon: Music },
  { id: 'film', label: 'Film & Video', icon: Film },
  { id: 'tech', label: 'Technology', icon: Cpu },
  { id: 'art', label: 'Art & Fashion', icon: Palette },
];

const regions = [
  'Nigeria', 'South Africa', 'Kenya', 'Ghana', 'Egypt', 
  'Morocco', 'Tanzania', 'Ethiopia', 'Other Africa', 'Diaspora'
];

export default function CreatorOnboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('');
  const [selectedRegion, setSelectedRegion] = useState<string>('');
  const [consentGiven, setConsentGiven] = useState(false);

  const handleComplete = () => {
    navigate('/dashboard/creator');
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
              What do you create?
            </h1>
            <p className="text-muted-foreground mb-8">
              Tell us about your creative discipline.
            </p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {disciplines.map((discipline) => (
                <button
                  key={discipline.id}
                  onClick={() => setSelectedDiscipline(discipline.id)}
                  className={`p-6 rounded-xl border-2 transition-all duration-300 ${
                    selectedDiscipline === discipline.id
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <discipline.icon className={`w-8 h-8 mb-3 ${
                    selectedDiscipline === discipline.id ? 'text-accent' : 'text-muted-foreground'
                  }`} />
                  <span className={`font-medium ${
                    selectedDiscipline === discipline.id ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {discipline.label}
                  </span>
                </button>
              ))}
            </div>

            <Button
              variant="hero"
              size="lg"
              className="w-full"
              disabled={!selectedDiscipline}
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
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-5 h-5 text-accent" />
              <h1 className="font-display text-2xl md:text-3xl text-foreground">
                Where are you based?
              </h1>
            </div>
            <p className="text-muted-foreground mb-8">
              ACC celebrates creators from across Africa and the diaspora.
            </p>

            <div className="grid grid-cols-2 gap-3 mb-8">
              {regions.map((region) => (
                <button
                  key={region}
                  onClick={() => setSelectedRegion(region)}
                  className={`p-4 rounded-xl border-2 text-left transition-all duration-300 ${
                    selectedRegion === region
                      ? 'border-accent bg-accent/10'
                      : 'border-border hover:border-accent/50'
                  }`}
                >
                  <span className={`font-medium text-sm ${
                    selectedRegion === region ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {region}
                  </span>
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
                disabled={!selectedRegion}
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
            <h1 className="font-display text-2xl md:text-3xl text-foreground mb-2">
              Your Creative Rights
            </h1>
            <p className="text-muted-foreground mb-6">
              At ACC, you own your work. Here's our commitment:
            </p>

            <div className="space-y-4 mb-6">
              <div className="bg-card rounded-xl p-5 border border-border flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Shield className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">100% IP Ownership</h3>
                  <p className="text-sm text-muted-foreground">
                    Every demo, performance, and creation remains yours. We never claim rights.
                  </p>
                </div>
              </div>

              <div className="bg-card rounded-xl p-5 border border-border flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Wallet className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Transparent Royalties</h3>
                  <p className="text-sm text-muted-foreground">
                    Track earnings in real-time. Fair splits, clear reports, direct payouts.
                  </p>
                </div>
              </div>

              <div className="bg-card rounded-xl p-5 border border-border flex gap-4">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                  <Sparkles className="w-5 h-5 text-accent" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Creatorium AI Access</h3>
                  <p className="text-sm text-muted-foreground">
                    Create demos, explore collaborations, and preview audience reactions.
                  </p>
                </div>
              </div>
            </div>

            <label className="flex items-start gap-3 mb-8 cursor-pointer">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                className="mt-1 w-5 h-5 rounded border-border text-accent focus:ring-accent"
              />
              <span className="text-sm text-muted-foreground">
                I agree to ACC's{' '}
                <a href="#" className="text-accent underline">Creator Terms</a>{' '}
                and understand my IP rights.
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
                Start Creating
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
