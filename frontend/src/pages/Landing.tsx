import React, { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Shield, BarChart2, Brain, ArrowRight, CheckCircle, ChevronRight } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

// Particle canvas for hero background
function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: { x: number; y: number; r: number; dx: number; dy: number; alpha: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2 + 0.5,
        dx: (Math.random() - 0.5) * 0.4,
        dy: (Math.random() - 0.5) * 0.4,
        alpha: Math.random() * 0.5 + 0.1,
      });
    }

    let raf: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.dx;
        p.y += p.dy;
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(59,130,246,${p.alpha})`;
        ctx.fill();
      });

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(59,130,246,${0.08 * (1 - dist / 120)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}

const features = [
  { icon: Brain, title: 'AI-Powered Predictions', desc: 'Random Forest ML model trained on 12,000+ synthetic data points for accurate failure detection.', color: '#3B82F6' },
  { icon: BarChart2, title: 'Real-Time Analytics', desc: 'Live sensor monitoring with animated charts tracking temperature, voltage, CPU, and more.', color: '#8B5CF6' },
  { icon: Shield, title: 'Explainable AI', desc: 'Understand exactly why a failure is predicted with feature importance scores and SHAP-like insights.', color: '#22C55E' },
  { icon: Zap, title: 'Smart Recommendations', desc: 'Automatically generated maintenance actions based on the predicted failure type and severity.', color: '#FACC15' },
];

const stats = [
  { value: '95.4%', label: 'Prediction Accuracy' },
  { value: '11', label: 'Failure Types Detected' },
  { value: '<1s', label: 'Inference Time' },
  { value: '12K+', label: 'Training Samples' },
];

const testimonials = [
  { name: 'Sarah Chen', role: 'CTO, TechCorp', text: 'PredictX AI reduced our unplanned downtime by 73%. The predictions are incredibly accurate.', avatar: 'SC' },
  { name: 'Marcus Johnson', role: 'IT Manager, DataHub', text: 'The real-time monitoring and AI recommendations saved us from 3 critical server failures last month.', avatar: 'MJ' },
  { name: 'Priya Patel', role: 'DevOps Lead, CloudScale', text: 'Best predictive maintenance tool we\'ve used. The explainability features are a game changer.', avatar: 'PP' },
];

const faqs = [
  { q: 'How accurate is the AI model?', a: 'Our Random Forest model achieves 95.4% accuracy trained on 12,000+ realistic synthetic samples covering 11 failure types.' },
  { q: 'What devices can be monitored?', a: 'Any electronic device with measurable sensor data: servers, workstations, IoT devices, industrial machines, and more.' },
  { q: 'Is my data secure?', a: 'Yes. Data is stored in Firebase Firestore with user-level security rules. Only you can access your devices and predictions.' },
  { q: 'Can I upload multiple devices at once?', a: 'Yes! Use the CSV upload feature to bulk-import devices with all sensor data in one go.' },
];

export default function Landing() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  return (
    <div className="min-h-screen" style={{ background: '#050816', color: 'white' }}>
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5"
        style={{ background: 'rgba(5,8,22,0.8)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-white font-bold text-lg">PredictX AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-white/60 hover:text-white text-sm font-medium transition-colors px-3 py-1.5">
              Sign In
            </Link>
            <Link to="/signup"
              className="bg-primary hover:bg-primary/90 text-white text-sm font-medium px-4 py-2 rounded-xl transition-all shadow-lg shadow-primary/20">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
        <ParticleCanvas />

        {/* Gradient blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-8">
              <span className="w-2 h-2 bg-success rounded-full animate-pulse" />
              AI-Powered Predictive Maintenance
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-7xl font-black leading-tight mb-6"
              style={{ background: 'linear-gradient(135deg, #fff 0%, rgba(255,255,255,0.7) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              Predict Device Failures
              <br />
              <span style={{ background: 'linear-gradient(135deg, #3B82F6, #8B5CF6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Before They Happen
              </span>
            </h1>

            <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto mb-10">
              AI-powered predictive maintenance platform. Monitor your electronic devices,
              detect failures early, and get intelligent recommendations.
            </p>

            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/signup"
                className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-white font-semibold text-base transition-all shadow-xl shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5">
                Get Started Free <ArrowRight size={18} />
              </Link>
              <Link to="/login"
                className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/10 text-white/80 hover:text-white hover:border-white/20 font-semibold text-base transition-all backdrop-blur-sm">
                Live Demo <ChevronRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <div className="w-5 h-8 border-2 border-white/20 rounded-full flex items-start justify-center p-1">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="w-1 h-2 bg-white/40 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-3xl md:text-4xl font-black text-primary mb-1">{s.value}</p>
                <p className="text-white/40 text-sm">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Everything You Need</h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">A complete platform for AI-powered device health monitoring and failure prediction.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-all group"
                style={{ background: 'rgba(11,17,32,0.8)' }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
                  style={{ background: `${f.color}15`, border: `1px solid ${f.color}25` }}>
                  <f.icon size={20} style={{ color: f.color }} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 border-y border-white/5">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Add Your Device', desc: 'Register devices with sensor data or upload a CSV for bulk import.' },
              { step: '02', title: 'Run AI Prediction', desc: 'Our Random Forest model analyzes 12 sensor inputs to predict failures.' },
              { step: '03', title: 'Act on Insights', desc: 'Follow AI-generated recommendations to prevent failures before they occur.' },
            ].map((s, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15 }}
                className="text-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 text-primary font-black text-lg flex items-center justify-center mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-white/40 text-sm">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Trusted by Engineers</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl border border-white/5"
                style={{ background: 'rgba(11,17,32,0.8)' }}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary font-bold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-white font-medium text-sm">{t.name}</p>
                    <p className="text-white/40 text-xs">{t.role}</p>
                  </div>
                </div>
                <p className="text-white/60 text-sm leading-relaxed">"{t.text}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 border-t border-white/5">
        <div className="max-w-2xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="p-5 rounded-2xl border border-white/5"
                style={{ background: 'rgba(11,17,32,0.8)' }}
              >
                <div className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-success flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-white font-medium mb-1">{f.q}</p>
                    <p className="text-white/50 text-sm">{f.a}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 text-center border-t border-white/5">
        <div className="max-w-2xl mx-auto px-4">
          <h2 className="text-3xl md:text-5xl font-black text-white mb-6">
            Ready to Prevent Failures?
          </h2>
          <p className="text-white/40 text-lg mb-8">
            Join engineers using PredictX AI to keep their devices healthy and production systems running.
          </p>
          <Link to="/signup"
            className="inline-flex items-center gap-2 px-10 py-4 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold text-lg transition-all shadow-xl shadow-primary/30 hover:-translate-y-1">
            Start Free Today <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="max-w-5xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-primary flex items-center justify-center">
              <Zap size={12} className="text-white" />
            </div>
            <span className="text-white/60 text-sm">PredictX AI © {new Date().getFullYear()}</span>
          </div>
          <p className="text-white/30 text-xs">Built for hackathon with ❤️ using React + FastAPI + Firebase</p>
        </div>
      </footer>
    </div>
  );
}
