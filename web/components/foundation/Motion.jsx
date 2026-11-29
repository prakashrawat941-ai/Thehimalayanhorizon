'use client';

import { MotionConfig, motion, useReducedMotion } from 'motion/react';

export function ReducedMotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function ExpandableCard({ title, children }) {
  const reduce = useReducedMotion();
  return <motion.details layout={!reduce} className="thh-lab-card">
    <summary>{title}</summary>
    <p>{children}</p>
  </motion.details>;
}
