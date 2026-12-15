"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { AnimatePresence, motion } from "framer-motion"
import { ArrowRight, CheckCircle2, GitBranch, Loader2, Sparkles, Wand2, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AnimatedBackground } from "@/components/animated-background"
import { Mascot, type MascotMood } from "@/components/mascot"
import codivwhitelogo from "@/public/codiv-white-logo.png"

type Status = "idle" | "loading" | "success" | "error"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Idle loop: the mascot changes expression every ~3.2s */
const IDLE_MOODS: MascotMood[] = ["sleepy", "surprised", "happy", "excited", "happy", "sad", "surprised", "happy"]
const IDLE_INTERVAL = 3200

const BUBBLES: Record<MascotMood, string> = {
  sleepy: "Zzz... almost ready",
  surprised: "Oh! A visitor!",
  happy: "Hi, I'm Codi!",
  excited: "Big things ahead!",
  sad: "Don't miss the launch!",
}

const ROTATING_WORDS = ["smart", "powerful", "magical", "fast"]

const FEATURES = [
  { icon: Wand2, title: "Prompt to app", text: "Describe it once. Codiv builds and edits it for you." },
  { icon: GitBranch, title: "Import from GitHub", text: "Bring your existing repos and keep shipping." },
  { icon: Zap, title: "Live preview", text: "See every change instantly as it's made." },
]

const DEMO_PROMPT = "Build a habit tracker with a weekly chart"
const DEMO_STEPS = ["Planning components...", "Writing code...", "Preview ready"]

/** Types a prompt, then walks through build steps, then loops. */
function TerminalDemo() {
  const [typed, setTyped] = useState(0)
  const [step, setStep] = useState(-1)

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>
    if (typed < DEMO_PROMPT.length) {
      t = setTimeout(() => setTyped((n) => n + 1), 45)
    } else if (step < DEMO_STEPS.length - 1) {
      t = setTimeout(() => setStep((n) => n + 1), step === -1 ? 500 : 900)
    } else {
      t = setTimeout(() => {
        setTyped(0)
        setStep(-1)
      }, 3000)
    }
    return () => clearTimeout(t)
  }, [typed, step])

  return (
    <div
      className="mx-auto w-full max-w-md overflow-hidden rounded-xl border border-border bg-card/70 text-left font-mono text-xs shadow-xl shadow-primary/10 backdrop-blur-md sm:text-sm"
      aria-label="Animated demo of Codiv building an app from a prompt"
      role="img"
    >
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 text-muted-foreground/70">codiv</span>
      </div>
      <div className="min-h-[7.5rem] space-y-1.5 px-4 py-3">
        <p className="text-foreground">
          <span className="text-primary">&gt; </span>
          {DEMO_PROMPT.slice(0, typed)}
          {step === -1 && <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-primary" />}
        </p>
        {DEMO_STEPS.slice(0, step + 1).map((s, i) => (
          <motion.p
            key={s}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className={i === DEMO_STEPS.length - 1 ? "text-emerald-400" : "text-muted-foreground"}
          >
            {i === DEMO_STEPS.length - 1 ? "✓ " : "· "}
            {s}
          </motion.p>
        ))}
      </div>
    </div>
  )
}

