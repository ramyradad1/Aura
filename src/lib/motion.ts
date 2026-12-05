// Slim motion entry: `m` + LazyMotion(domAnimation) instead of the full `motion` bundle.
// vite.config.ts redirects every `motion/react` import under src/ here, so the
// existing `import { motion } from 'motion/react'` lines keep working unchanged.
export { m as motion, AnimatePresence, LazyMotion, domAnimation } from 'motion/react';
