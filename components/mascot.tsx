"use client"

import Image from "next/image"
import { useRef } from "react"
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion"

export type MascotMood = "sleepy" | "surprised" | "happy" | "excited" | "sad"

const MOODS: Record<MascotMood, string> = {
  sleepy: "/mascot/codiv-mascot-sleepy.png",
  surprised: "/mascot/codiv-mascot-surprised.png",
  happy: "/mascot/codiv-mascot-happy.png",
  excited: "/mascot/codiv-mascot-excited.png",
  sad: "/mascot/codiv-mascot-sad.png",
}

const CONFETTI = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  angle: (i / 14) * Math.PI * 2,
  distance: 130 + (i % 3) * 30,
  color: ["#a78bfa", "#818cf8", "#c4b5fd", "#f0abfc", "#fde68a"][i % 5],
}))

interface MascotProps {
  mood: MascotMood
  /** Confetti burst (only for real successes, not the idle loop) */
  burst?: boolean
  onPointerEnter?: () => void
  onPointerLeave?: () => void
  onClick?: () => void
}

export function Mascot({ mood, burst, onPointerEnter, onPointerLeave, onClick }: MascotProps) {
  const reduce = useReducedMotion()
  const lively = mood === "excited" || mood === "happy"
  const ref = useRef<HTMLDivElement>(null)

  // 3D tilt that follows the cursor
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotY = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 14 })
  const rotX = useSpring(useTransform(my, [-1, 1], [12, -12]), { stiffness: 120, damping: 14 })

  function track(e: React.PointerEvent) {
    const r = ref.current?.getBoundingClientRect()
    if (!r || reduce) return
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2)
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2)
  }

  return (
    <div
      ref={ref}
      className="relative mx-auto h-48 w-48 sm:h-56 sm:w-56 select-none [perspective:800px]"
      onPointerMove={track}
      onPointerEnter={onPointerEnter}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
        onPointerLeave?.()
      }}
      onClick={onClick}
    >
      {/* Glow */}
      <motion.div
        aria-hidden
        className="absolute inset-0 rounded-full bg-primary/40 blur-3xl"
        animate={reduce ? undefined : { scale: [1, 1.2, 1], opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Orbiting ring */}
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute -inset-5 rounded-full border border-dashed border-primary/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_14px_3px] shadow-primary/70" />
          <span className="absolute -bottom-1 left-1/4 h-2 w-2 rounded-full bg-indigo-300/80" />
        </motion.div>
      )}

      {/* Floating / bouncing body */}
      <motion.div
        className="relative h-full w-full cursor-pointer"
        style={{ rotateX: rotX, rotateY: rotY }}
      >
      <motion.div
        className="relative h-full w-full"
        animate={
          reduce
            ? undefined
            : mood === "sleepy"
              ? { y: [0, -6, 0], scale: [1, 1.03, 1] } // slow "breathing"
              : lively
                ? { y: [0, -18, 0], rotate: [0, -4, 4, 0] }
                : mood === "sad"
                  ? { y: [0, 3, 0], rotate: [0, -2, 0] }
                  : { y: [0, -8, 0] }
        }
        transition={{
          duration: mood === "sleepy" ? 3 : lively ? 0.8 : 1.6,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        whileTap={reduce ? undefined : { scale: 0.92 }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={mood}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.22 }}
          >
            <Image
              src={MOODS[mood]}
              alt={`Codiv mascot, feeling ${mood}`}
              fill
              sizes="(min-width: 640px) 224px, 192px"
              priority
              draggable={false}
              className="object-contain drop-shadow-[0_20px_30px_rgba(124,58,237,0.45)]"
            />
          </motion.div>
        </AnimatePresence>
      </motion.div>
      </motion.div>

      {/* Zzz while sleeping */}
      {mood === "sleepy" && !reduce && (
        <div aria-hidden className="pointer-events-none absolute -top-2 right-0 font-bold text-primary">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute"
              style={{ fontSize: 14 + i * 6 }}
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{ opacity: [0, 1, 0], x: [0, 10 + i * 8], y: [0, -20 - i * 12] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.9, ease: "easeOut" }}
            >
              z
            </motion.span>
          ))}
        </div>
      )}

      {/* Confetti burst on success */}
      {burst && !reduce && (
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">
          {CONFETTI.map((c) => (
            <motion.span
              key={c.id}
              className="absolute h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: c.color }}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos(c.angle) * c.distance,
                y: Math.sin(c.angle) * c.distance,
                opacity: 0,
                scale: 0.4,
                rotate: 360,
              }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
