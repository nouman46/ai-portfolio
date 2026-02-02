"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Github,
  Linkedin,
  Mail,
  ArrowRight,
  MapPin,
  Code2,
  Award,
  Globe2,
  Phone,
  Terminal,
  Layers,
  Cpu,
  FileText,
} from "lucide-react";

// --- 1. INTERACTIVE AI BACKGROUND COMPONENT ---
const AIBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0, isActive: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const setSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setSize();

    const particleCount = window.innerWidth < 768 ? 50 : 100;
    const connectionDistance = 140;
    const mouseDistance = 200;

    class Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;

      constructor() {
        this.x = Math.random() * canvas!.width;
        this.y = Math.random() * canvas!.height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = Math.random() * 2 + 1.5;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (mouseRef.current.isActive) {
          const dx = mouseRef.current.x - this.x;
          const dy = mouseRef.current.y - this.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouseDistance) {
            const forceDirectionX = dx / distance;
            const forceDirectionY = dy / distance;
            const force = (mouseDistance - distance) / mouseDistance;
            const directionX = forceDirectionX * force * 2;
            const directionY = forceDirectionY * force * 2;

            this.x += directionX;
            this.y += directionY;
          }
        }

        if (this.x < 0 || this.x > canvas!.width) this.vx *= -1;
        if (this.y < 0 || this.y > canvas!.height) this.vy *= -1;
      }

      draw() {
        if (!ctx) return;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34, 211, 238, 0.9)";
        ctx.fill();
      }
    }

    const particles: Particle[] = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    let animationId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            ctx.beginPath();
            const opacity = 1 - distance / connectionDistance;
            ctx.strokeStyle = `rgba(34, 211, 238, ${opacity * 0.5})`;
            ctx.lineWidth = 1;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }

        if (mouseRef.current.isActive) {
          const dx = mouseRef.current.x - particles[i].x;
          const dy = mouseRef.current.y - particles[i].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < mouseDistance) {
            ctx.beginPath();
            const opacity = 1 - distance / mouseDistance;
            ctx.strokeStyle = `rgba(34, 211, 238, ${opacity})`;
            ctx.lineWidth = 1.5;
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(mouseRef.current.x, mouseRef.current.y);
            ctx.stroke();
          }
        }
      }

      particles.forEach((p) => {
        p.update();
        p.draw();
      });

      animationId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      setSize();
      particles.length = 0;
      for (let i = 0; i < particleCount; i++) particles.push(new Particle());
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      mouseRef.current.isActive = true;
    };

    const handleMouseLeave = () => {
      mouseRef.current.isActive = false;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  );
};

// --- Props Interfaces ---
interface StatCardProps { number: string; label: string; }
interface ProjectCardProps { title: string; desc: string; metric: string; tech: string[]; github: string; video: string; }
interface ExperienceCardProps { company: string; role: string; period: string; location: string; points: string[]; }
interface SkillGroupProps { icon: React.ReactNode; title: string; skills: string[]; }
interface CertCardProps { title: string; issuer: string; }
interface LangCardProps { language: string; level: string; }
interface ContactInfoProps { icon: React.ReactNode; label: string; value: string; }
interface SocialLinkProps { href: string; icon: React.ReactNode; }

