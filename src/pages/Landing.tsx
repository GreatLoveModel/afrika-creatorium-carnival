import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { HeroCarousel } from '@/components/landing/HeroCarousel';
import { ACCLogo } from '@/components/landing/ACCLogo';
import { Button } from '@/components/ui/button';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { useLanguage } from '@/lib/i18n/LanguageContext';
import { Mic2, Heart, Star, ChevronRight } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const roles = [
    { id: 'creator', title: t.landing.enterAsCreator, description: t.landing.creatorDescription, icon: Mic2, path: '/onboarding/creator' },
    { id: 'fan', title: t.landing.enterAsFan, description: t.landing.fanDescription, icon: Heart, path: '/onboarding/fan' },
    { id: 'participant', title: t.landing.enterAsParticipant, description: t.landing.participantDescription, icon: Star, path: '/onboarding/participant' },
  ];

  const links = [
    { label: t.landing.whatIsACC, path: '/what-is-acc' },
    { label: t.landing.howItWorks, path: '/how-it-works' },
    { label: t.landing.connectWearable, path: '/connect-wearable' },
  ];

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden">
      <HeroCarousel />
      
      {/* Language Switcher Header */}
      <div className="absolute top-0 right-0 z-20 p-4">
        <LanguageSwitcher />
      </div>
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-12 safe-top safe-bottom">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="mb-8">
          <ACCLogo size="lg" variant="light" />
        </motion.div>

        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.3 }} className="text-hero-subtitle text-primary-foreground text-center mb-12 max-w-md">
          {t.landing.heroSubtitle}
        </motion.p>

        {/* Role Selection */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.8 }} className="flex flex-col gap-4 w-full max-w-sm mx-auto">
          {roles.map((role, index) => (
            <motion.div key={role.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 1 + index * 0.15 }}>
              <Button variant={index === 0 ? 'hero' : 'hero-outline'} size="xl" className="w-full justify-start gap-4" onClick={() => navigate(role.path)}>
                <role.icon className="w-5 h-5" />
                <div className="flex flex-col items-start">
                  <span className="font-semibold">{role.title}</span>
                  <span className="text-xs opacity-80 font-normal">{role.description}</span>
                </div>
              </Button>
            </motion.div>
          ))}
        </motion.div>

        {/* Discover Links */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 1.5 }} className="flex flex-wrap justify-center gap-4 mt-8">
          {links.map((link, index) => (
            <motion.div key={link.path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 1.6 + index * 0.1 }}>
              <Link to={link.path} className="group flex items-center gap-1 text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300">
                <span className="border-b border-transparent group-hover:border-accent transition-colors duration-300">{link.label}</span>
                <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-primary/50 to-transparent pointer-events-none" />
    </div>
  );
}
