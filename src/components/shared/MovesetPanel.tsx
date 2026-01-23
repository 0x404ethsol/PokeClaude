import { motion } from 'framer-motion';
import { useSkillStore, Skill } from '@/store/skillStore';
import { X } from 'lucide-react';

interface MovesetPanelProps {
  compact?: boolean;
}

export const MovesetPanel = ({ compact = false }: MovesetPanelProps) => {
  const { skills, equippedSkills, unequipSkill } = useSkillStore();

  const getSkillById = (id: string | null): Skill | undefined => {
    if (!id) return undefined;
    return skills.find(s => s.id === id);
  };

  return (
    <div className="panel">
      <div className="panel-inner">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs text-muted-foreground">MOVESET</h3>
          <span className="text-[10px] text-primary">
            {equippedSkills.filter(Boolean).length}/4 EQUIPPED
          </span>
        </div>
        
        <div className={`grid ${compact ? 'grid-cols-2 gap-2' : 'grid-cols-4 gap-3'}`}>
          {equippedSkills.map((skillId, index) => {
            const skill = getSkillById(skillId);
            
            return (
              <motion.div
                key={index}
                className={`moveset-slot ${skill ? 'filled equipped' : ''}`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {skill ? (
                  <div className="relative w-full h-full p-2 flex flex-col items-center justify-center">
                    <button
                      onClick={() => unequipSkill(index)}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center text-xs hover:scale-110 transition-transform"
                    >
                      <X size={12} />
                    </button>
                    <span className="text-xl mb-1">{skill.icon}</span>
                    <span className="text-[8px] text-center text-foreground leading-tight line-clamp-2">
                      {skill.name}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-muted-foreground">
                    <span className="text-lg opacity-30">+</span>
                    <span className="text-[8px] mt-1">SLOT {index + 1}</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
