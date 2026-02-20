import { useState, lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Anchor,
  Database,
  Brain,
  Smartphone,
  Activity,
  Thermometer,
  TrendingUp,
  ShieldCheck,
  Server,
  Cpu,
  Code,
  Zap
} from "lucide-react";

const Orb = lazy(() => import("../components/Orb"));

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: "easeOut" }
  })
};

export default function LandingPage() {
  const [activeArch, setActiveArch] = useState(null);

  const architectureSteps = [
    { id: 'source', title: 'Data Sources', icon: Activity, details: 'Vessels (GPS), Sensors (IoT), Auction Feeds', stack: 'MQTT, WebSocket, REST' },
    { id: 'api', title: 'API Layer', icon: Server, details: 'REST API, Auth, Webhooks', stack: 'FastAPI, JWT' },
    { id: 'ai', title: 'AI Engine', icon: Brain, details: 'Spoilage Prediction, Price Forecasting', stack: 'Python, Scikit-learn, TensorFlow' },
    { id: 'db', title: 'Database', icon: Database, details: 'Transactions & Timeseries Data', stack: 'PostgreSQL, TimescaleDB' },
    { id: 'ui', title: 'Dashboard', icon: Smartphone, details: 'Real-time React UI', stack: 'React, Vite, Recharts' }
  ];

  return (
    <div style={{ overflowX: 'hidden', color: 'var(--text-on-dark)' }}>

      {/* ─── HERO ─── */}
      <section style={{
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        background: '#0a0f1c',
      }}>
        {/* Orb fills entire hero — NO overlays, NO gradient, pure WebGL render */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
          <Suspense fallback={null}>
            <Orb
              hue={0}
              hoverIntensity={3.8}
              rotateOnHover={true}
              forceHoverState={false}
              backgroundColor="#0a0f1c"
            />
          </Suspense>
        </div>

        {/* Hero content */}
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: '700px' }}>

            {/* Status badge */}
            <motion.div
              variants={fadeUp} initial="hidden" animate="visible" custom={0}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 14px',
                background: 'rgba(0,229,255,0.1)',
                borderRadius: '20px',
                border: '1px solid rgba(0,229,255,0.25)',
                marginBottom: '2rem',
                color: 'var(--accent)',
                fontSize: '0.85rem',
                fontWeight: 600,
              }}
            >
              <span style={{
                width: '7px', height: '7px', borderRadius: '50%',
                background: 'var(--accent)',
                boxShadow: '0 0 8px var(--accent)'
              }} />
              v2.4.0 is now live
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={fadeUp} initial="hidden" animate="visible" custom={1}
              style={{
                fontSize: 'clamp(2.6rem, 5vw, 4.2rem)',
                lineHeight: 1.1,
                marginBottom: '1.5rem',
                color: '#fff',
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.03em',
                fontWeight: 700,
              }}
            >
              Inventory Intelligence{' '}
              <span style={{
                background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}>
                for Modern Fisheries
              </span>
            </motion.h1>

            {/* Subheading */}
            <motion.p
              variants={fadeUp} initial="hidden" animate="visible" custom={2}
              style={{
                fontSize: '1.2rem',
                lineHeight: 1.7,
                maxWidth: '580px',
                color: 'rgba(249,250,251,0.75)',
                marginBottom: '2.5rem',
              }}
            >
              Real-time cold chain monitoring, demand forecasting, and AI-driven
              logistics optimization.
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={fadeUp} initial="hidden" animate="visible" custom={3}
              style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}
            >
              <Link to="/dashboard" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem', gap: '8px' }}>
                Enter Dashboard <ArrowRight size={16} />
              </Link>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
                Sign In
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Bottom fade into page */}
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          height: '120px',
          background: 'linear-gradient(to bottom, transparent, var(--bg-dark))',
          zIndex: 2, pointerEvents: 'none'
        }} />
      </section>

      {/* ─── PROBLEMS ─── */}
      <section className="section" style={{ background: 'var(--bg-dark)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <motion.h2
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ duration: 0.6 }}
              style={{ fontSize: '2.2rem', marginBottom: '1rem' }}
            >
              The Challenge
            </motion.h2>
            <p style={{ color: 'var(--muted)', fontSize: '1.05rem' }}>
              Modern fisheries face complex logistical hurdles.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {[
              { icon: Thermometer, title: "Spoilage Risk", desc: "Lack of real-time cold chain monitoring leads to 30% loss." },
              { icon: TrendingUp, title: "Price Volatility", desc: "Unpredictable auction prices reduce fishermen's profits." },
              { icon: Activity, title: "Operational Blindspots", desc: "No central view of vessel location or catch quality." }
            ].map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{ scale: 1.02, boxShadow: '0 12px 32px rgba(0,229,255,0.12)' }}
                className="glass-panel"
                style={{ padding: '2rem', borderRadius: '16px', transition: 'all 0.3s ease' }}
              >
                <div style={{
                  width: '48px', height: '48px',
                  background: 'rgba(0,229,255,0.1)',
                  borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.25rem',
                  border: '1px solid rgba(0,229,255,0.2)'
                }}>
                  <card.icon size={22} color="var(--accent)" />
                </div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.6rem', color: 'var(--text-on-dark)' }}>{card.title}</h3>
                <p style={{ color: 'var(--muted)', lineHeight: 1.6, marginBottom: 0 }}>{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── ARCHITECTURE ─── */}
      <section className="section" style={{ background: 'var(--bg-medium)' }}>
        <div className="container">
          <div style={{ marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '0.75rem' }}>System Architecture</h2>
            <p style={{ color: 'var(--muted)' }}>End-to-end data pipeline flow. Click a node for details.</p>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexWrap: 'wrap', gap: '0.75rem', padding: '1rem 0',
            maxWidth: '960px', margin: '0 auto'
          }}>
            {architectureSteps.map((step, i) => (
              <div key={step.id} style={{ display: 'flex', alignItems: 'center' }}>
                <div
                  onClick={() => setActiveArch(activeArch === step.id ? null : step.id)}
                  style={{
                    background: activeArch === step.id
                      ? 'linear-gradient(135deg, rgba(0,229,255,0.2), rgba(124,58,237,0.2))'
                      : 'var(--glass-bg)',
                    backdropFilter: 'blur(10px)',
                    color: activeArch === step.id ? 'var(--accent)' : 'var(--text-on-dark)',
                    padding: '1.75rem 1.25rem',
                    borderRadius: '14px',
                    width: '148px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    border: activeArch === step.id
                      ? '1px solid rgba(0,229,255,0.4)'
                      : '1px solid var(--glass-border)',
                    position: 'relative',
                    textAlign: 'center',
                    boxShadow: activeArch === step.id ? '0 0 20px rgba(0,229,255,0.15)' : 'none',
                  }}
                >
                  <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'center' }}>
                    <step.icon size={28} />
                  </div>
                  <h4 style={{ fontSize: '0.9rem', fontWeight: 600, color: 'inherit' }}>{step.title}</h4>

                  {activeArch === step.id && (
                    <div style={{
                      position: 'absolute',
                      top: 'calc(100% + 12px)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: '240px',
                      background: 'var(--bg-medium)',
                      padding: '1.25rem',
                      borderRadius: '12px',
                      boxShadow: '0 16px 40px rgba(0,0,0,0.5)',
                      zIndex: 10,
                      border: '1px solid var(--glass-border)',
                      textAlign: 'left'
                    }}>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-on-dark)', marginBottom: '0.5rem', fontWeight: 600 }}>{step.details}</p>
                      <div style={{
                        fontSize: '0.78rem', color: 'var(--accent)',
                        background: 'rgba(0,229,255,0.08)', padding: '6px 10px', borderRadius: '6px'
                      }}>
                        Stack: {step.stack}
                      </div>
                    </div>
                  )}
                </div>

                {i < architectureSteps.length - 1 && (
                  <div style={{ margin: '0 0.4rem', color: 'var(--glass-border)' }}>
                    <ArrowRight size={20} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── METRICS + FEATURES ─── */}
      <section className="section" style={{ background: 'var(--bg-dark)' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '4rem', alignItems: 'center' }}>

          <div style={{ flex: 1, minWidth: '280px' }}>
            <h2 style={{ fontSize: '2.2rem', marginBottom: '2rem' }}>Impact Metrics</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              {[
                { label: 'Spoilage Reduction', value: '30%', color: 'var(--success)' },
                { label: 'Faster Auctions', value: '2x', color: 'var(--accent)' },
                { label: 'AI Monitoring', value: '24/7', color: 'var(--accent-violet)' },
                { label: 'Digital Logs', value: '100%', color: 'var(--warning)' },
              ].map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div style={{ fontSize: '2.8rem', fontWeight: 800, color: m.color, lineHeight: 1 }}>{m.value}</div>
                  <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginTop: '0.4rem', marginBottom: 0 }}>{m.label}</p>
                </motion.div>
              ))}
            </div>
            <p style={{ marginTop: '2rem', fontSize: '0.78rem', color: 'var(--muted)' }}>* Based on pilot data simulations.</p>
          </div>

          <div style={{ flex: 1, minWidth: '280px' }}>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="glass-panel"
              style={{ padding: '2.5rem', borderRadius: '20px' }}
            >
              <h3 style={{ fontSize: '1.6rem', marginBottom: '1.25rem' }}>Built for Modern Markets</h3>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  "Automated Catch Logging",
                  "AI Price Forecasting",
                  "Cold Storage Integration",
                  "SMS Notifications"
                ].map((item, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '1rem', color: 'var(--text-on-dark)' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%',
                      background: 'rgba(0,229,255,0.12)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      <ShieldCheck size={14} color="var(--accent)" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/dashboard" style={{
                display: 'inline-flex', marginTop: '2rem', alignItems: 'center', gap: '6px',
                color: 'var(--accent)', fontWeight: 600, fontSize: '0.95rem',
                transition: 'gap 0.2s'
              }}>
                Explore Features <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── TECH STACK ─── */}
      <section className="section" style={{ background: 'var(--bg-medium)', textAlign: 'center' }}>
        <div className="container">
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.75rem' }}>Powered By</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '3rem', fontSize: '0.95rem' }}>
            Battle-tested open source stack, built for real production workloads.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', flexWrap: 'wrap' }}>
            {[
              { icon: Code, label: 'React + Vite' },
              { icon: Server, label: 'FastAPI' },
              { icon: Brain, label: 'Python AI' },
              { icon: Database, label: 'PostgreSQL' },
              { icon: Cpu, label: 'TimescaleDB' },
            ].map(({ icon: Icon, label }, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.08 }}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem',
                  cursor: 'default'
                }}
              >
                <div style={{
                  width: '60px', height: '60px', borderRadius: '14px',
                  background: 'rgba(0,229,255,0.08)', border: '1px solid var(--glass-border)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Icon size={28} color="var(--accent)" />
                </div>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-on-dark)' }}>{label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer style={{ background: '#080d18', color: 'var(--muted)', padding: '4rem 0 2rem' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem', marginBottom: '3rem' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1rem' }}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '8px',
                  background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Anchor size={16} color="#fff" />
                </div>
                <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-on-dark)' }}>Marine Fishery</span>
              </div>
              <p style={{ maxWidth: '280px', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 0 }}>
                Empowering coastal fisheries with next-gen operations intelligence.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '4rem' }}>
              <div>
                <h5 style={{ color: 'var(--text-on-dark)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>Platform</h5>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <li><Link to="/dashboard" style={{ color: 'var(--muted)', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--accent)'} onMouseLeave={e => e.target.style.color = 'var(--muted)'}>Dashboard</Link></li>
                  <li><Link to="/features" style={{ color: 'var(--muted)', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--accent)'} onMouseLeave={e => e.target.style.color = 'var(--muted)'}>Features</Link></li>
                </ul>
              </div>
              <div>
                <h5 style={{ color: 'var(--text-on-dark)', marginBottom: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>Legal</h5>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <li><Link to="/privacy" style={{ color: 'var(--muted)', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--accent)'} onMouseLeave={e => e.target.style.color = 'var(--muted)'}>Privacy Policy</Link></li>
                  <li><Link to="/terms" style={{ color: 'var(--muted)', transition: 'color 0.2s' }} onMouseEnter={e => e.target.style.color = 'var(--accent)'} onMouseLeave={e => e.target.style.color = 'var(--muted)'}>Terms of Service</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <p style={{ fontSize: '0.85rem', marginBottom: 0 }}>© 2026 Marine Fishery. All rights reserved.</p>
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <Zap size={14} color="var(--accent)" />
              <span style={{ fontSize: '0.8rem' }}>Powered by AI</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
