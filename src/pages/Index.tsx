import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSkillStore } from '@/store/skillStore';
import { ChevronRight } from 'lucide-react';

const menuItems = [
  {
    path: '/overworld',
    label: 'OVERWORLD',
    description: 'Explore the skill map and discover new abilities',
    icon: '🗺️',
  },
  {
    path: '/skills',
    label: 'SKILLDEX',
    description: 'Browse and equip your skill collection',
    icon: '📖',
  },
  {
    path: '/tree',
    label: 'SKILL TREE',
    description: 'View skill connections and prerequisites',
    icon: '🌳',
  },
  {
    path: '/battle',
    label: 'BATTLE',
    description: 'Test your skills against coding challenges',
    icon: '⚔️',
  },
];

const Index = () => {
  const { skills, equippedSkills, battlesWon } = useSkillStore();
  const equippedCount = equippedSkills.filter(Boolean).length;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/20 rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              scale: Math.random() * 2 + 0.5
            }}
            animate={{ 
              y: [null, Math.random() * -200],
              opacity: [0.2, 0.8, 0.2]
            }}
            transition={{ 
              duration: Math.random() * 5 + 5, 
              repeat: Infinity,
              ease: "linear"
            }}
          />
        ))}
      </div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 text-center mb-8"
      >
        {/* Logo/Title */}
        <motion.div
          className="text-6xl mb-4"
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          🎮
        </motion.div>
        <h1 className="text-3xl md:text-4xl font-bold text-primary text-glow-primary mb-2 tracking-widest">
          SKILLDEX
        </h1>
        <p className="text-sm text-muted-foreground">
          Pokemon-style Agent Skill Manager
        </p>
      </motion.div>

      {/* Menu Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="panel w-full max-w-md"
      >
        <div className="panel-inner">
          <nav className="space-y-2">
            {menuItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <Link
                  to={item.path}
                  className="menu-item group relative flex items-center gap-4 p-3 rounded-sm hover:bg-secondary transition-colors"
                >
                  {/* Arrow indicator */}
                  <ChevronRight className="menu-arrow w-4 h-4 text-primary" />
                  
                  {/* Icon */}
                  <span className="text-2xl ml-4 group-hover:scale-110 transition-transform">
                    {item.icon}
                  </span>
                  
                  {/* Text */}
                  <div className="flex-1 text-left">
                    <span className="block text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                      {item.label}
                    </span>
                    <span className="block text-[10px] text-muted-foreground">
                      {item.description}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </nav>
        </div>
      </motion.div>

      {/* Stats Footer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-8 flex items-center gap-6 text-[10px]"
      >
        <div className="panel px-4 py-2">
          <span className="text-muted-foreground">SKILLS INDEXED</span>
          <span className="ml-2 text-primary font-bold">{skills.length}</span>
        </div>
        <div className="panel px-4 py-2">
          <span className="text-muted-foreground">EQUIPPED</span>
          <span className={`ml-2 font-bold ${equippedCount > 0 ? 'text-success text-glow-success' : 'text-muted-foreground'}`}>
            {equippedCount}/4
          </span>
        </div>
        <div className="panel px-4 py-2">
          <span className="text-muted-foreground">BATTLES WON</span>
          <span className="ml-2 text-warning text-glow-warning font-bold">{battlesWon}</span>
        </div>
      </motion.div>

      {/* Version info */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 1 }}
        className="absolute bottom-4 text-[8px] text-muted-foreground"
      >
        v1.0.0 • PRESS START
      </motion.p>
    </div>
  );
};

export default Index;
