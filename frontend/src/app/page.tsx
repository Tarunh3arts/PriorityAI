"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { Typewriter } from "@/components/ui/typewriter";
import { AnimatedBackgroundCanvas } from "@/components/ui/animated-bg";
import { VideoLogo } from "@/components/ui/video-logo";
import {
  ArrowRight,
  Sparkles,
  Brain,
  Shield,
  BarChart3,
  Link2,
  Clock,
  Zap,
  Github,
  Mail,
  MessageSquare,
  Calendar,
  CheckCircle2,
  Star,
  ChevronDown,
  ArrowUpRight,
  Layers,
  Network,
  Eye,
  Target,
  Check,
  X,
} from "lucide-react";

/* ═══════════════════════════════════════════════════════════
   Data
   ═══════════════════════════════════════════════════════════ */

const features = [
  {
    icon: Link2,
    title: "Unified Aggregation",
    description:
      "Pull tasks from Jira, Slack, Teams, Gmail, Calendar, and GitHub into one clean view.",
    gradient: "from-blue-500/20 to-cyan-500/20",
    iconColor: "text-blue-400",
  },
  {
    icon: Brain,
    title: "AI-Powered Prioritization",
    description:
      "Smart scoring based on urgency, deadlines, dependencies, and source importance.",
    gradient: "from-purple-500/20 to-pink-500/20",
    iconColor: "text-purple-400",
  },
  {
    icon: Sparkles,
    title: "Hidden Task Discovery",
    description:
      "Detect actionable items buried in Slack messages, emails, and meeting notes.",
    gradient: "from-amber-500/20 to-orange-500/20",
    iconColor: "text-amber-400",
  },
  {
    icon: BarChart3,
    title: "Workload Analytics",
    description:
      "Real-time productivity trends, workload distribution, and completion tracking.",
    gradient: "from-emerald-500/20 to-teal-500/20",
    iconColor: "text-emerald-400",
  },
  {
    icon: Shield,
    title: "Risk Prediction",
    description:
      "Early warnings for overdue tasks, overload risks, and project delays.",
    gradient: "from-red-500/20 to-rose-500/20",
    iconColor: "text-red-400",
  },
  {
    icon: Clock,
    title: "Daily Intelligence Brief",
    description:
      "Start every day with an AI-generated summary of priorities and alerts.",
    gradient: "from-cyan-500/20 to-blue-500/20",
    iconColor: "text-cyan-400",
  },
];

const integrations = [
  { name: "GitHub", icon: Github },
  { name: "Gmail", icon: Mail },
  { name: "Slack", icon: MessageSquare },
  { name: "Jira", icon: CheckCircle2 },
  { name: "Calendar", icon: Calendar },
  { name: "Teams", icon: MessageSquare },
  { name: "Outlook", icon: Mail },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Engineering Manager",
    company: "TechCorp",
    quote:
      "PriorityAI reduced our team's context-switching by 40%. The AI brief alone saves me 30 minutes every morning.",
    avatar: "SC",
  },
  {
    name: "Alex Rivera",
    role: "Senior Engineer",
    company: "ScaleUp",
    quote:
      "Finally, a tool that actually understands my workload across all platforms. The prioritization is eerily accurate.",
    avatar: "AR",
  },
  {
    name: "Jordan Park",
    role: "Product Lead",
    company: "InnovateCo",
    quote:
      "The dependency graph and risk predictions helped us catch 3 critical bottlenecks before they became fires.",
    avatar: "JP",
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    description: "For individuals getting started",
    features: [
      "Up to 3 integrations",
      "AI prioritization",
      "Daily brief",
      "Basic analytics",
      "Community support",
    ],
    excluded: ["Team analytics", "Custom workflows", "API access"],
    cta: "Get Started",
    highlighted: false,
  },
  {
    name: "Pro",
    price: "$12",
    period: "/month",
    description: "For professionals who need more",
    features: [
      "Unlimited integrations",
      "AI prioritization",
      "Daily brief",
      "Advanced analytics",
      "Priority support",
      "Team analytics",
      "Custom workflows",
    ],
    excluded: ["API access"],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For teams and organizations",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "SSO / SAML",
      "Dedicated support",
      "SLA guarantee",
      "API access",
      "Audit logs",
      "Admin dashboard",
    ],
    excluded: [],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const faqItems = [
  {
    q: "What integrations does PriorityAI support?",
    a: "PriorityAI integrates with GitHub, Gmail, Outlook, Microsoft Teams, Google Calendar, Microsoft Calendar, Jira, Slack, and Documents. We're continually adding more integrations based on user feedback.",
  },
  {
    q: "How does the AI prioritization work?",
    a: "Our AI engine analyzes urgency, importance, deadlines, dependencies, and source context to generate a priority score for every task. It learns from your behavior over time to improve accuracy.",
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. We use enterprise-grade encryption at rest and in transit, with SOC 2 compliance. Your data is never shared with third parties or used to train AI models.",
  },
  {
    q: "Can I use PriorityAI with my team?",
    a: "Yes! Our Pro and Enterprise plans include team features like workload analytics, risk alerts per team member, and shared dashboards for collaborative prioritization.",
  },
  {
    q: "How does the daily brief work?",
    a: "Every morning, PriorityAI generates a personalized intelligence brief summarizing your top priorities, overdue items, upcoming deadlines, risk alerts, and yesterday's completions.",
  },
];