// --- 2. MAIN PORTFOLIO COMPONENT ---
export default function Portfolio() {
  // Contact Form State
  const [formData, setFormData] = useState({ name: "", email: "", message: "" });
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error">("idle");

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus("sending");

    try {
      const response = await fetch("/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setFormStatus("success");
        setFormData({ name: "", email: "", message: "" });
      } else {
        setFormStatus("error");
      }
    } catch (error) {
      setFormStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-[#030712] text-slate-200 font-sans selection:bg-cyan-500/30 relative overflow-hidden">

      {/* BACKGROUND ANIMATION */}
      <AIBackground />

      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-[#030712]/80 backdrop-blur-md border-b border-slate-800/50 h-20">
        <div className="max-w-6xl mx-auto px-6 h-full flex justify-between items-center">
          <span className="font-mono text-lg font-bold text-cyan-400 tracking-tighter">
            {"<NAUMAN />"}
          </span>
          <div className="hidden md:flex gap-8 text-sm font-medium text-slate-400">
            {["About", "Projects", "Experience", "Skills", "Contact"].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-cyan-400 transition-colors uppercase tracking-widest text-[10px]">
                {item}
              </a>
            ))}
          </div>
        </div>
      </nav>

      <div className="relative z-10 max-w-6xl mx-auto px-6 pt-20">

        {/* 1. HERO SECTION */}
        <section id="home" className="py-16 md:py-24 flex flex-col-reverse md:flex-row items-center justify-between gap-10 min-h-[calc(100vh-5rem)]">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ staggerChildren: 0.1 }}
            className="md:w-1/2"
          >
            <motion.p variants={fadeInUp} className="text-cyan-400 font-mono font-bold mb-4 tracking-[0.3em] uppercase text-xs">
              AI/ML Engineer • Agentic Systems Specialist
            </motion.p>
            <motion.h1 variants={fadeInUp} className="text-6xl md:text-8xl font-black tracking-tighter leading-[0.9] mb-8">
              Nauman Nasir
            </motion.h1>
            <motion.p variants={fadeInUp} className="text-xl md:text-2xl text-slate-400 max-w-lg leading-relaxed mb-12">
              Building autonomous agentic architectures and production-ready RAG systems that bridge the gap between AI research and real-world scalability.
            </motion.p>
            <motion.div variants={fadeInUp} className="flex flex-wrap gap-4">
              <a href="#projects" className="px-8 py-4 rounded-xl bg-cyan-500 text-slate-950 font-bold hover:bg-cyan-400 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.3)]">
                View Projects <ArrowRight size={18} />
              </a>
              <a href="/CV_Nauman_Nasir.pdf" target="_blank" rel="noopener noreferrer" className="px-8 py-4 rounded-xl border border-slate-700 bg-slate-900/50 hover:border-cyan-500/50 transition-all font-medium flex items-center gap-2 backdrop-blur-sm">
                <FileText size={18} /> View CV
              </a>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="md:w-1/2 flex justify-center md:justify-end"
          >
            <div className="relative w-72 h-72 md:w-96 md:h-96 group">
              <div className="absolute inset-0 bg-cyan-500/20 rounded-3xl rotate-6 group-hover:rotate-3 transition-transform duration-500 border border-cyan-500/30" />
              <img
                src="/profile.jpg"
                alt="Nauman Nasir"
                className="absolute inset-0 w-full h-full object-cover rounded-3xl shadow-2xl transition-all duration-500 border-2 border-slate-800/50"
              />
            </div>
          </motion.div>
        </section>

        {/* 2. ABOUT SECTION */}
        <section id="about" className="py-20 border-t border-slate-900">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold mb-8 flex items-center gap-4">
              About Me <span className="h-px flex-1 bg-slate-800" />
            </h2>
            <div className="space-y-6 text-lg text-slate-400 leading-relaxed">
              <p>
                I'm an AI/ML Engineer with 3+ years of experience designing intelligent, agent-driven systems and deploying production-ready RAG pipelines. I'm currently pursuing a <strong className="text-slate-300">Master's in Artificial Intelligence</strong> at BTU Cottbus-Senftenberg, Germany.
              </p>
              <p>
                I focus on building scalable AI solutions that bridge cutting-edge research and practical applications. I'm particularly interested in autonomous systems capable of reasoning and making decisions reliably in real-world scenarios.
              </p>
              <p className="text-cyan-400 font-bold border-l-4 border-cyan-400 pl-4">
                Available for Werkstudent positions (20h/week).
              </p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
              <StatCard number="3+" label="Years Experience" />
              <StatCard number="35%" label="Efficiency Boost" />
              <StatCard number="92%" label="Query Accuracy" />
              <StatCard number="20+" label="ML Pipelines" />
            </div>
          </div>
        </section>

        {/* 3. FEATURED PROJECTS */}
        <section id="projects" className="py-20 border-t border-slate-900">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end mb-16 gap-4">
            <h2 className="text-4xl font-bold italic tracking-tight">{"Featured_Projects"}</h2>
            <p className="text-slate-500 font-mono text-sm uppercase tracking-widest decoration-cyan-500 underline underline-offset-8">
              Production {"&"} Research Proof
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <ProjectCard
              title="Enterprise Text-to-SQL & RAG"
              desc="Engineered a hybrid LangGraph agent routing queries between SQL and RAG. Used reflexive reasoning to auto-correct syntax, boosting success rate from 65% to 92%."
              metric="92% Success Rate"
              tech={["LangGraph", "OpenAI", "PostgreSQL", "Arize Phoenix"]}
              github="https://github.com/nouman46"
              video="/videos/text-to-sql.mp4"
            />
            <ProjectCard
              title="Agentic Multi-Agent Orchestrator"
              desc="Designed a multi-agent system using LangGraph for autonomous workflow orchestration with Human-in-the-Loop evaluators."
              metric="30% Time Optimized"
              tech={["LangGraph", "GPT-4", "FastAPI", "Ragas"]}
              github="https://github.com/nouman46"
              video="/videos/agent-orchestrator.mp4"
            />
            <ProjectCard
              title="Hybrid Product Recommender"
              desc="Engineered a Hybrid Search system combining Vector Embeddings (FAISS) and sparse retrieval (BM25) to deliver high-precision product recommendations."
              metric="Low Latency Inference"
              tech={["PyTorch", "HuggingFace", "FAISS", "Redis"]}
              github="https://github.com/nouman46"
              video="/videos/recommender.mp4"
            />
            <ProjectCard
              title="Intelligent POS Forecasting"
              desc="Integrated time-series forecasting (ARIMA) into microservices to predict inventory shortages and fraudulent patterns for real-time decision making."
              metric="35% Efficiency Gain"
              tech={["Python", "AWS Lambda", "MongoDB", "ARIMA"]}
              github="https://github.com/nouman46"
              video="/videos/pos-forecasting.mp4"
            />
          </div>
        </section>

        {/* 4. WORK EXPERIENCE */}
        <section id="experience" className="py-20 border-t border-slate-900">
          <h2 className="text-4xl font-bold mb-16">Work Experience</h2>
          <div className="max-w-4xl">
            <ExperienceCard
              company="Rasant Solution"
              role="AI Engineer | Full-Stack Developer "
              period="Sep 2023 – Sep 2025"
              location="Islamabad, Pakistan"
              points={[
                "Integrated Predictive Analytics into POS microservices, boosting transaction efficiency by 35%.",
                "Built automated Time-Series Forecasting (ARIMA) pipelines for proactive inventory replenishment.",
                "Deployed scalable, low-latency ML inference services using Docker and AWS.",
                "Optimized MongoDB pipelines to accelerate feature extraction for real-time Anomaly Detection."
              ]}
            />
            <ExperienceCard
              company="The Developers"
              role="AI/ML Developer "
              period="Jul 2022 – Sep 2023"
              location="Remote"
              points={[
                "Developed a Text-to-SQL interface for 350+ column databases using GPT-3.5 and iterative context injection.",
                "Engineered hybrid retrieval pipelines combining FAISS, BM25, and BERT Cross-Encoder re-ranking.",
                "Built context-aware chatbots using LangChain and OpenAI API with persistent Redis memory."
              ]}
            />
          </div>
        </section>

        {/* 5. TECHNICAL SKILLS */}
        <section id="skills" className="py-20 border-t border-slate-900">
          <h2 className="text-4xl font-bold mb-16">Technical Capability Map</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <SkillGroup icon={<Terminal className="text-cyan-400" size={28} />} title="Agentic AI & Orchestration" skills={["LangGraph", "LangChain", "AutoGen", "Reflexive Reasoning"]} />
            <SkillGroup icon={<Layers className="text-blue-400" size={28} />} title="RAG & Search Engineering" skills={["Hybrid Retrieval", "BM25", "FAISS", "ChromaDB", "Ragas"]} />
            <SkillGroup icon={<Cpu className="text-purple-400" size={28} />} title="Backend & MLOps" skills={["FastAPI", "Docker", "AWS", "Arize Phoenix", "GitHub Actions"]} />
          </div>
        </section>

        {/* 6. CERTS & LANGUAGES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 py-20 border-t border-slate-900">
          <div>
            <h2 className="text-3xl font-bold mb-10 italic tracking-tight">{"Certifications_"}</h2>
            <div className="space-y-4">
              <CertCard title="Advanced NLP with Python for Machine Learning" issuer="LinkedIn Learning" />
              <CertCard title="Build AI Agents & Chatbots with LangGraph" issuer="LinkedIn Learning" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold mb-10 italic tracking-tight">{"Languages_"}</h2>
            <div className="space-y-4">
              <LangCard language="English" level="C1 - Professional" />
              <LangCard language="German" level="A2 - Actively Improving" />
            </div>
          </div>
        </div>

        {/* 7. CONTACT SECTION WITH LOGIC */}
        <section id="contact" className="py-20 border-t border-slate-900">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-4xl font-bold mb-8">Get In Touch</h2>
              <div className="space-y-6">
                <ContactInfo icon={<Mail className="text-cyan-400" />} label="Email" value="contact.naumannasir@gmail.com" />
                <ContactInfo icon={<Phone className="text-cyan-400" />} label="Phone" value="+49 155 1061 2956" />
                <ContactInfo icon={<MapPin className="text-cyan-400" />} label="Location" value="Berlin, Germany (Willing to commute)" />
              </div>
              <div className="flex gap-4 mt-12">
                <SocialLink href="https://github.com/nouman46" icon={<Github size={24} />} />
                <SocialLink href="https://www.linkedin.com/in/nauman-nasir7/" icon={<Linkedin size={24} />} />
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="p-8 bg-slate-900/30 rounded-3xl border border-slate-800/50 backdrop-blur-sm space-y-4">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 focus:border-cyan-500 outline-none transition-all text-slate-200"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 focus:border-cyan-500 outline-none transition-all text-slate-200"
              />
              <textarea
                required
                placeholder="Your Message"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-4 focus:border-cyan-500 outline-none transition-all text-slate-200 resize-none"
              />
              <button
                disabled={formStatus === "sending"}
                className="w-full py-4 bg-cyan-500 text-slate-950 font-bold rounded-xl hover:bg-cyan-400 transition-all uppercase tracking-widest text-sm shadow-[0_0_20px_rgba(34,211,238,0.3)] disabled:opacity-50"
              >
                {formStatus === "sending" ? "Sending..." : "Send Message"}
              </button>

              {formStatus === "success" && <p className="text-cyan-400 text-xs font-mono text-center">Message sent successfully!</p>}
              {formStatus === "error" && <p className="text-red-400 text-xs font-mono text-center">Failed to send message. Please try again.</p>}
            </form>
          </div>
        </section>

        <footer className="py-12 border-t border-slate-900 text-center">
          <p className="text-slate-600 text-[10px] font-mono tracking-[0.4em] uppercase">
            {"© 2026 Nauman Nasir • Built with Next.js, Framer Motion & Tailwind"}
          </p>
        </footer>
      </div>
    </main>
  );
}