export function ComingSoon() {
  const [email, setEmail] = useState("")
  const [honeypot, setHoneypot] = useState("")
  const [status, setStatus] = useState<Status>("idle")
  const [message, setMessage] = useState("")
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [idleIndex, setIdleIndex] = useState(0)
  const [wordIndex, setWordIndex] = useState(0)
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(tapTimer.current), [])

  // Idle expression loop
  useEffect(() => {
    const id = setInterval(() => setIdleIndex((i) => (i + 1) % IDLE_MOODS.length), IDLE_INTERVAL)
    return () => clearInterval(id)
  }, [])

  // Rotating headline word
  useEffect(() => {
    const id = setInterval(() => setWordIndex((i) => (i + 1) % ROTATING_WORDS.length), 2400)
    return () => clearInterval(id)
  }, [])

  // User actions override the idle loop.
  let mood: MascotMood = IDLE_MOODS[idleIndex]
  if (status === "success") mood = "excited"
  else if (status === "error") mood = "sad"
  else if (status === "loading") mood = "surprised"
  else if (hovered || tapped) mood = "surprised"
  else if (focused || email.length > 0) mood = "happy"

  let bubble = BUBBLES[mood]
  if (status === "success") bubble = "Yay! You're in!"
  else if (status === "error") bubble = "Hmm, check that email"
  else if (status === "loading") bubble = "Saving your spot..."
  else if (focused || email.length > 0) bubble = "Type your email below"
  else if (hovered || tapped) bubble = "Hey, you found me!"

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (status === "loading") return

    const value = email.trim()
    if (!EMAIL_RE.test(value)) {
      setStatus("error")
      setMessage("Please enter a valid email address.")
      return
    }

    setStatus("loading")
    setMessage("")
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value, website: honeypot }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || "Something went wrong. Please try again.")
      setStatus("success")
      setMessage("You're on the list! We'll email you the moment Codiv is ready.")
      setEmail("")
    } catch (err) {
      setStatus("error")
      setMessage(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <AnimatedBackground />
      {/* Subtle grid, faded at the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(white_1px,transparent_1px),linear-gradient(90deg,white_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]"
      />
      {/* Spotlight behind the mascot */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[28%] h-136 w-136 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]"
      />

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Image src={codivwhitelogo} width={100} height={100} alt="Codiv" priority />
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-medium text-indigo-200 backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          Launching soon
        </span>
      </header>

      {/* Content */}
      <section className="relative z-10 flex flex-1 items-center justify-center px-4 pb-10 pt-2 sm:px-6">
        <div className="mx-auto w-full max-w-3xl text-center">
          {/* Mascot + speech bubble */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="relative mx-auto flex h-10 items-end justify-center" aria-live="polite">
              <AnimatePresence mode="wait">
                <motion.div
                  key={bubble}
                  initial={{ opacity: 0, y: 6, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4, scale: 0.95 }}
                  transition={{ duration: 0.18 }}
                  className="relative rounded-full border border-primary/40 bg-card/80 px-4 py-1.5 text-xs font-medium text-indigo-100 shadow-lg shadow-primary/20 backdrop-blur-md sm:text-sm"
                >
                  {bubble}
                  <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b border-r border-primary/40 bg-card" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-3">
              <Mascot
                mood={mood}
                burst={status === "success"}
                onPointerEnter={() => setHovered(true)}
                onPointerLeave={() => setHovered(false)}
                onClick={() => {
                  setTapped(true)
                  clearTimeout(tapTimer.current)
                  tapTimer.current = setTimeout(() => setTapped(false), 1500)
                }}
              />
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-8 text-balance text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl"
          >
            Something{" "}
            <span className="relative inline-block min-w-[3.2ch] text-left align-bottom">
              <AnimatePresence mode="wait">
                <motion.span
                  key={ROTATING_WORDS[wordIndex]}
                  initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                  transition={{ duration: 0.3 }}
                  className="text-purple-shine inline-block"
                >
                  {ROTATING_WORDS[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>{" "}
            is coming
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mx-auto mt-5 max-w-xl text-pretty text-base text-muted-foreground sm:text-lg"
          >
            Codiv is an AI-powered code editor that turns a single prompt into a working app. Get early access and be
            first in line.
          </motion.p>

          {/* Early access form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-9"
          >
            {status === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                role="status"
                className="mx-auto flex max-w-md items-center justify-center gap-3 rounded-xl border border-primary/40 bg-primary/10 px-5 py-4 text-left text-sm text-indigo-100 backdrop-blur-sm"
              >
                <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
                <span>{message}</span>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mx-auto max-w-md">
                <label htmlFor="early-access-email" className="sr-only">
                  Email address
                </label>
                <div className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card/70 p-2 shadow-lg shadow-primary/10 backdrop-blur-md transition-all focus-within:border-primary focus-within:shadow-primary/30 sm:flex-row">
                  <Input
                    id="early-access-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (status === "error") setStatus("idle")
                    }}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    aria-invalid={status === "error"}
                    aria-describedby="early-access-message"
                    disabled={status === "loading"}
                    className="h-11 flex-1 border-0 bg-transparent text-base shadow-none focus-visible:ring-0"
                  />
                  {/* Honeypot: hidden from people, tempting to bots */}
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="absolute -left-2499.75 h-0 w-0 opacity-0"
                  />
                  <Button
                    type="submit"
                    size="lg"
                    disabled={status === "loading"}
                    className="group h-11 cursor-pointer border-0 bg-linear-to-r from-indigo-500 to-indigo-700 text-white shadow-lg shadow-indigo-500/20 transition-all duration-300 hover:from-indigo-600 hover:to-indigo-800 hover:shadow-indigo-500/30"
                  >
                    {status === "loading" ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Joining...
                      </>
                    ) : (
                      <>
                        Get Early Access
                        <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </Button>
                </div>
                <p
                  id="early-access-message"
                  role={status === "error" ? "alert" : undefined}
                  className={`mt-3 min-h-5 text-sm ${status === "error" ? "text-red-400" : "text-muted-foreground/70"}`}
                >
                  {status === "error" ? message : "No spam. Just one email when we launch."}
                </p>
              </form>
            )}
          </motion.div>

          {/* Live demo */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-8"
          >
            <TerminalDemo />
          </motion.div>

          {/* Feature cards */}
          <ul className="mt-8 grid gap-3 text-left sm:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, text }, i) => (
              <motion.li
                key={title}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.65 + i * 0.1 }}
                whileHover={{ y: -4 }}
                className="group rounded-xl border border-border bg-card/60 p-4 backdrop-blur-sm transition-colors hover:border-primary/50 hover:bg-card/80"
              >
                <span className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary transition-colors group-hover:bg-primary/25">
                  <Icon className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{text}</p>
              </motion.li>
            ))}
          </ul>

          {/* Stay tuned */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="mt-10 inline-flex items-center gap-2 text-sm font-medium text-indigo-200"
          >
            <Sparkles className="h-4 w-4 animate-pulse text-primary" />
            <span>
              Stay tuned<span className="text-purple-shine">, something great is on the way</span>
            </span>
            <Sparkles className="h-4 w-4 animate-pulse text-primary" />
          </motion.p>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-4 py-6 text-center text-xs text-muted-foreground/70">
        <div className="flex items-center justify-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3 text-primary" />© {new Date().getFullYear()} Codiv
          </span>
          <Link href="/terms-services" className="transition-colors hover:text-foreground">
            Terms of Service
          </Link>
        </div>
      </footer>
    </main>
  )
}
