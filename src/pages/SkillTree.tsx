import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Line } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { Header } from '@/components/shared/Header';
import { useSkillStore, Skill } from '@/store/skillStore';

// Node positions for each skill (manually laid out for visual appeal)
const getNodePosition = (skill: Skill, index: number): [number, number, number] => {
  const categoryPositions: Record<string, { x: number; z: number }> = {
    frontend: { x: -3, z: -2 },
    backend: { x: 3, z: -2 },
    integration: { x: 0, z: 2 },
    meta: { x: -3, z: 2 },
    documents: { x: 3, z: 2 },
  };

  const base = categoryPositions[skill.category] || { x: 0, z: 0 };
  const offset = (index % 3) * 1.5;
  const y = skill.tier * 0.8;

  return [base.x + offset - 1.5, y, base.z];
};

const getCategoryColor = (category: string): string => {
  const colors: Record<string, string> = {
    frontend: '#4a9eff',
    backend: '#4aff4a',
    integration: '#ffff4a',
    meta: '#ff4aff',
    documents: '#ff944a',
  };
  return colors[category] || '#ffffff';
};

interface SkillNodeProps {
  skill: Skill;
  position: [number, number, number];
  isEquipped: boolean;
  isSelected: boolean;
  onClick: () => void;
}

const SkillNode = ({ skill, position, isEquipped, isSelected, onClick }: SkillNodeProps) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const color = getCategoryColor(skill.category);

  useFrame((state) => {
    if (meshRef.current) {
      // Floating animation
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + position[0]) * 0.1;
      
      // Scale on hover
      const targetScale = hovered || isSelected ? 1.3 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  return (
    <group position={position}>
      {/* Main node */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <dodecahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isEquipped ? 0.8 : isSelected ? 0.5 : 0.2}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Glow effect for equipped skills */}
      {isEquipped && (
        <mesh>
          <sphereGeometry args={[0.6, 16, 16]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.2}
          />
        </mesh>
      )}

      {/* Label */}
      <Text
        position={[0, -0.7, 0]}
        fontSize={0.15}
        color="#e8e8e8"
        anchorX="center"
        anchorY="top"
        font="/fonts/PressStart2P-Regular.ttf"
        characters="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
      >
        {skill.icon}
      </Text>
    </group>
  );
};

interface ConnectionLineProps {
  start: [number, number, number];
  end: [number, number, number];
}

const ConnectionLine = ({ start, end }: ConnectionLineProps) => {
  return (
    <Line
      points={[start, end]}
      color="#4a4a6a"
      lineWidth={1}
      transparent
      opacity={0.5}
    />
  );
};