// --- HELPER COMPONENTS ---

const StatCard = ({ number, label }: StatCardProps) => (
  <div className="p-6 rounded-2xl bg-slate-900/40 backdrop-blur-sm border border-slate-800/50 text-center hover:border-cyan-500/30 transition-all group">
    <div className="text-3xl font-black text-cyan-400 mb-1 group-hover:scale-110 transition-transform">{number}</div>
    <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">{label}</div>
  </div>
);

const ProjectCard = ({ title, desc, metric, tech, github, video }: ProjectCardProps) => (
  <div className="group rounded-3xl overflow-hidden bg-slate-900/40 backdrop-blur-sm border border-slate-800/50 hover:border-cyan-500/50 transition-all duration-500 hover:shadow-[0_0_40px_rgba(34,211,238,0.2)]">
    <div className="h-52 overflow-hidden relative bg-black">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-all duration-700"
      >
        <source src={video} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/30 to-transparent pointer-events-none" />
      <div className="absolute bottom-4 left-6 px-3 py-1 bg-cyan-500 text-slate-950 text-[10px] font-black uppercase rounded-full tracking-widest shadow-[0_0_15px_rgba(34,211,238,0.5)] z-10">{metric}</div>
    </div>
    <div className="p-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
        <a href={github} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-cyan-400 transition-colors"><Github size={20} /></a>
      </div>
      <p className="text-slate-400 mb-6 text-sm leading-relaxed">{desc}</p>
      <div className="flex flex-wrap gap-2">
        {tech.map((t) => (
          <span key={t} className="px-3 py-1 text-[9px] font-bold text-cyan-500/80 bg-cyan-500/5 border border-cyan-500/10 rounded-full uppercase tracking-widest">{t}</span>
        ))}
      </div>
    </div>
  </div>
);

