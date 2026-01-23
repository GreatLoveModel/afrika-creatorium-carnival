import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Mic2, Heart, Star } from 'lucide-react';

const roles = [
  {
    id: 'creator',
    title: 'Creator',
    description: 'Share your art. Own your future.',
    icon: Mic2,
    path: '/onboarding/creator',
  },
  {
    id: 'fan',
    title: 'Fan',
    description: 'Discover. Vote. Connect.',
    icon: Heart,
    path: '/onboarding/fan',
  },
  {
    id: 'participant',
    title: 'Participant',
    description: 'Join the Reality Series.',
    icon: Star,
    path: '/onboarding/participant',
  },
];

export function RoleEntry() {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
      className="flex flex-col gap-4 w-full max-w-sm mx-auto"
    >
      {roles.map((role, index) => (
        <motion.div
          key={role.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 1 + index * 0.15 }}
        >
          <Button
            variant={index === 0 ? 'hero' : 'hero-outline'}
            size="xl"
            className="w-full justify-start gap-4"
            onClick={() => navigate(role.path)}
          >
            <role.icon className="w-5 h-5" />
            <div className="flex flex-col items-start">
              <span className="font-semibold">Enter as {role.title}</span>
              <span className="text-xs opacity-80 font-normal">{role.description}</span>
            </div>
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
