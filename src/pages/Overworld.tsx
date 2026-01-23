import { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text, Sky, Stars, Cloud } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { Header } from '@/components/shared/Header';
import { useNavigate, Link } from 'react-router-dom';
import { useSkillStore, Gym } from '@/store/skillStore';
import { Plus, Trash2 } from 'lucide-react';

interface GymBuildingProps {
  position: [number, number, number];
  gym: Gym;
  onClick: () => void;
  isSelected: boolean;
}

// Animated floating particles
const FloatingParticle = ({ position, color }: { position: [number, number, number]; color: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const speed = useMemo(() => 0.5 + Math.random() * 0.5, []);
  const offset = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed + offset) * 0.3;
      meshRef.current.rotation.y += 0.01;
    }
  });

  return (
    <mesh ref={meshRef} position={position}>
      <octahedronGeometry args={[0.08, 0]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
    </mesh>
  );
};

// Tree component for decoration
const Tree = ({ position }: { position: [number, number, number] }) => {
  const scale = 0.8 + Math.random() * 0.4;
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.08, 0.12, 0.8, 6]} />
        <meshStandardMaterial color="#5D4037" />
      </mesh>
      <mesh position={[0, 1, 0]}>
        <coneGeometry args={[0.4, 0.8, 6]} />
        <meshStandardMaterial color="#2E7D32" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <coneGeometry args={[0.3, 0.6, 6]} />
        <meshStandardMaterial color="#388E3C" />
      </mesh>
    </group>
  );
};

// Rock component
const Rock = ({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) => {
  return (
    <mesh position={position} scale={scale} rotation={[0, Math.random() * Math.PI, 0]}>
      <dodecahedronGeometry args={[0.2, 0]} />
      <meshStandardMaterial color="#757575" roughness={0.9} />
    </mesh>
  );
};

const GymBuilding = ({ position, gym, onClick, isSelected }: GymBuildingProps) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.05;

      // Scale on hover or selection
      const targetScale = hovered || isSelected ? 1.15 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  const color = gym.color;
  const difficultyColors = {
    easy: '#4CAF50',
    medium: '#FF9800',
    hard: '#F44336',
    elite: '#9C27B0',
  };

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Foundation/Platform */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[1.2, 1.3, 0.1, 8]} />
        <meshStandardMaterial color="#424242" />
      </mesh>

      {/* Building base - Pokemon Gym style */}
      <mesh position={[0, 0.6, 0]}>
        <boxGeometry args={[1.8, 1.0, 1.8]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Columns */}
      {[-0.7, 0.7].map((x) => (
        <mesh key={x} position={[x, 0.6, 0.85]}>
          <cylinderGeometry args={[0.1, 0.12, 1.0, 8]} />
          <meshStandardMaterial color="#E0E0E0" />
        </mesh>
      ))}

      {/* Roof - Japanese temple style */}
      <mesh position={[0, 1.3, 0]}>
        <boxGeometry args={[2.2, 0.15, 2.2]} />
        <meshStandardMaterial color={hovered || isSelected ? '#FFFFFF' : color} emissive={color} emissiveIntensity={0.2} />
      </mesh>

      {/* Roof top decoration */}
      <mesh position={[0, 1.6, 0]}>
        <coneGeometry args={[0.8, 0.5, 4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>

      {/* Door */}
      <mesh position={[0, 0.4, 0.91]}>
        <boxGeometry args={[0.5, 0.7, 0.02]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>

      {/* Gym emblem/sign */}
      <mesh position={[0, 0.9, 0.92]}>
        <circleGeometry args={[0.2, 16]} />
        <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.5} />
      </mesh>

      {/* Difficulty indicator lights */}
      <mesh position={[0, 1.45, 0]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial
          color={difficultyColors[gym.difficulty]}
          emissive={difficultyColors[gym.difficulty]}
          emissiveIntensity={1}
        />
      </mesh>

      {/* Completed badge - Floating star */}
      {gym.completed && (
        <group position={[0.8, 1.8, 0.8]}>
          <mesh>
            <sphereGeometry args={[0.18, 16, 16]} />
            <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.8} />
          </mesh>
          <pointLight color="#FFD700" intensity={1} distance={2} />
        </group>
      )}

      {/* Glow effect when hovered/selected */}
      {(hovered || isSelected) && (
        <pointLight position={[0, 2, 0]} color={color} intensity={3} distance={4} />
      )}

      {/* Selection ring */}
      {isSelected && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.4, 1.6, 32]} />
          <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={1} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Label */}
      <Text
        position={[0, 2.2, 0]}
        fontSize={0.18}
        color="#FFFFFF"
        anchorX="center"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {gym.icon} {gym.name.toUpperCase().replace(' GYM', '')}
      </Text>

      {/* Difficulty indicator text */}
      <Text
        position={[0, 1.95, 0]}
        fontSize={0.1}
        color={difficultyColors[gym.difficulty]}
        anchorX="center"
        outlineWidth={0.01}
        outlineColor="#000000"
      >
        {gym.difficulty.toUpperCase()}
      </Text>
    </group>
  );
};

