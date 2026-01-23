import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

const links = [
  { label: 'What is ACC?', path: '/what-is-acc' },
  { label: 'How it Works', path: '/how-it-works' },
  { label: 'Connect™ Wearable', path: '/connect-wearable' },
];

export function DiscoverLinks() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6, delay: 1.5 }}
      className="flex flex-wrap justify-center gap-4 mt-8"
    >
      {links.map((link, index) => (
        <motion.div
          key={link.path}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 1.6 + index * 0.1 }}
        >
          <Link
            to={link.path}
            className="group flex items-center gap-1 text-sm text-primary-foreground/70 hover:text-accent transition-colors duration-300"
          >
            <span className="border-b border-transparent group-hover:border-accent transition-colors duration-300">
              {link.label}
            </span>
            <ChevronRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
