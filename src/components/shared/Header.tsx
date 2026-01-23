import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useSkillStore } from '@/store/skillStore';
import { Plus } from 'lucide-react';

const navItems = [
  { path: '/', label: 'HOME' },
  { path: '/skills', label: 'SKILLDEX' },
  { path: '/tree', label: 'SKILL TREE' },
  { path: '/overworld', label: 'OVERWORLD' },
  { path: '/battle', label: 'BATTLE' },
];

export const Header = () => {
  const location = useLocation();
  const equippedSkills = useSkillStore((state) => state.equippedSkills);
  const equippedCount = equippedSkills.filter(Boolean).length;

  return (
    <header className="panel border-b-2 border-border">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <motion.div
              className="text-2xl"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              🎮
            </motion.div>
            <span className="text-primary text-glow-primary text-sm font-bold tracking-wider">
              SKILLDEX
            </span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="relative px-3 py-2 text-xs group"
              >
                <motion.span
                  className={`transition-colors ${
                    location.pathname === item.path
                      ? 'text-primary text-glow-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                  whileHover={{ scale: 1.05 }}
                >
                  {item.label}
                </motion.span>
                {location.pathname === item.path && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                    initial={false}
                  />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <Link
              to="/create-gym"
              className="flex items-center gap-1.5 panel px-3 py-1.5 hover:bg-primary/10 transition-colors"
            >
              <Plus size={14} className="text-primary" />
              <span className="text-xs font-bold text-primary">NEW GYM</span>
            </Link>
            <div className="flex items-center gap-2 panel px-3 py-1.5">
              <span className="text-xs text-muted-foreground">EQUIPPED</span>
              <span className={`text-xs font-bold ${equippedCount > 0 ? 'text-primary text-glow-primary' : 'text-muted-foreground'}`}>
                {equippedCount}/4
              </span>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex md:hidden items-center justify-center gap-1 mt-3 pt-3 border-t border-border">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-2 py-1 text-[10px] ${
                location.pathname === item.path
                  ? 'text-primary'
                  : 'text-muted-foreground'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};