/* ═══════════════════════════════════════════════════════════
   Animation Variants
   ═══════════════════════════════════════════════════════════ */

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      delay: i * 0.1,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  }),
};

const staggerContainer = {
  hidden: { opacity: 1 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

/* ═══════════════════════════════════════════════════════════
   Section Header Component
   ═══════════════════════════════════════════════════════════ */

function SectionHeader({
  eyebrow,
  title,
  titleAccent,
  description,
}: {
  eyebrow?: string;
  title: string;
  titleAccent?: string;
  description?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="text-center mb-16 lg:mb-20"
    >
      {eyebrow && (
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] mb-6">
          <div className="w-1.5 h-1.5 rounded-full bg-accent-blue" />
          <span className="text-xs font-medium tracking-wide uppercase text-text-tertiary">
            {eyebrow}
          </span>
        </div>
      )}
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight leading-tight">
        {title}{" "}
        {titleAccent && (
          <span className="gradient-text">{titleAccent}</span>
        )}
      </h2>
      {description && (
        <p className="mt-5 text-base md:text-lg text-text-secondary max-w-2xl mx-auto leading-relaxed">
          {description}
        </p>
      )}
    </motion.div>
  );
}

/* ═══════════════════════════════════════════════════════════
   FAQ Accordion Item
   ═══════════════════════════════════════════════════════════ */

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border-subtle">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-6 text-left group"
      >
        <span className="text-md font-medium text-text-primary group-hover:text-accent-blue transition-colors duration-300 pr-8">
          {q}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-text-muted flex-shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="overflow-hidden"
      >
        <p className="pb-6 text-sm text-text-secondary leading-relaxed max-w-3xl">
          {a}
        </p>
      </motion.div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Landing Page
   ═══════════════════════════════════════════════════════════ */

export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.6], [0, -60]);
  const heroScale = useTransform(scrollYProgress, [0, 0.6], [1, 0.97]);

  return (
    <div className="min-h-screen bg-surface-primary grain-overlay">
      {/* ═══ Navbar ═══ */}
      <motion.nav
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="fixed top-0 w-full z-50 px-2 sm:px-4"
      >
        <div className="mt-4 rounded-2xl glass-strong w-full">
          <div className="w-full px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link
              href="/"
              className="flex items-center gap-3 no-underline flex-shrink-0"
            >
              <VideoLogo className="!w-10 !h-10" />
              <span className="font-semibold text-lg text-text-primary tracking-tight">
                PriorityAI
              </span>
            </Link>

            <div className="hidden md:flex flex-1 items-center justify-center gap-10">
              <a
                href="#features"
                className="text-base font-medium text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
              >
                Features
              </a>
              <a
                href="#integrations"
                className="text-base font-medium text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
              >
                Integrations
              </a>
              <a
                href="#faq"
                className="text-base font-medium text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
              >
                FAQ
              </a>
            </div>

            <div className="w-32 flex-shrink-0 hidden md:block">
              {/* Spacer to perfectly center the links */}
            </div>
          </div>
        </div>
      </motion.nav>

      {/* ═══ Hero ═══ */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Background effects */}
        <AnimatedBackgroundCanvas />
        <div className="absolute inset-0 grid-pattern" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-accent-blue/[0.08] blur-[140px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/3 w-[500px] h-[400px] bg-accent-blue/[0.05] blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[300px] bg-blue-500/[0.04] blur-[100px] rounded-full pointer-events-none" />

        <motion.div
          style={{ opacity: heroOpacity, y: heroY, scale: heroScale }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-24"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] mb-10"
          >
            <Zap className="w-3.5 h-3.5 text-accent-blue" />
            <span className="text-xs font-medium text-text-secondary tracking-wide">
              AI-Powered Work Intelligence
            </span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.15,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none text-text-primary mb-4"
          >
            One workspace.
            <br />
            <span className="gradient-text-animated">AI prioritized.</span>
          </motion.h1>

          {/* Typewriter Subheading */}
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.25,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-2xl sm:text-3xl md:text-4xl font-medium text-text-secondary mb-8 flex items-center justify-center min-h-[3rem] sm:min-h-[4rem]"
          >
            Never miss&nbsp;
            <span className="inline-block min-w-[140px] sm:min-w-[180px] md:min-w-[220px] text-left">
              <Typewriter 
                words={["Tasks.", "Requests.", "Approvals.", "Follow-ups.", "Deadlines.", "Conversations."]} 
                className="gradient-text font-bold" 
              />
            </span>
          </motion.h2>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto mb-12 leading-relaxed"
          >
            Stop drowning in scattered tasks across Jira, Slack, email, and
            calendars. PriorityAI unifies everything into one intelligent
            command center.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.45,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="flex flex-col sm:flex-row items-center gap-4 justify-center"
          >
            <Link
              href="/login"
              className="group inline-flex items-center gap-2.5 px-8 py-3.5 rounded-xl bg-white text-black font-bold text-base transition-all duration-300 hover:bg-gray-100 hover:shadow-[0_0_30px_rgba(255,255,255,0.15)] active:scale-[0.97] no-underline"
            >
              Sign In
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.5 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="w-5 h-8 rounded-full border border-border-default flex items-start justify-center pt-1.5"
          >
            <div className="w-1 h-2 rounded-full bg-text-muted" />
          </motion.div>
        </motion.div>
      </section>


      {/* ═══ Features ═══ */}
      <section id="features" className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeader
            eyebrow="Features"
            title="Everything you need to"
            titleAccent="own your day"
            description="Built for engineers and managers who refuse to let scattered tools slow them down."
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                custom={i}
                className="group relative p-7 rounded-2xl bg-surface-secondary border border-border-subtle hover:border-border-hover transition-all duration-500 card-hover overflow-hidden"
              >
                {/* Subtle gradient background on hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl`}
                />
                <div className="relative z-10">
                  <div
                    className={`w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-5`}
                  >
                    <feature.icon
                      className={`w-5 h-5 ${feature.iconColor}`}
                    />
                  </div>
                  <h3 className="text-md font-semibold text-text-primary mb-2.5">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-text-secondary leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ Product Preview / Dashboard Mockup ═══ */}
      <section className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeader
            eyebrow="Dashboard"
            title="Your command center,"
            titleAccent="reimagined"
            description="A real-time overview of everything that matters. AI-scored priorities, risk alerts, and actionable insights at a glance."
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative rounded-2xl border border-border-subtle overflow-hidden glow-blue"
          >
            {/* Mockup Dashboard UI */}
            <div className="bg-surface-secondary p-1">
              {/* Window chrome */}
              <div className="flex items-center gap-2 px-4 py-3 border-b border-border-subtle">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-amber-500/60" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="px-4 py-1 rounded-md bg-surface-primary/50 text-xs text-text-muted">
                    app.priorityai.com/dashboard
                  </div>
                </div>
              </div>

              {/* Dashboard content mock */}
              <div className="bg-surface-primary p-6 min-h-[400px]">
                <div className="grid grid-cols-12 gap-4">
                  {/* Sidebar mock */}
                  <div className="col-span-2 hidden lg:block space-y-3">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-6 h-6 rounded-md bg-gradient-to-br from-accent-blue to-accent-purple" />
                      <div className="h-3 w-16 rounded bg-surface-elevated" />
                    </div>
                    {[...Array(6)].map((_, i) => (
                      <div
                        key={i}
                        className={`h-8 rounded-lg ${i === 0 ? "bg-accent-blue/10 border border-accent-blue/20" : "bg-surface-elevated/50"} flex items-center px-3 gap-2`}
                      >
                        <div
                          className={`w-3.5 h-3.5 rounded ${i === 0 ? "bg-accent-blue/40" : "bg-surface-hover"}`}
                        />
                        <div
                          className={`h-2 rounded ${i === 0 ? "w-14 bg-accent-blue/30" : "w-12 bg-surface-hover"}`}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Main content */}
                  <div className="col-span-12 lg:col-span-10 space-y-4">
                    {/* Stats row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {[
                        {
                          label: "Total Tasks",
                          value: "47",
                          color: "text-accent-blue",
                        },
                        {
                          label: "In Progress",
                          value: "12",
                          color: "text-accent-purple",
                        },
                        {
                          label: "Completion",
                          value: "73%",
                          color: "text-accent-emerald",
                        },
                        {
                          label: "Risk Score",
                          value: "Low",
                          color: "text-accent-emerald",
                        },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="p-4 rounded-xl bg-surface-secondary border border-border-subtle"
                        >
                          <p className="text-[11px] text-text-muted mb-1">
                            {stat.label}
                          </p>
                          <p
                            className={`text-xl font-bold ${stat.color}`}
                          >
                            {stat.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Task list mock */}
                    <div className="rounded-xl bg-surface-secondary border border-border-subtle p-4">
                      <div className="flex items-center justify-between mb-4">
                        <p className="text-sm font-semibold text-text-primary">
                          Today&apos;s Focus
                        </p>
                        <div className="h-6 w-16 rounded-md bg-accent-blue/10 border border-accent-blue/20" />
                      </div>
                      <div className="space-y-2">
                        {[
                          {
                            title: "Review PR #234 — Auth refactor",
                            priority: "bg-red-500",
                            source: "GitHub",
                          },
                          {
                            title: "Sprint planning meeting",
                            priority: "bg-amber-500",
                            source: "Calendar",
                          },
                          {
                            title: "Update API documentation",
                            priority: "bg-blue-500",
                            source: "Jira",
                          },
                          {
                            title: "Reply to client feedback",
                            priority: "bg-blue-500",
                            source: "Gmail",
                          },
                        ].map((task) => (
                          <div
                            key={task.title}
                            className="flex items-center gap-3 p-3 rounded-lg bg-surface-primary/50 border border-border-subtle/50"
                          >
                            <div
                              className={`w-2 h-2 rounded-full ${task.priority}`}
                            />
                            <span className="text-sm text-text-primary flex-1">
                              {task.title}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-hover text-text-muted">
                              {task.source}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ How It Works ═══ */}
      <section className="py-24 lg:py-32 bg-surface-secondary border-y border-border-subtle">
        <div className="max-w-5xl mx-auto px-6">
          <SectionHeader
            eyebrow="How it works"
            title="Three steps to"
            titleAccent="reclaim your focus"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
            {[
              {
                step: "01",
                icon: Layers,
                title: "Connect",
                description:
                  "Link your existing tools — GitHub, Jira, Slack, Gmail, Calendar — in one click via OAuth.",
              },
              {
                step: "02",
                icon: Eye,
                title: "AI Analyzes",
                description:
                  "Our AI engine scores and prioritizes every task based on urgency, impact, and dependencies.",
              },
              {
                step: "03",
                icon: Target,
                title: "Take Action",
                description:
                  "See your intelligent daily brief, focus on what matters, and crush your workload.",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{
                  duration: 0.6,
                  delay: i * 0.15,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-center md:text-left"
              >
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.06] mb-6">
                  <item.icon className="w-6 h-6 text-accent-blue" />
                </div>
                <div className="text-xs font-mono font-bold text-accent-blue/60 tracking-widest mb-3">
                  STEP {item.step}
                </div>
                <h3 className="text-xl font-semibold text-text-primary mb-3">
                  {item.title}
                </h3>
                <p className="text-sm text-text-secondary leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ Integrations ═══ */}
      <section id="integrations" className="py-24 lg:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <SectionHeader
            eyebrow="Integrations"
            title="Works with tools"
            titleAccent="you already love"
            description="One-click OAuth connections. Real-time bidirectional sync. No migration required."
          />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            {[
              {
                name: "GitHub",
                icon: "https://cdn.simpleicons.org/github/ffffff",
                desc: "Pull requests, issues, reviews",
                active: true,
              },
              {
                name: "Linear",
                icon: "https://cdn.simpleicons.org/linear/ffffff",
                desc: "Issues, projects, cycles",
                active: true,
              },
              {
                name: "Slack",
                icon: "https://cdn.simpleicons.org/slack/ffffff",
                desc: "Messages, mentions, channels",
                active: true,
              },
              {
                name: "Jira",
                icon: "https://cdn.simpleicons.org/jira/ffffff",
                desc: "Tickets, sprints, boards",
                active: true,
              },
              {
                name: "Google Calendar",
                icon: "https://cdn.simpleicons.org/googlecalendar/ffffff",
                desc: "Events, meetings, reminders",
                active: true,
              },
              {
                name: "Gmail",
                icon: "https://cdn.simpleicons.org/gmail/ffffff",
                desc: "Emails, threads, labels",
                active: true,
              },
              {
                name: "Outlook",
                icon: "https://cdn.simpleicons.org/microsoftoutlook/ffffff",
                desc: "Email, calendar, contacts",
                active: true,
              },
              {
                name: "Microsoft Teams",
                icon: "https://cdn.simpleicons.org/microsoftteams/ffffff",
                desc: "Chats, calls, meetings",
                active: true,
              },
              {
                name: "Confluence",
                icon: "https://cdn.simpleicons.org/confluence/ffffff",
                desc: "Docs, spaces, pages",
                active: false,
              },
            ].map((item, i) => (
              <motion.div
                key={item.name}
                variants={fadeUp}
                custom={i}
                className={`relative p-5 rounded-xl border transition-all duration-300 card-hover group ${
                  item.active
                    ? "bg-surface-secondary border-border-subtle hover:border-border-hover"
                    : "bg-surface-secondary/50 border-border-subtle/50 opacity-60"
                }`}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center">
                    <img src={item.icon} alt={item.name} className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                  </div>
                  {!item.active && (
                    <span className="text-[9px] font-semibold uppercase tracking-wider text-text-muted bg-surface-hover px-1.5 py-0.5 rounded">
                      Soon
                    </span>
                  )}
                </div>
                <h4 className="text-sm font-semibold text-text-primary mb-1">
                  {item.name}
                </h4>
                <p className="text-xs text-text-muted">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>


      {/* ═══ FAQ ═══ */}
      <section
        id="faq"
        className="py-24 lg:py-32 bg-surface-secondary border-y border-border-subtle"
      >
        <div className="max-w-3xl mx-auto px-6">
          <SectionHeader
            eyebrow="FAQ"
            title="Frequently asked"
            titleAccent="questions"
          />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            {faqItems.map((item) => (
              <FaqItem key={item.q} q={item.q} a={item.a} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ═══ Final CTA ═══ */}
      <section className="py-32 lg:py-40 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-accent-blue/[0.06] blur-[140px] rounded-full pointer-events-none" />

        <div className="max-w-3xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-text-primary tracking-tight mb-6">
              Ready to take{" "}
              <span className="gradient-text">control?</span>
            </h2>
            <p className="text-base md:text-lg text-text-secondary mb-10 max-w-lg mx-auto leading-relaxed">
              Join thousands of engineers and managers using PriorityAI to
              work smarter. Set up in under 2 minutes.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center group/cta">
              <Link
                href="/register"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-medium text-md transition-all duration-300 active:scale-[0.97] no-underline bg-text-primary text-text-inverse border border-transparent group-hover/cta:bg-transparent group-hover/cta:text-text-primary group-hover/cta:border-border-default hover:!bg-text-primary hover:!text-text-inverse hover:!border-transparent"
              >
                Start now — it&apos;s free
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl font-medium text-md transition-all duration-300 active:scale-[0.97] no-underline bg-transparent text-text-secondary border border-transparent hover:!bg-text-primary hover:!text-text-inverse hover:!border-transparent"
              >
                Already have an account?
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ Footer ═══ */}
      <footer className="py-12 border-t border-border-subtle">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="md:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="font-semibold text-md text-text-primary tracking-tight">
                  PriorityAI
                </span>
              </div>
              <p className="text-xs text-text-muted leading-relaxed max-w-[200px]">
                AI-powered unified work queue for enterprise teams.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">
                Product
              </h4>
              <div className="space-y-3">
                {["Features", "Integrations", "Pricing", "Changelog"].map(
                  (link) => (
                    <a
                      key={link}
                      href="#"
                      className="block text-sm text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
                    >
                      {link}
                    </a>
                  )
                )}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">
                Company
              </h4>
              <div className="space-y-3">
                {["About", "Blog", "Careers", "Contact"].map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="block text-sm text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">
                Legal
              </h4>
              <div className="space-y-3">
                {["Privacy", "Terms", "Security", "Status"].map((link) => (
                  <a
                    key={link}
                    href="#"
                    className="block text-sm text-text-tertiary hover:text-text-primary transition-colors duration-300 no-underline"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border-subtle gap-4">
            <p className="text-xs text-text-muted">
              © {new Date().getFullYear()} PriorityAI. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="text-xs text-text-muted hover:text-text-secondary transition-colors duration-300 no-underline"
              >
                Twitter
              </a>
              <a
                href="#"
                className="text-xs text-text-muted hover:text-text-secondary transition-colors duration-300 no-underline"
              >
                GitHub
              </a>
              <a
                href="#"
                className="text-xs text-text-muted hover:text-text-secondary transition-colors duration-300 no-underline"
              >
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