// Central monument - PokeClaude HQ
const CentralMonument = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Base platform */}
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[1.5, 1.8, 0.2, 8]} />
        <meshStandardMaterial color="#37474F" />
      </mesh>

      {/* Steps */}
      {[0.3, 0.5].map((y, i) => (
        <mesh key={i} position={[0, y, 0]}>
          <cylinderGeometry args={[1.2 - i * 0.3, 1.3 - i * 0.3, 0.15, 8]} />
          <meshStandardMaterial color="#455A64" />
        </mesh>
      ))}

      {/* Main pillar */}
      <mesh position={[0, 1.2, 0]}>
        <cylinderGeometry args={[0.4, 0.5, 1.2, 8]} />
        <meshStandardMaterial color="#1E88E5" metalness={0.3} roughness={0.5} />
      </mesh>

      {/* Rotating orb holder */}
      <group ref={groupRef} position={[0, 2, 0]}>
        {/* Orbiting rings */}
        <mesh rotation={[Math.PI / 4, 0, 0]}>
          <torusGeometry args={[0.6, 0.03, 8, 32]} />
          <meshStandardMaterial color="#64B5F6" emissive="#64B5F6" emissiveIntensity={0.5} />
        </mesh>
        <mesh rotation={[-Math.PI / 4, Math.PI / 2, 0]}>
          <torusGeometry args={[0.6, 0.03, 8, 32]} />
          <meshStandardMaterial color="#64B5F6" emissive="#64B5F6" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* Central glowing orb */}
      <mesh position={[0, 2, 0]}>
        <sphereGeometry args={[0.35, 32, 32]} />
        <meshStandardMaterial
          color="#42A5F5"
          emissive="#42A5F5"
          emissiveIntensity={1}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Light source */}
      <pointLight position={[0, 2, 0]} color="#42A5F5" intensity={2} distance={8} />

      {/* Label */}
      <Text
        position={[0, 3, 0]}
        fontSize={0.2}
        color="#FFFFFF"
        anchorX="center"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        POKECLAUDE HQ
      </Text>
    </group>
  );
};

