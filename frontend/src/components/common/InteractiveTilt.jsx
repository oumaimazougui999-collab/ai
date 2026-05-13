import React from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';

const springConfig = { stiffness: 220, damping: 20, mass: 0.6 };

const InteractiveTilt = ({
  children,
  className = '',
  contentClassName = '',
  disabled = false,
  maxTilt = 10,
  scale = 1.02,
  perspective = 1600,
  glow = true,
}) => {
  const rotateX = useSpring(0, springConfig);
  const rotateY = useSpring(0, springConfig);
  const activeScale = useSpring(1, springConfig);
  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);

  const glowBackground = useMotionTemplate`radial-gradient(circle at ${pointerX}% ${pointerY}%, rgba(255,255,255,0.48), rgba(255,255,255,0) 42%)`;

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
    activeScale.set(1);
    pointerX.set(50);
    pointerY.set(50);
  };

  const handleMove = (event) => {
    if (disabled) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const offsetX = (event.clientX - rect.left) / rect.width;
    const offsetY = (event.clientY - rect.top) / rect.height;
    const nextRotateY = (offsetX - 0.5) * maxTilt * 2;
    const nextRotateX = (0.5 - offsetY) * maxTilt * 2;

    pointerX.set(offsetX * 100);
    pointerY.set(offsetY * 100);
    rotateX.set(nextRotateX);
    rotateY.set(nextRotateY);
    activeScale.set(scale);
  };

  return (
    <div
      className={className}
      style={{ perspective: `${perspective}px` }}
      onMouseMove={handleMove}
      onMouseEnter={() => {
        if (!disabled) {
          activeScale.set(scale);
        }
      }}
      onMouseLeave={resetTilt}
    >
      <motion.div
        className={`relative h-full transform-gpu ${contentClassName}`}
        style={{
          rotateX,
          rotateY,
          scale: activeScale,
          transformStyle: 'preserve-3d',
        }}
      >
        {glow ? (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-80"
            style={{ background: glowBackground }}
          />
        ) : null}
        {children}
      </motion.div>
    </div>
  );
};

export default InteractiveTilt;
