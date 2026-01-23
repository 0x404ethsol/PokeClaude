import { motion } from 'framer-motion';
import { Skill, useSkillStore } from '@/store/skillStore';

interface SkillCardProps {
  skill: Skill;
  isSelected?: boolean;
  onClick?: () => void;
  showEquipButton?: boolean;
}

export const SkillCard = ({ skill, isSelected, onClick, showEquipButton = false }: SkillCardProps) => {
  const { equippedSkills, equipSkill, unequipSkill } = useSkillStore();
  
  const isEquipped = equippedSkills.includes(skill.id);
  const equippedSlot = equippedSkills.findIndex(id => id === skill.id);
  const canEquip = !isEquipped && equippedSkills.some(s => s === null);

  const handleEquip = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isEquipped) {
      unequipSkill(equippedSlot);
    } else if (canEquip) {
      equipSkill(skill.id);
    }
  };

  return (
    <motion.div
      className={`panel cursor-pointer transition-all ${
        isSelected 
          ? 'border-primary skill-glow' 
          : isEquipped 
            ? 'border-success' 
            : 'hover:border-muted-foreground'
      }`}
      onClick={onClick}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <div className="panel-inner p-3">
        <div className="flex items-start gap-3">
          {/* Icon */}
          <div className="text-2xl shrink-0">{skill.icon}</div>
          
          <div className="flex-1 min-w-0">
            {/* Name and tier */}
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="text-xs font-bold text-foreground truncate">
                {skill.name}
              </h4>
              <div className="flex shrink-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span
                    key={i}
                    className={`text-[10px] ${
                      i < skill.tier ? 'tier-star' : 'text-muted opacity-30'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-1 mb-2">
              {skill.tags.slice(0, 3).map(tag => (
                <span key={tag} className="tag-chip">
                  {tag}
                </span>
              ))}
            </div>

            {/* Status indicator */}
            {isEquipped && (
              <span className="text-[10px] text-success text-glow-success">
                ✓ EQUIPPED
              </span>
            )}
          </div>
        </div>

        {/* Equip button */}
        {showEquipButton && (
          <button
            onClick={handleEquip}
            disabled={!isEquipped && !canEquip}
            className={`w-full mt-3 btn-pixel text-[10px] ${
              isEquipped 
                ? 'bg-destructive border-destructive hover:bg-destructive/80' 
                : canEquip 
                  ? '' 
                  : 'opacity-50 cursor-not-allowed'
            }`}
          >
            {isEquipped ? 'UNEQUIP' : canEquip ? 'EQUIP' : 'SLOTS FULL'}
          </button>
        )}
      </div>
    </motion.div>
  );
};