const ExperienceCard = ({ company, role, period, location, points }: ExperienceCardProps) => (
  <div className="relative pl-8 border-l border-slate-800 hover:border-cyan-500/50 transition-colors duration-500 pb-12 last:pb-0">
    <div className="absolute -left-[5px] top-0 w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
    <div className="flex flex-col md:flex-row md:justify-between mb-6">
      <div>
        <h3 className="text-2xl font-bold text-white">{company}</h3>
        <p className="text-cyan-400 font-bold uppercase tracking-widest text-xs mt-1">{role}</p>
      </div>
      <div className="text-left md:text-right mt-2 md:mt-0">
        <p className="text-slate-300 font-mono text-xs">{period}</p>
        <p className="text-slate-500 flex items-center md:justify-end gap-1 text-[10px] mt-1 font-bold uppercase tracking-widest">
          <MapPin size={10} /> {location}
        </p>
      </div>
    </div>
    <ul className="space-y-3">
      {points.map((p, i) => (
        <li key={i} className="text-slate-400 flex gap-3 text-sm leading-relaxed">
          <span className="text-cyan-500/50 mt-1">•</span>
          <span>{p}</span>
        </li>
      ))}
    </ul>
  </div>
);

const SkillGroup = ({ icon, title, skills }: SkillGroupProps) => (
  <div className="p-8 rounded-3xl bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 hover:bg-slate-900/40 hover:border-slate-700/50 transition-all">
    <div className="mb-6 p-3 bg-slate-950 rounded-xl border border-slate-800 w-fit">{icon}</div>
    <h3 className="text-lg font-bold mb-6">{title}</h3>
    <div className="flex flex-wrap gap-2">
      {skills.map((s) => (
        <span key={s} className="px-3 py-1 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-400 hover:text-slate-300 hover:border-slate-700 transition-colors">{s}</span>
      ))}
    </div>
  </div>
);

