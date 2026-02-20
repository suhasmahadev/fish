import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

const ParticleSwarm = () => {
    const ref = useRef();

    // Generate 2000 random localized points in a sphere around origin
    const particlesCount = 2000;
    const positions = useMemo(() => {
        const temp = new Float32Array(particlesCount * 3);
        for (let i = 0; i < particlesCount; i++) {
            const x = (Math.random() - 0.5) * 10;
            const y = (Math.random() - 0.5) * 10;
            const z = (Math.random() - 0.5) * 10;
            temp[i * 3] = x;
            temp[i * 3 + 1] = y;
            temp[i * 3 + 2] = z;
        }
        return temp;
    }, [particlesCount]);

    // Animate the rotation and subtle floating
    useFrame((state, delta) => {
        if (ref.current) {
            ref.current.rotation.x -= delta / 10;
            ref.current.rotation.y -= delta / 15;

            const time = state.clock.getElapsedTime();
            ref.current.position.y = Math.sin(time * 0.5) * 0.1;
        }
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color="#00F5D4"
                    size={0.05}
                    sizeAttenuation={true}
                    depthWrite={false}
                    opacity={0.6}
                    blending={THREE.AdditiveBlending}
                />
            </Points>
        </group>
    );
};

export default function MarineBackground() {
    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: -1,
            pointerEvents: 'none',
            background: 'linear-gradient(180deg, #0B1E2D 0%, #123C69 100%)',
            overflow: 'hidden'
        }}>
            <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
                <ambientLight intensity={0.5} />
                <directionalLight position={[10, 10, 5]} intensity={1} color="#00C2D1" />
                <fog attach="fog" args={['#0B1E2D', 3, 15]} />
                <ParticleSwarm />
            </Canvas>

            {/* Soft top-down light rays effect using CSS */}
            <div style={{
                position: 'absolute',
                top: '-10%',
                left: '20%',
                width: '60%',
                height: '100%',
                background: 'linear-gradient(180deg, rgba(0,194,209,0.15) 0%, transparent 80%)',
                transform: 'rotate(-15deg)',
                filter: 'blur(3xl)',
                pointerEvents: 'none'
            }} />
        </div>
    );
}
