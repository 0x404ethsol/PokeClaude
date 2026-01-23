import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Text } from '@react-three/drei';
import { motion } from 'framer-motion';
import * as THREE from 'three';
import { Header } from '@/components/shared/Header';
import { useNavigate } from 'react-router-dom';
import { useSkillStore, Gym } from '@/store/skillStore';

interface GymBuildingProps {
  position: [number, number, number];
  gym: Gym;
  onClick: () => void;
}

const GymBuilding = ({ position, gym, onClick }: GymBuildingProps) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5 + position[0]) * 0.05;

      // Scale on hover
      const targetScale = hovered ? 1.1 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  const color = gym.color;

  return (
    <group
      ref={meshRef}
      position={position}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* Building base */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.5, 1, 1.5]} />
        <meshStandardMaterial color={color} />
      </mesh>

      {/* Roof */}
      <mesh position={[0, 1.25, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[1.2, 0.6, 4]} />
        <meshStandardMaterial color={hovered ? '#ffffff' : color} emissive={color} emissiveIntensity={0.3} />
      </mesh>

      {/* Door */}
      <mesh position={[0, 0.3, 0.76]}>
        <boxGeometry args={[0.4, 0.6, 0.02]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>

      {/* Completed badge */}
      {gym.completed && (
        <mesh position={[0.6, 1.2, 0.6]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#FFD700" emissive="#FFD700" emissiveIntensity={0.5} />
        </mesh>
      )}

      {/* Glow effect when hovered */}
      {hovered && (
        <pointLight position={[0, 1.5, 0]} color={color} intensity={2} distance={3} />
      )}

      {/* Label */}
      <Text
        position={[0, 2, 0]}
        fontSize={0.18}
        color="#e8e8e8"
        anchorX="center"
        font="/fonts/PressStart2P-Regular.ttf"
        characters="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?:-"
      >
        {gym.icon} {gym.name.toUpperCase().replace(' GYM', '')}
      </Text>

      {/* Difficulty indicator */}
      <Text
        position={[0, 1.7, 0]}
        fontSize={0.1}
        color={gym.difficulty === 'elite' ? '#FFD700' : gym.difficulty === 'hard' ? '#FF6B6B' : gym.difficulty === 'medium' ? '#4ECDC4' : '#95E1D3'}
        anchorX="center"
        font="/fonts/PressStart2P-Regular.ttf"
      >
        {gym.difficulty.toUpperCase()}
      </Text>
    </group>
  );
};

const OverworldScene = ({ gyms, onSelectGym }: { gyms: Gym[]; onSelectGym: (gymId: string) => void }) => {
  // Calculate positions in a circle around center
  const getPosition = (index: number, total: number): [number, number, number] => {
    const radius = 5;
    const angle = (index / total) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * radius, 0, Math.sin(angle) * radius];
  };

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
      <pointLight position={[0, 5, 0]} intensity={0.5} color="#4a9eff" />

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color="#1a2a1a" />
      </mesh>

      {/* Grass patches */}
      {[...Array(50)].map((_, i) => {
        const x = (Math.random() - 0.5) * 25;
        const z = (Math.random() - 0.5) * 25;
        return (
          <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.2 + Math.random() * 0.3, 8]} />
            <meshStandardMaterial color={`hsl(120, 40%, ${15 + Math.random() * 10}%)`} />
          </mesh>
        );
      })}

      {/* Path circles */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[4, 4.5, 32]} />
        <meshStandardMaterial color="#3a3a3a" />
      </mesh>

      {/* Gym buildings */}
      {gyms.map((gym, index) => (
        <GymBuilding
          key={gym.id}
          position={getPosition(index, gyms.length)}
          gym={gym}
          onClick={() => onSelectGym(gym.id)}
        />
      ))}

      {/* Central monument - PokeClaude HQ */}
      <group position={[0, 0, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.5, 0.6, 0.6, 8]} />
          <meshStandardMaterial color="#4a4a6a" />
        </mesh>
        <mesh position={[0, 1, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial
            color="#4a9eff"
            emissive="#4a9eff"
            emissiveIntensity={0.5}
            transparent
            opacity={0.8}
          />
        </mesh>
        <pointLight position={[0, 1.5, 0]} color="#4a9eff" intensity={1} distance={5} />
        <Text
          position={[0, 2, 0]}
          fontSize={0.15}
          color="#e8e8e8"
          anchorX="center"
          font="/fonts/PressStart2P-Regular.ttf"
        >
          POKECLAUDE HQ
        </Text>
      </group>

      {/* Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={5}
        maxDistance={25}
        maxPolarAngle={Math.PI / 2.5}
        target={[0, 0, 0]}
      />
    </>
  );
};

const OverworldPage = () => {
  const navigate = useNavigate();
  const { gyms, badges, battlesWon } = useSkillStore();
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

  const completedGyms = gyms.filter(g => g.completed).length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 relative">
        {/* 3D Canvas */}
        <div className="absolute inset-0 canvas-container">
          <Canvas
            camera={{ position: [0, 12, 15], fov: 50 }}
            shadows
          >
            <OverworldScene gyms={gyms} onSelectGym={handleSelectGym} />
          </Canvas>
        </div>

        {/* Overlay UI - Stats */}
        <div className="absolute top-4 left-4 panel">
          <div className="panel-inner">
            <h2 className="text-sm font-bold text-foreground mb-2">🗺️ OVERWORLD</h2>
            <p className="text-[10px] text-muted-foreground mb-3">
              Click on a Gym to challenge its leader!
            </p>
            <div className="space-y-1 text-[10px]">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Gyms Completed:</span>
                <span className="text-primary">{completedGyms}/{gyms.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Battles Won:</span>
                <span className="text-success">{battlesWon}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Badges:</span>
                <span>{badges.length > 0 ? badges.join(' ') : 'None'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions */}
        <div className="absolute bottom-4 left-4 panel px-3 py-2">
          <p className="text-[10px] text-muted-foreground">
            🖱️ DRAG TO ROTATE • SCROLL TO ZOOM • CLICK GYM TO CHALLENGE
          </p>
        </div>

        {/* Selected Gym panel */}
        {selectedGym && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute top-4 right-4 panel w-72"
          >
            <div className="panel-inner">
              {/* Gym Header */}
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl"
                  style={{ backgroundColor: selectedGym.color + '40' }}
                >
                  {selectedGym.icon}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-foreground">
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
                  <span className="text-[10px] font-bold">{selectedGym.leaderName}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground">Difficulty:</span>
                  <span
                    className="text-[10px] font-bold uppercase"
                    style={{
                      color: selectedGym.difficulty === 'elite' ? '#FFD700'
                        : selectedGym.difficulty === 'hard' ? '#FF6B6B'
                        : selectedGym.difficulty === 'medium' ? '#4ECDC4'
                        : '#95E1D3'
                    }}
                  >
                    {selectedGym.difficulty}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {selectedGym.taskDescription}
                </p>
              </div>

              {/* Status / Actions */}
              {selectedGym.completed ? (
                <div className="flex items-center justify-center gap-2 py-2 bg-success/20 rounded">
                  <span className="text-success text-sm">✓</span>
                  <span className="text-[10px] text-success font-bold">COMPLETED</span>
                  {selectedGym.badge && <span>{selectedGym.badge}</span>}
                </div>
              ) : (
                <button
                  onClick={handleEnterGym}
                  className="w-full btn-pixel text-[10px]"
                >
                  ⚔️ CHALLENGE GYM
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* Badges display */}
        {badges.length > 0 && (
          <div className="absolute bottom-4 right-4 panel">
            <div className="panel-inner p-2">
              <p className="text-[10px] text-muted-foreground mb-1">BADGES</p>
              <div className="flex gap-1">
                {badges.map((badge, i) => (
                  <span key={i} className="text-lg">{badge}</span>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default OverworldPage;