const CertCard = ({ title, issuer }: CertCardProps) => (
  <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 hover:border-slate-700/50 transition-all">
    <div className="p-3 bg-cyan-500/5 rounded-xl text-cyan-400 flex-shrink-0"><Award size={24} /></div>
    <div>
      <h4 className="font-bold text-sm text-slate-200">{title}</h4>
      <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mt-1">{issuer}</p>
    </div>
  </div>
);

const LangCard = ({ language, level }: LangCardProps) => (
  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/30 backdrop-blur-sm border border-slate-800/50 hover:border-slate-700/50 transition-all">
    <div className="flex items-center gap-4">
      <div className="p-3 bg-blue-500/5 rounded-xl text-blue-400 flex-shrink-0"><Globe2 size={24} /></div>
      <span className="font-bold text-slate-200">{language}</span>
    </div>
    <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest">{level}</span>
  </div>
);

const ContactInfo = ({ icon, label, value }: ContactInfoProps) => (
  <div className="flex gap-4">
    <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800 flex-shrink-0">{icon}</div>
    <div>
      <p className="text-[10px] text-slate-600 uppercase tracking-[0.2em] font-black mb-1">{label}</p>
      <p className="text-white font-medium">{value}</p>
    </div>
  </div>
);

const SocialLink = ({ href, icon }: SocialLinkProps) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500 hover:bg-slate-900/70 transition-all text-slate-400 hover:text-cyan-400">{icon}</a>
);