const SkillTree3D = () => {
  const { skills, equippedSkills, selectedSkillId, selectSkill } = useSkillStore();

  const nodePositions = useMemo(() => {
    const positions: Record<string, [number, number, number]> = {};
    skills.forEach((skill, index) => {
      positions[skill.id] = getNodePosition(skill, index);
    });
    return positions;
  }, [skills]);

  // Generate connection lines based on prerequisites
  const connections = useMemo(() => {
    const lines: Array<{ from: string; to: string }> = [];
    skills.forEach(skill => {
      if (skill.prerequisites) {
        skill.prerequisites.forEach(prereq => {
          if (nodePositions[prereq]) {
            lines.push({ from: prereq, to: skill.id });
          }
        });
      }
    });
    return lines;
  }, [skills, nodePositions]);

  return (
    <>
      {/* Ambient light */}
      <ambientLight intensity={0.4} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4a9eff" />

      {/* Connection lines */}
      {connections.map((conn, i) => (
        <ConnectionLine
          key={i}
          start={nodePositions[conn.from]}
          end={nodePositions[conn.to]}
        />
      ))}

      {/* Skill nodes */}
      {skills.map((skill) => (
        <SkillNode
          key={skill.id}
          skill={skill}
          position={nodePositions[skill.id]}
          isEquipped={equippedSkills.includes(skill.id)}
          isSelected={selectedSkillId === skill.id}
          onClick={() => selectSkill(skill.id)}
        />
      ))}

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#1a1a2e" transparent opacity={0.5} />
      </mesh>

      {/* Grid helper */}
      <gridHelper args={[20, 20, '#2a2a4e', '#1a1a3e']} position={[0, -0.49, 0]} />

      {/* Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2.2}
      />
    </>
  );
};

const SkillTreePage = () => {
  const { skills, selectedSkillId, equippedSkills, equipSkill, unequipSkill } = useSkillStore();
  
  const selectedSkill = skills.find(s => s.id === selectedSkillId);
  const isEquipped = selectedSkill ? equippedSkills.includes(selectedSkill.id) : false;
  const equippedSlot = selectedSkill ? equippedSkills.findIndex(id => id === selectedSkill.id) : -1;
  const canEquip = selectedSkill && !isEquipped && equippedSkills.some(s => s === null);

  const handleEquip = () => {
    if (!selectedSkill) return;
    if (isEquipped) {
      unequipSkill(equippedSlot);
    } else if (canEquip) {
      equipSkill(selectedSkill.id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex">
        {/* 3D Canvas */}
        <div className="flex-1 canvas-container relative">
          <Canvas camera={{ position: [8, 8, 8], fov: 50 }}>
            <SkillTree3D />
          </Canvas>
          
          {/* Instructions overlay */}
          <div className="absolute bottom-4 left-4 panel px-3 py-2">
            <p className="text-[10px] text-muted-foreground">
              🖱️ DRAG TO ROTATE • SCROLL TO ZOOM • RIGHT-CLICK TO PAN
            </p>
          </div>

          {/* Legend */}
          <div className="absolute top-4 left-4 panel">
            <div className="panel-inner p-2 space-y-1">
              <p className="text-[10px] text-muted-foreground mb-2">CATEGORIES</p>
              {['frontend', 'backend', 'integration', 'meta', 'documents'].map(cat => (
                <div key={cat} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-sm"
                    style={{ backgroundColor: getCategoryColor(cat) }}
                  />
                  <span className="text-[10px] capitalize text-foreground">{cat}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-80 panel border-l-2 border-border">
          <div className="panel-inner h-full">
            <h2 className="text-sm font-bold text-foreground mb-4">SELECTED SKILL</h2>
            
            {selectedSkill ? (
              <motion.div
                key={selectedSkill.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{selectedSkill.icon}</span>
                  <div>
                    <h3 className="text-xs font-bold">{selectedSkill.name}</h3>
                    <div className="flex mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span
                          key={i}
                          className={`text-[10px] ${i < selectedSkill.tier ? 'tier-star' : 'text-muted opacity-30'}`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-muted-foreground">
                  {selectedSkill.description}
                </p>

                <div className="flex flex-wrap gap-1">
                  {selectedSkill.tags.map(tag => (
                    <span key={tag} className="tag-chip">{tag}</span>
                  ))}
                </div>

                {isEquipped && (
                  <div className="p-2 bg-success/10 border border-success/30 rounded-sm">
                    <span className="text-[10px] text-success">✓ EQUIPPED</span>
                  </div>
                )}

                <button
                  onClick={handleEquip}
                  disabled={!isEquipped && !canEquip}
                  className={`w-full btn-pixel text-[10px] ${
                    isEquipped 
                      ? 'bg-destructive border-destructive' 
                      : canEquip 
                        ? '' 
                        : 'opacity-50 cursor-not-allowed'
                  }`}
                >
                  {isEquipped ? 'UNEQUIP' : canEquip ? 'EQUIP' : 'SLOTS FULL'}
                </button>
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                <span className="text-3xl mb-3 opacity-30">🌳</span>
                <span className="text-[10px]">CLICK A NODE TO SELECT</span>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
};

export default SkillTreePage;
