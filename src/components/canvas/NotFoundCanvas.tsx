'use client';

import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function FloatingObject() {
    const groupRef = useRef<THREE.Group>(null);

    useFrame(({ clock, pointer }, delta) => {
        if (!groupRef.current) return;

        groupRef.current.rotation.y += delta * 0.18;
        groupRef.current.rotation.x = THREE.MathUtils.damp(
            groupRef.current.rotation.x,
            pointer.y * 0.18,
            4,
            delta
        );
        groupRef.current.position.y =
            Math.sin(clock.getElapsedTime() * 0.8) * 0.12;
    });

    return (
        <group ref={groupRef}>
            <mesh rotation={[0.2, 0.4, 0]}>
                <icosahedronGeometry args={[1.65, 1]} />
                <meshStandardMaterial
                    color="#10b981"
                    emissive="#10b981"
                    emissiveIntensity={0.35}
                    wireframe
                    transparent
                    opacity={0.55}
                />
            </mesh>
            <mesh scale={0.82}>
                <icosahedronGeometry args={[1.65, 1]} />
                <meshBasicMaterial
                    color="#10b981"
                    transparent
                    opacity={0.08}
                    side={THREE.DoubleSide}
                />
            </mesh>
            <mesh position={[0, -1.85, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[1.45, 1.48, 64]} />
                <meshBasicMaterial
                    color="#10b981"
                    transparent
                    opacity={0.25}
                    side={THREE.DoubleSide}
                />
            </mesh>
        </group>
    );
}

export default function NotFoundCanvas() {
    return (
        <Canvas
            camera={{ position: [0, 0, 5.2], fov: 42 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true }}
            style={{ background: 'transparent' }}
        >
            <ambientLight intensity={0.45} />
            <pointLight position={[3, 3, 4]} color="#10b981" intensity={8} />
            <pointLight position={[-3, -2, 2]} color="#ffffff" intensity={3} />
            <FloatingObject />
            <Sparkles
                count={55}
                scale={[7, 5, 4]}
                size={1.8}
                speed={0.35}
                color="#10b981"
            />
        </Canvas>
    );
}