const OverworldScene = ({ gyms, onSelectGym, selectedGymId }: { gyms: Gym[]; onSelectGym: (gymId: string) => void; selectedGymId: string | null }) => {
  // Calculate positions in a circle around center
  const getPosition = (index: number, total: number): [number, number, number] => {
    const radius = 7;
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
  };

  // Generate tree positions
  const treePositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 10 + Math.random() * 8;
      positions.push([Math.cos(angle) * distance, 0, Math.sin(angle) * distance]);
    }
    return positions;
  }, []);

  // Generate rock positions
  const rockPositions = useMemo(() => {
    const positions: [number, number, number][] = [];
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 8 + Math.random() * 10;
      positions.push([Math.cos(angle) * distance, 0, Math.sin(angle) * distance]);
    }
    return positions;
  }, []);

  // Generate particle positions
  const particlePositions = useMemo(() => {
    const positions: { pos: [number, number, number]; color: string }[] = [];
    for (let i = 0; i < 50; i++) {
      const x = (Math.random() - 0.5) * 30;
      const y = 1 + Math.random() * 3;
      const z = (Math.random() - 0.5) * 30;
      const colors = ['#FFD700', '#64B5F6', '#81C784', '#F48FB1'];
      positions.push({ pos: [x, y, z], color: colors[Math.floor(Math.random() * colors.length)] });
    }
    return positions;
  }, []);

  return (
    <>
      {/* Sky */}
      <Sky sunPosition={[100, 20, 100]} turbidity={0.3} rayleigh={0.5} />
      <Stars radius={100} depth={50} count={1000} factor={4} fade speed={1} />

      {/* Clouds */}
      <Cloud position={[-10, 15, -10]} opacity={0.5} speed={0.2} />
      <Cloud position={[10, 12, 5]} opacity={0.4} speed={0.3} />
      <Cloud position={[5, 14, -15]} opacity={0.3} speed={0.25} />

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 20, 5]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <hemisphereLight args={['#87CEEB', '#228B22', 0.3]} />

      {/* Ground - Multiple layers for depth */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <circleGeometry args={[25, 64]} />
        <meshStandardMaterial color="#2E7D32" />
      </mesh>

      {/* Path circles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[6, 7.5, 64]} />
        <meshStandardMaterial color="#5D4037" />
      </mesh>

      {/* Inner decorative ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[2, 2.5, 64]} />
        <meshStandardMaterial color="#37474F" />
      </mesh>

      {/* Grass patches */}
      {[...Array(80)].map((_, i) => {
        const x = (Math.random() - 0.5) * 40;
        const z = (Math.random() - 0.5) * 40;
        const size = 0.2 + Math.random() * 0.4;
        return (
          <mesh key={`grass-${i}`} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[size, 8]} />
            <meshStandardMaterial color={`hsl(${100 + Math.random() * 30}, 60%, ${25 + Math.random() * 15}%)`} />
          </mesh>
        );
      })}

      {/* Trees */}
      {treePositions.map((pos, i) => (
        <Tree key={`tree-${i}`} position={pos} />
      ))}

      {/* Rocks */}
      {rockPositions.map((pos, i) => (
        <Rock key={`rock-${i}`} position={pos} scale={0.5 + Math.random() * 1} />
      ))}

      {/* Floating particles */}
      {particlePositions.map((p, i) => (
        <FloatingParticle key={`particle-${i}`} position={p.pos} color={p.color} />
      ))}

      {/* Gym buildings */}
      {gyms.map((gym, index) => (
        <GymBuilding
          key={gym.id}
          position={getPosition(index, gyms.length)}
          gym={gym}
          onClick={() => onSelectGym(gym.id)}
          isSelected={selectedGymId === gym.id}
        />
      ))}

      {/* Central monument - PokeClaude HQ */}
      <CentralMonument />

      {/* Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={6}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.2}
        target={[0, 0, 0]}
      />
    </>
  );
};

const OverworldPage = () => {
  const navigate = useNavigate();
  const { gyms, badges, battlesWon, deleteGym } = useSkillStore();
  const [selectedGymId, setSelectedGymId] = useState<string | null>(null);

  const selectedGym = gyms.find(g => g.id === selectedGymId);

  const handleSelectGym = (gymId: string) => {
    setSelectedGymId(gymId);
  };

  const handleEnterGym = () => {
    if (selectedGymId) {
      navigate(`/gym-battle/${selectedGymId}`);
    }
  };

  const handleDeleteGym = () => {
    if (selectedGymId) {
      deleteGym(selectedGymId);
      setSelectedGymId(null);
    }
  };

  const completedGyms = gyms.filter(g => g.completed).length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 relative">
        {/* 3D Canvas */}
        <div className="absolute inset-0 canvas-container">
          <Canvas
            camera={{ position: [0, 15, 20], fov: 50 }}
            shadows
          >
            <OverworldScene gyms={gyms} onSelectGym={handleSelectGym} selectedGymId={selectedGymId} />
          </Canvas>
        </div>

        {/* Overlay UI - Stats */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="absolute top-4 left-4 panel bg-slate-900/90 backdrop-blur-sm"
        >
          <div className="panel-inner">
            <h2 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
              <span className="text-lg">🗺️</span> OVERWORLD
            </h2>
            <p className="text-[10px] text-muted-foreground mb-3">
              Click on a Gym to view details!
            </p>
            <div className="space-y-2 text-[10px]">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Gyms Completed:</span>
                <span className="text-primary font-bold">{completedGyms}/{gyms.length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Battles Won:</span>
                <span className="text-success font-bold">{battlesWon}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Badges:</span>
                <span className="font-bold">{badges.length > 0 ? badges.slice(0, 5).join(' ') : 'None'}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Instructions */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-4 left-4 panel px-4 py-2 bg-slate-900/90 backdrop-blur-sm"
        >
          <p className="text-[10px] text-muted-foreground">
            🖱️ DRAG TO ROTATE • SCROLL TO ZOOM • CLICK GYM TO SELECT
          </p>
        </motion.div>

        {/* Selected Gym panel */}
        {selectedGym && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute top-4 right-4 panel w-80 bg-slate-900/95 backdrop-blur-sm border-2"
            style={{ borderColor: selectedGym.color }}
          >
            <div className="panel-inner">
              {/* Gym Header */}
              <div className="flex items-center gap-3 mb-3">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shadow-lg"
                  style={{ backgroundColor: selectedGym.color + '40', borderColor: selectedGym.color, borderWidth: 2 }}
                >
                  {selectedGym.icon}
                </motion.div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    {selectedGym.name.toUpperCase()}
                  </h3>
                  <p className="text-[10px] text-muted-foreground">
                    {selectedGym.leaderTitle}
                  </p>
                </div>
              </div>

              {/* Gym Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Leader:</span>
                  <span className="text-[10px] font-bold text-white">{selectedGym.leaderName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Difficulty:</span>
                  <span
                    className="text-[10px] font-bold uppercase px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: selectedGym.difficulty === 'elite' ? '#9C27B0'
                        : selectedGym.difficulty === 'hard' ? '#F44336'
                        : selectedGym.difficulty === 'medium' ? '#FF9800'
                        : '#4CAF50',
                      color: 'white'
                    }}
                  >
                    {selectedGym.difficulty}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Reward:</span>
                  <span className="text-[10px] font-bold text-yellow-400">
                    {selectedGym.badge || '🏅'} +{selectedGym.reward || 100} XP
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground pt-2 border-t border-slate-700">
                  {selectedGym.taskDescription}
                </p>
              </div>

              {/* Status / Actions */}
              {selectedGym.completed ? (
                <div className="flex items-center justify-center gap-2 py-3 bg-success/20 rounded-lg border border-success/50">
                  <span className="text-success text-lg">✓</span>
                  <span className="text-xs text-success font-bold">COMPLETED</span>
                  {selectedGym.badge && <span className="text-lg">{selectedGym.badge}</span>}
                </div>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleEnterGym}
                    className="flex-1 btn-pixel text-xs bg-gradient-to-r from-yellow-500 to-orange-500 text-slate-900 font-bold"
                  >
                    ⚔️ CHALLENGE GYM
                  </button>
                  <button
                    onClick={handleDeleteGym}
                    className="px-3 btn-pixel text-xs bg-red-500/20 text-red-400 border border-red-500/50 hover:bg-red-500/30"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Badges display */}
        {badges.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="absolute bottom-4 right-4 panel bg-slate-900/90 backdrop-blur-sm"
          >
            <div className="panel-inner p-3">
              <p className="text-[10px] text-muted-foreground mb-2">BADGES EARNED</p>
              <div className="flex gap-2 flex-wrap max-w-xs">
                {badges.map((badge, i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                    className="text-2xl"
                  >
                    {badge}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Create Gym FAB */}
        <Link to="/create-gym">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400 }}
            className="absolute top-20 right-4 w-14 h-14 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center cursor-pointer shadow-xl"
            style={{ boxShadow: '0 0 25px rgba(234, 179, 8, 0.5)' }}
          >
            <Plus size={28} className="text-slate-900" strokeWidth={3} />
          </motion.div>
        </Link>
      </main>
    </div>
  );
};

export default OverworldPage;
