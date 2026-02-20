import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Brain, Activity, Thermometer, Cpu, Zap, Shield, TrendingUp,
    AlertTriangle, CheckCircle, Radio, Database, BarChart3,
    GitBranch, Globe, Layers, ArrowRight, ChevronRight
} from 'lucide-react';

/* ─── Static demo data ─────────────────────────────────────── */
const demandData = [
    { week: 'W1', pred: 420, actual: 398 }, { week: 'W2', pred: 445, actual: 440 },
    { week: 'W3', pred: 510, actual: 495 }, { week: 'W4', pred: 480, actual: 502 },
    { week: 'W5', pred: 555, actual: 541 }, { week: 'W6', pred: 590, actual: 578 },
    { week: 'W7', pred: 620, actual: 611 }, { week: 'W8', pred: 650, actual: 643 },
    { week: 'W9', pred: 680, actual: 672 }, { week: 'W10', pred: 710, actual: 698 },
];

const tempData = [
    2.1, 2.3, 2.8, 3.1, 2.9, 3.4, 3.8, 4.2, 4.9, 5.3, 5.9, 6.2,
    6.8, 6.4, 5.7, 5.1, 4.7, 4.3, 4.0, 3.7, 3.5, 3.2, 3.0, 2.8,
];
const TEMP_THRESHOLD = 5.5;

const epochData = Array.from({ length: 20 }, (_, i) => ({
    epoch: i + 1,
    acc: Math.min(94.2, 72 + (22.2 * (1 - Math.exp(-i * 0.22)))),
}));

const mlMetrics = [
    { label: 'Model Accuracy', value: 94.2, unit: '%', color: '#00E5FF' },
    { label: 'Precision', value: 92.8, unit: '%', color: '#7C3AED' },
    { label: 'Recall', value: 91.6, unit: '%', color: '#10B981' },
    { label: 'F1 Score', value: 92.2, unit: '%', color: '#F59E0B' },
    { label: 'RMSE', value: 0.084, unit: '', color: '#00E5FF' },
];

const vessels = [
    { id: 'VES-042', temp: 2.8, range: '1–5°C', status: 'safe', ts: '01:02:11' },
    { id: 'VES-107', temp: 5.3, range: '1–5°C', status: 'warning', ts: '01:05:41' },
    { id: 'VES-283', temp: 7.1, range: '1–5°C', status: 'critical', ts: '01:06:02' },
    { id: 'VES-019', temp: 3.9, range: '2–6°C', status: 'safe', ts: '01:08:44' },
    { id: 'VES-356', temp: 4.7, range: '2–6°C', status: 'safe', ts: '01:11:09' },
];

const initialLogs = [
    { ts: '01:02:11', vessel: 'VES-042', msg: 'Temp: 2.8°C | Status: Stable', type: 'ok' },
    { ts: '01:04:19', vessel: 'VES-107', msg: 'Temp: 4.9°C | Approaching threshold', type: 'warn' },
    { ts: '01:05:41', vessel: 'VES-107', msg: 'Temp: 5.9°C | WARNING threshold exceeded', type: 'warn' },
    { ts: '01:06:02', vessel: 'AI Agent', msg: 'Cold-chain alert triggered → Vessel VES-107', type: 'alert' },
    { ts: '01:06:08', vessel: 'AI Agent', msg: 'Rerouting recommendation generated', type: 'alert' },
    { ts: '01:07:33', vessel: 'VES-283', msg: 'Temp: 7.1°C | CRITICAL — spoilage risk HIGH', type: 'crit' },
    { ts: '01:07:35', vessel: 'AI Agent', msg: 'Spoilage probability → 78.4% | Dispatch emergency cooling', type: 'crit' },
    { ts: '01:08:44', vessel: 'VES-019', msg: 'Temp: 3.9°C | Status: Stable', type: 'ok' },
    { ts: '01:11:09', vessel: 'VES-356', msg: 'Temp: 4.7°C | Status: Stable', type: 'ok' },
    { ts: '01:12:02', vessel: 'AI Agent', msg: 'Demand forecast model retrained — Δ accuracy +0.8%', type: 'info' },
];

const roadmapItems = [
    { icon: TrendingUp, title: 'Predictive Auction Pricing', desc: 'Real-time bid optimization using demand signals and historical price curves.', color: '#00E5FF' },
    { icon: Globe, title: 'Autonomous Route Optimization', desc: 'AI-driven vessel routing to minimize fuel, maximize freshness window.', color: '#7C3AED' },
    { icon: Shield, title: 'AI Spoilage Detection', desc: 'Multi-modal sensor fusion to detect spoilage 4–6 hrs before threshold breach.', color: '#10B981' },
    { icon: Radio, title: 'Smart Sensor Fleet Integration', desc: 'MQTT + edge ML for sub-second IoT telemetry processing across 500+ nodes.', color: '#F59E0B' },
];

const techStack = [
    { label: 'ML Engine', tech: 'TensorFlow + PyTorch', icon: Brain, color: '#00E5FF' },
    { label: 'Backend API', tech: 'FastAPI + Uvicorn', icon: Zap, color: '#7C3AED' },
    { label: 'Real-time', tech: 'WebSockets + Redis Pub/Sub', icon: Activity, color: '#10B981' },
    { label: 'IoT Layer', tech: 'MQTT + Edge Inference', icon: Radio, color: '#F59E0B' },
    { label: 'Data Store', tech: 'PostgreSQL + TimescaleDB', icon: Database, color: '#00E5FF' },
    { label: 'Visualization', tech: 'React + Three.js + WebGL', icon: Layers, color: '#7C3AED' },
];

/* ─── Helpers ──────────────────────────────────────────────── */
function statusColor(s) {
    if (s === 'safe') return '#00E5FF';
    if (s === 'warning') return '#F59E0B';
    return '#EF4444';
}
function statusLabel(s) {
    if (s === 'safe') return 'SAFE';
    if (s === 'warning') return 'WARNING';
    return 'CRITICAL';
}
function logColor(type) {
    if (type === 'ok') return '#10B981';
    if (type === 'warn') return '#F59E0B';
    if (type === 'crit') return '#EF4444';
    if (type === 'alert') return '#7C3AED';
    return '#00E5FF';
}
function logPrefix(type) {
    if (type === 'ok') return '[OK]    ';
    if (type === 'warn') return '[WARN]  ';
    if (type === 'crit') return '[CRIT]  ';
    if (type === 'alert') return '[AGENT] ';
    return '[INFO]  ';
}

/* ─── Animated counter ─────────────────────────────────────── */
function CountUp({ target, duration = 1500, decimals = 1 }) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    useEffect(() => {
        if (!inView) return;
        const start = performance.now();
        const tick = (now) => {
            const p = Math.min((now - start) / duration, 1);
            setVal(parseFloat((target * p).toFixed(decimals)));
            if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [inView, target, duration, decimals]);
    return <span ref={ref}>{val}</span>;
}

/* ─── Radial gauge ──────────────────────────────────────────── */
function RadialGauge({ pct, color, size = 120 }) {
    const r = (size - 20) / 2;
    const circ = 2 * Math.PI * r;
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    return (
        <svg ref={ref} width={size} height={size} style={{ overflow: 'visible' }}>
            {/* track */}
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={10} />
            {/* fill */}
            <motion.circle
                cx={size / 2} cy={size / 2} r={r} fill="none"
                stroke={color} strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={inView ? { strokeDashoffset: circ - (circ * pct) / 100 } : {}}
                transition={{ duration: 1.4, ease: 'easeOut' }}
                style={{ transformOrigin: '50% 50%', transform: 'rotate(-90deg)', filter: `drop-shadow(0 0 8px ${color})` }}
            />
            <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle"
                fill="#F9FAFB" fontSize={size * 0.18} fontWeight={700} fontFamily="'Poppins', sans-serif">
                {pct}%
            </text>
        </svg>
    );
}

/* ─── SVG Line Chart ────────────────────────────────────────── */
function LineChart({ points, color = '#00E5FF', xKeys, yKey, threshold, width = 560, height = 200, label }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const vals = points.map(p => p[yKey]);
    const min = Math.min(...vals) * 0.92;
    const max = Math.max(...vals) * 1.08;
    const w = width; const h = height;
    const pad = { l: 44, r: 20, t: 16, b: 36 };
    const chartW = w - pad.l - pad.r;
    const chartH = h - pad.t - pad.b;

    const toX = (i) => pad.l + (i / (points.length - 1)) * chartW;
    const toY = (v) => pad.t + (1 - (v - min) / (max - min)) * chartH;

    const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(p[yKey])}`).join(' ');
    const areaD = pathD + ` L${toX(points.length - 1)},${pad.t + chartH} L${pad.l},${pad.t + chartH} Z`;

    const filterId = `glow-${label?.replace(/\s/g, '')}`;

    return (
        <div ref={ref}>
            <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} style={{ overflow: 'visible' }}>
                <defs>
                    <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                    <linearGradient id={`area-${filterId}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity="0.22" />
                        <stop offset="100%" stopColor={color} stopOpacity="0.01" />
                    </linearGradient>
                </defs>

                {/* Grid lines */}
                {[0, 0.25, 0.5, 0.75, 1].map(t => (
                    <line key={t} x1={pad.l} x2={pad.l + chartW}
                        y1={pad.t + t * chartH} y2={pad.t + t * chartH}
                        stroke="rgba(255,255,255,0.06)" strokeDasharray="4,4" />
                ))}

                {/* Threshold line */}
                {threshold !== undefined && (
                    <line
                        x1={pad.l} x2={pad.l + chartW}
                        y1={toY(threshold)} y2={toY(threshold)}
                        stroke="#EF4444" strokeDasharray="6,3" strokeWidth={1.5}
                        style={{ filter: 'drop-shadow(0 0 4px #EF4444)' }}
                    />
                )}

                {/* Area fill */}
                <motion.path d={areaD} fill={`url(#area-${filterId})`}
                    initial={{ opacity: 0 }} animate={inView ? { opacity: 1 } : {}}
                    transition={{ duration: 1, delay: 0.3 }} />

                {/* Line */}
                <motion.path d={pathD} fill="none" stroke={color} strokeWidth={2.5}
                    filter={`url(#${filterId})`}
                    strokeDasharray="1000" strokeDashoffset="1000"
                    animate={inView ? { strokeDashoffset: 0 } : {}}
                    transition={{ duration: 1.5, ease: 'easeInOut' }} />

                {/* Dots + threshold breach markers */}
                {points.map((p, i) => {
                    const breach = threshold !== undefined && p[yKey] > threshold;
                    return (
                        <motion.circle key={i} cx={toX(i)} cy={toY(p[yKey])}
                            r={breach ? 5 : 3}
                            fill={breach ? '#EF4444' : color}
                            style={{ filter: `drop-shadow(0 0 ${breach ? 8 : 4}px ${breach ? '#EF4444' : color})` }}
                            initial={{ scale: 0 }} animate={inView ? { scale: 1 } : {}}
                            transition={{ delay: 0.8 + i * 0.05 }}
                        />
                    );
                })}

                {/* X labels */}
                {points.map((p, i) => (
                    <text key={i} x={toX(i)} y={h - 6} textAnchor="middle"
                        fill="rgba(255,255,255,0.35)" fontSize={10} fontFamily="'Inter', sans-serif">
                        {xKeys ? p[xKeys] : i + 1}
                    </text>
                ))}

                {/* Y labels */}
                {[0, 0.5, 1].map(t => {
                    const v = min + t * (max - min);
                    return (
                        <text key={t} x={pad.l - 6} y={pad.t + (1 - t) * chartH}
                            textAnchor="end" dominantBaseline="middle"
                            fill="rgba(255,255,255,0.3)" fontSize={9} fontFamily="'Inter', sans-serif">
                            {v.toFixed(v > 10 ? 0 : 1)}
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}

/* ─── Dual line chart (demand forecast) ─────────────────────── */
function DualLineChart({ data, width = 560, height = 220 }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const allVals = data.flatMap(d => [d.pred, d.actual]);
    const min = Math.min(...allVals) * 0.9;
    const max = Math.max(...allVals) * 1.1;
    const pad = { l: 44, r: 20, t: 16, b: 36 };
    const chartW = width - pad.l - pad.r;
    const chartH = height - pad.t - pad.b;
    const toX = (i) => pad.l + (i / (data.length - 1)) * chartW;
    const toY = (v) => pad.t + (1 - (v - min) / (max - min)) * chartH;

    const predPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(d.pred)}`).join(' ');
    const actualPath = data.map((d, i) => `${i === 0 ? 'M' : 'L'}${toX(i)},${toY(d.actual)}`).join(' ');

    return (
        <div ref={ref}>
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem' }}>
                {[['Predicted', '#00E5FF'], ['Actual', '#7C3AED']].map(([l, c]) => (
                    <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 20, height: 2, background: c, borderRadius: 2, boxShadow: `0 0 6px ${c}` }} />
                        <span style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-body)' }}>{l}</span>
                    </div>
                ))}
            </div>
            <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} style={{ overflow: 'visible' }}>
                <defs>
                    <filter id="glow-dual">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>
                {[0, 0.25, 0.5, 0.75, 1].map(t => (
                    <line key={t} x1={pad.l} x2={pad.l + chartW}
                        y1={pad.t + t * chartH} y2={pad.t + t * chartH}
                        stroke="rgba(255,255,255,0.06)" strokeDasharray="4,4" />
                ))}
                {[predPath, actualPath].map((path, pi) => (
                    <motion.path key={pi} d={path} fill="none"
                        stroke={pi === 0 ? '#00E5FF' : '#7C3AED'} strokeWidth={2.5}
                        filter="url(#glow-dual)"
                        strokeDasharray="2000" strokeDashoffset="2000"
                        animate={inView ? { strokeDashoffset: 0 } : {}}
                        transition={{ duration: 1.6, ease: 'easeInOut', delay: pi * 0.3 }} />
                ))}
                {data.map((d, i) => (
                    <text key={i} x={toX(i)} y={height - 6} textAnchor="middle"
                        fill="rgba(255,255,255,0.3)" fontSize={10} fontFamily="'Inter', sans-serif">
                        {d.week}
                    </text>
                ))}
                {[0, 0.5, 1].map(t => {
                    const v = min + t * (max - min);
                    return (
                        <text key={t} x={pad.l - 6} y={pad.t + (1 - t) * chartH}
                            textAnchor="end" dominantBaseline="middle"
                            fill="rgba(255,255,255,0.28)" fontSize={9} fontFamily="'Inter', sans-serif">
                            {v.toFixed(0)}t
                        </text>
                    );
                })}
            </svg>
        </div>
    );
}

/* ─── Section wrapper ───────────────────────────────────────── */
const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.1, ease: 'easeOut' } }) };

function Section({ children, style }) {
    return (
        <section style={{ padding: '6rem 0', ...style }}>
            <div className="container">{children}</div>
        </section>
    );
}

function SectionLabel({ children }) {
    return (
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px',
                background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.2)',
                borderRadius: 20, marginBottom: '1rem', fontSize: '0.78rem', color: 'var(--accent)',
                fontWeight: 600, fontFamily: 'var(--font-body)', letterSpacing: '0.08em', textTransform: 'uppercase'
            }}>
            {children}
        </motion.div>
    );
}

function GlassCard({ children, style, hoverGlow = '#00E5FF' }) {
    const [hovered, setHovered] = useState(false);
    return (
        <div
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
                background: 'rgba(17,24,39,0.7)',
                border: `1px solid ${hovered ? hoverGlow + '55' : 'rgba(0,229,255,0.1)'}`,
                borderRadius: 16,
                backdropFilter: 'blur(12px)',
                transition: 'all 0.3s ease',
                boxShadow: hovered ? `0 0 40px ${hoverGlow}18, 0 8px 32px rgba(0,0,0,0.4)` : '0 4px 24px rgba(0,0,0,0.3)',
                ...style
            }}>
            {children}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN PAGE COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function PerformancePage() {
    const [sliderTemp, setSliderTemp] = useState(3.5);
    const [logs, setLogs] = useState(initialLogs);
    const logRef = useRef(null);

    /* IoT sim: push a new log every few seconds based on slider */
    const tempStatus = sliderTemp <= 5 ? 'safe' : sliderTemp <= 6.5 ? 'warning' : 'critical';
    const sliderColor = statusColor(tempStatus);

    const pushLog = useCallback((temp) => {
        const now = new Date();
        const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
        const s = temp <= 5 ? 'ok' : temp <= 6.5 ? 'warn' : 'crit';
        setLogs(l => [...l.slice(-29), {
            ts,
            vessel: 'VES-SIM',
            msg: `Temp: ${temp}°C | ${s === 'ok' ? 'Status: Stable' : s === 'warn' ? 'WARNING threshold exceeded' : 'CRITICAL — spoilage risk HIGH'}`,
            type: s,
        }]);
    }, []);

    useEffect(() => {
        const t = setTimeout(() => pushLog(sliderTemp), 600);
        return () => clearTimeout(t);
    }, [sliderTemp, pushLog]);

    /* auto-scroll log */
    useEffect(() => {
        if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    /* Temp data points annotated */
    const tempPoints = tempData.map((t, i) => ({ i, temp: t }));

    return (
        <div style={{ background: 'var(--bg-dark)', color: 'var(--text-on-dark)', overflowX: 'hidden', fontFamily: 'var(--font-body)' }}>

            {/* ─── HERO ─────────────────────────────────────────────── */}
            <section style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', background: '#0a0f1c' }}>
                {/* grid bg */}
                <div style={{
                    position: 'absolute', inset: 0, zIndex: 0,
                    backgroundImage: `
            linear-gradient(rgba(0,229,255,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,0.04) 1px, transparent 1px)
          `,
                    backgroundSize: '60px 60px',
                }} />
                {/* radial glow */}
                <div style={{ position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)', width: '70vw', height: '70vw', background: 'radial-gradient(circle, rgba(0,229,255,0.07) 0%, rgba(124,58,237,0.04) 50%, transparent 70%)', borderRadius: '50%', zIndex: 0 }} />

                <div className="container" style={{ position: 'relative', zIndex: 1 }}>
                    {/* Badge */}
                    <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}
                        style={{
                            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px',
                            background: 'rgba(0,229,255,0.08)', border: '1px solid rgba(0,229,255,0.22)',
                            borderRadius: 24, marginBottom: '2rem', fontSize: '0.82rem', color: 'var(--accent)', fontWeight: 600
                        }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 8px var(--accent)', animation: 'pulse 2s infinite' }} />
                        Live Intelligence Dashboard
                    </motion.div>

                    <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1}
                        style={{
                            fontSize: 'clamp(2.8rem, 5vw, 5rem)', lineHeight: 1.08, marginBottom: '1.5rem',
                            fontFamily: 'var(--font-display)', fontWeight: 800, letterSpacing: '-0.03em'
                        }}>
                        <span style={{ color: '#fff' }}>AI-Powered</span>
                        <br />
                        <span style={{ background: 'linear-gradient(135deg, #00E5FF 0%, #7C3AED 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                            Marine Intelligence
                        </span>
                        <br />
                        <span style={{ color: '#fff' }}>Platform</span>
                    </motion.h1>

                    <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2}
                        style={{ fontSize: '1.2rem', color: 'var(--muted)', maxWidth: 560, lineHeight: 1.7, marginBottom: '2.5rem' }}>
                        Real-time prediction, anomaly detection, and IoT-driven cold chain optimization — powered by production-grade ML pipelines.
                    </motion.p>

                    <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={3}
                        style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                        {[
                            { label: 'Model Accuracy', val: '94.2%', color: '#00E5FF' },
                            { label: 'Spoilage Reduction', val: '63%', color: '#7C3AED' },
                            { label: 'Prediction Lag', val: '<80ms', color: '#10B981' },
                        ].map(s => (
                            <div key={s.label} style={{ background: 'rgba(17,24,39,0.8)', border: `1px solid ${s.color}33`, borderRadius: 12, padding: '0.9rem 1.4rem', backdropFilter: 'blur(10px)' }}>
                                <div style={{ fontSize: '1.8rem', fontWeight: 800, color: s.color, fontFamily: 'var(--font-display)', lineHeight: 1, textShadow: `0 0 20px ${s.color}88` }}>{s.val}</div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>{s.label}</div>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* ─── 3D CHARTS ───────────────────────────────────────── */}
            <Section>
                <SectionLabel><BarChart3 size={13} />  Predictive Analytics Engine</SectionLabel>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.75rem', color: '#fff' }}>
                    3D Data Visualization Layer
                </motion.h2>
                <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                    style={{ color: 'var(--muted)', marginBottom: '3rem', maxWidth: 520 }}>
                    Multi-model outputs overlaid with real sensor telemetry — every data point is a decision.
                </motion.p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {/* Chart 1 */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0}>
                        <GlassCard style={{ padding: '1.75rem' }}>
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Graph 01</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Demand Forecast</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Model vs. Actual — Weekly (tonnes)</div>
                            </div>
                            <DualLineChart data={demandData} height={220} />
                        </GlassCard>
                    </motion.div>

                    {/* Chart 2 */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
                        <GlassCard style={{ padding: '1.75rem' }} hoverGlow="#EF4444">
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.7rem', color: '#EF4444', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Graph 02</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Temperature Drift</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Cold chain simulation with breach markers</span>
                                    <span style={{ fontSize: '0.7rem', color: '#EF4444', fontWeight: 600, padding: '2px 8px', background: 'rgba(239,68,68,0.12)', borderRadius: 10 }}>Threshold: 5.5°C</span>
                                </div>
                            </div>
                            <LineChart
                                points={tempPoints} yKey="temp" label="TempDrift"
                                color="#00E5FF" threshold={TEMP_THRESHOLD}
                                height={220}
                            />
                        </GlassCard>
                    </motion.div>

                    {/* Chart 3 */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={2}>
                        <GlassCard style={{ padding: '1.75rem' }} hoverGlow="#7C3AED">
                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ fontSize: '0.7rem', color: '#7C3AED', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 4 }}>Graph 03</div>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Accuracy over Training</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>72% → 94.2% over 20 epochs</div>
                            </div>
                            <LineChart
                                points={epochData} yKey="acc" label="Epochs"
                                color="#7C3AED" height={220}
                            />
                        </GlassCard>
                    </motion.div>
                </div>
            </Section>

            {/* ─── ML METRICS ──────────────────────────────────────── */}
            <Section style={{ background: 'rgba(0,229,255,0.02)', borderTop: '1px solid rgba(0,229,255,0.07)', borderBottom: '1px solid rgba(0,229,255,0.07)' }}>
                <SectionLabel><Brain size={13} />  Model Performance</SectionLabel>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.75rem', color: '#fff' }}>
                    ML Performance Dashboard
                </motion.h2>
                <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                    style={{ color: 'var(--muted)', marginBottom: '3rem', maxWidth: 520 }}>
                    Production metrics from the latest trained model. Evaluated on 15,000 marine catch records.
                </motion.p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
                    {/* Radial Accuracy Card */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0}>
                        <GlassCard style={{ padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                            <div style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>Overall Accuracy</div>
                            <RadialGauge pct={94} color="#00E5FF" size={130} />
                            <div style={{ textAlign: 'center' }}>
                                <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Confidence Interval: 91.8%–96.1%</div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center', marginTop: 8 }}>
                                    <CheckCircle size={14} color="#10B981" />
                                    <span style={{ fontSize: '0.82rem', color: '#10B981' }}>Production Grade</span>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Metrics grid */}
                    {mlMetrics.map((m, i) => (
                        <motion.div key={m.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i + 1}>
                            <GlassCard style={{ padding: '1.75rem' }} hoverGlow={m.color}>
                                <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontWeight: 500, marginBottom: 12, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{m.label}</div>

                                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4, marginBottom: 16 }}>
                                    <span style={{ fontSize: '2.6rem', fontWeight: 800, color: m.color, fontFamily: 'var(--font-display)', lineHeight: 1, textShadow: `0 0 24px ${m.color}66` }}>
                                        <CountUp target={m.value} decimals={m.value < 10 ? 3 : 1} />
                                    </span>
                                    <span style={{ fontSize: '1.1rem', color: 'var(--muted)', marginBottom: 4 }}>{m.unit}</span>
                                </div>

                                {/* progress bar */}
                                <div style={{ height: 4, background: 'rgba(255,255,255,0.07)', borderRadius: 2, overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        whileInView={{ width: `${Math.min(m.value, 100)}%` }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                                        style={{ height: '100%', background: `linear-gradient(90deg, ${m.color}88, ${m.color})`, borderRadius: 2, boxShadow: `0 0 8px ${m.color}88` }}
                                    />
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* ─── IOT SIMULATION + LOG ──────────────────────────── */}
            <Section>
                <SectionLabel><Thermometer size={13} />  IoT Cold Chain</SectionLabel>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.75rem', color: '#fff' }}>
                    Live IoT Monitoring Simulation
                </motion.h2>
                <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                    style={{ color: 'var(--muted)', marginBottom: '3rem', maxWidth: 520 }}>
                    MQTT-driven telemetry across the fishing fleet. Color-coded alerts, threshold triggers, and AI agent responses.
                </motion.p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>

                    {/* Vessel table */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                        <GlassCard style={{ overflow: 'hidden' }}>
                            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid rgba(0,229,255,0.1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <Radio size={14} color="var(--accent)" />
                                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Fleet Telemetry</span>
                                <span style={{ marginLeft: 'auto', fontSize: '0.72rem', color: '#10B981', background: 'rgba(16,185,129,0.1)', padding: '2px 10px', borderRadius: 10 }}>LIVE</span>
                            </div>
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                                    <thead>
                                        <tr style={{ background: 'rgba(0,229,255,0.04)' }}>
                                            {['Vessel ID', 'Temp', 'Range', 'Status', 'Updated'].map(h => (
                                                <th key={h} style={{ padding: '10px 16px', textAlign: 'left', color: 'var(--muted)', fontWeight: 500, fontSize: '0.75rem', letterSpacing: '0.06em', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {vessels.map((v, i) => (
                                            <motion.tr key={v.id} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }}
                                                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                                                style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }}
                                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,229,255,0.03)'}
                                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                                <td style={{ padding: '12px 16px', fontFamily: 'monospace', color: '#fff', fontWeight: 600 }}>{v.id}</td>
                                                <td style={{ padding: '12px 16px', color: statusColor(v.status), fontWeight: 700 }}>{v.temp}°C</td>
                                                <td style={{ padding: '12px 16px', color: 'var(--muted)' }}>{v.range}</td>
                                                <td style={{ padding: '12px 16px' }}>
                                                    <span style={{ fontSize: '0.72rem', fontWeight: 700, color: statusColor(v.status), background: `${statusColor(v.status)}18`, padding: '3px 10px', borderRadius: 10, border: `1px solid ${statusColor(v.status)}44` }}>
                                                        {statusLabel(v.status)}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '12px 16px', color: 'var(--muted)', fontFamily: 'monospace', fontSize: '0.8rem' }}>{v.ts}</td>
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Slider simulation */}
                            <div style={{ padding: '1.5rem', borderTop: '1px solid rgba(0,229,255,0.08)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Temperature Simulator (VES-SIM)</span>
                                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: sliderColor, fontFamily: 'monospace', textShadow: `0 0 12px ${sliderColor}88` }}>{sliderTemp.toFixed(1)}°C</span>
                                </div>
                                <input type="range" min={-2} max={12} step={0.1} value={sliderTemp}
                                    onChange={e => setSliderTemp(parseFloat(e.target.value))}
                                    style={{ width: '100%', accentColor: sliderColor, cursor: 'pointer', height: 4 }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                                    <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)' }}>−2°C</span>
                                    <div style={{ textAlign: 'center' }}>
                                        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: sliderColor, background: `${sliderColor}15`, padding: '3px 12px', borderRadius: 10 }}>
                                            {statusLabel(tempStatus)} — {tempStatus === 'safe' ? 'No action required' : tempStatus === 'warning' ? 'AI agent monitoring' : 'Alert dispatched!'}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.25)' }}>12°C</span>
                                </div>
                                {tempStatus !== 'safe' && (
                                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                                        style={{ marginTop: 12, padding: '10px 14px', background: `${sliderColor}10`, border: `1px solid ${sliderColor}33`, borderRadius: 10, fontSize: '0.78rem', color: sliderColor, display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <AlertTriangle size={13} />
                                        Prediction impact: {tempStatus === 'warning' ? '+12% spoilage probability in next 4h' : '+68% spoilage probability — immediate action required'}
                                    </motion.div>
                                )}
                            </div>
                        </GlassCard>
                    </motion.div>

                    {/* Log terminal */}
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
                        <GlassCard style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                            <div style={{ padding: '1.1rem 1.5rem', borderBottom: '1px solid rgba(0,229,255,0.1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    {['#EF4444', '#F59E0B', '#10B981'].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />)}
                                </div>
                                <span style={{ fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--muted)', marginLeft: 8 }}>ai_agent — cold_chain.log</span>
                            </div>
                            <div ref={logRef} style={{ flex: 1, overflowY: 'auto', padding: '1rem 1.25rem', fontFamily: 'monospace', fontSize: '0.8rem', lineHeight: 1.8, background: 'rgba(5,8,18,0.55)', maxHeight: 440 }}>
                                {logs.map((l, i) => (
                                    <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}
                                        style={{ display: 'flex', gap: 8, marginBottom: 2 }}>
                                        <span style={{ color: 'rgba(0,229,255,0.45)', flexShrink: 0 }}>[{l.ts}]</span>
                                        <span style={{ color: logColor(l.type), flexShrink: 0 }}>{logPrefix(l.type)}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.55)', flexShrink: 0 }}>{l.vessel}</span>
                                        <span style={{ color: 'rgba(255,255,255,0.75)' }}>│ {l.msg}</span>
                                    </motion.div>
                                ))}
                                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                                    <span style={{ color: 'rgba(0,229,255,0.45)' }}>█</span>
                                    <motion.span animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.1, repeat: Infinity }} style={{ color: 'rgba(0,229,255,0.6)' }}>_</motion.span>
                                </div>
                            </div>
                        </GlassCard>
                    </motion.div>
                </div>
            </Section>

            {/* ─── TECH STACK ──────────────────────────────────────── */}
            <Section style={{ background: 'rgba(124,58,237,0.03)', borderTop: '1px solid rgba(124,58,237,0.08)' }}>
                <SectionLabel><Cpu size={13} />  Architecture</SectionLabel>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.75rem', color: '#fff' }}>
                    Technical Stack
                </motion.h2>
                <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                    style={{ color: 'var(--muted)', marginBottom: '3rem', maxWidth: 520 }}>
                    Production-grade architecture — each layer is independently scalable and battle-tested.
                </motion.p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                    {techStack.map((s, i) => (
                        <motion.div key={s.label} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}>
                            <GlassCard style={{ padding: '1.5rem' }} hoverGlow={s.color}>
                                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${s.color}14`, border: `1px solid ${s.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                    <s.icon size={20} color={s.color} />
                                </div>
                                <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{s.label}</div>
                                <div style={{ fontWeight: 700, color: '#fff', fontSize: '0.95rem' }}>{s.tech}</div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* ─── ROADMAP ─────────────────────────────────────────── */}
            <Section>
                <SectionLabel><GitBranch size={13} />  Vision 2025–2026</SectionLabel>
                <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                    style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', fontFamily: 'var(--font-display)', fontWeight: 700, marginBottom: '0.75rem', color: '#fff' }}>
                    Future Capabilities
                </motion.h2>
                <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                    style={{ color: 'var(--muted)', marginBottom: '3rem', maxWidth: 520 }}>
                    The intelligence layer is just starting. Here's what's being built next.
                </motion.p>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
                    {roadmapItems.map((item, i) => (
                        <motion.div key={item.title} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}>
                            <GlassCard style={{ padding: '2rem', height: '100%' }} hoverGlow={item.color}>
                                <div style={{ width: 48, height: 48, borderRadius: 14, background: `${item.color}14`, border: `1px solid ${item.color}33`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                                    <item.icon size={22} color={item.color} />
                                </div>
                                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#fff', marginBottom: '0.6rem', fontFamily: 'var(--font-display)' }}>{item.title}</h3>
                                <p style={{ fontSize: '0.88rem', color: 'var(--muted)', lineHeight: 1.65 }}>{item.desc}</p>
                                <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: 6, color: item.color, fontSize: '0.8rem', fontWeight: 600 }}>
                                    In Development <ChevronRight size={14} />
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </div>
            </Section>

            {/* ─── CTA FOOTER ───────────────────────────────────────── */}
            <section style={{ padding: '5rem 0', background: 'linear-gradient(180deg, transparent 0%, rgba(0,229,255,0.04) 50%, rgba(124,58,237,0.04) 100%)', borderTop: '1px solid rgba(0,229,255,0.08)', textAlign: 'center' }}>
                <div className="container">
                    <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
                        style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', fontFamily: 'var(--font-display)', fontWeight: 800, color: '#fff', marginBottom: '1rem' }}>
                        Ready to deploy intelligence?
                    </motion.h2>
                    <motion.p variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}
                        style={{ color: 'var(--muted)', fontSize: '1rem', marginBottom: '2.5rem' }}>
                        Access the live dashboard and see this in action on real fleet data.
                    </motion.p>
                    <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={2}
                        style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.85rem 2rem', background: 'linear-gradient(135deg, #00E5FF, #7C3AED)', borderRadius: 12, color: '#fff', fontWeight: 700, textDecoration: 'none', fontSize: '0.95rem', boxShadow: '0 0 30px rgba(0,229,255,0.25)' }}>
                            Open Dashboard <ArrowRight size={16} />
                        </Link>
                        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '0.85rem 2rem', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12, color: '#fff', fontWeight: 600, textDecoration: 'none', fontSize: '0.95rem' }}>
                            View Platform Overview
                        </Link>
                    </motion.div>
                </div>
            </section>

            <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 8px var(--accent); }
          50% { opacity: 0.5; box-shadow: 0 0 4px var(--accent); }
        }
        input[type=range]::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; }
        input[type=range]::-webkit-slider-thumb { width: 16px; height: 16px; border-radius: 50%; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: rgba(0,0,0,0.2); }
        ::-webkit-scrollbar-thumb { background: rgba(0,229,255,0.25); border-radius: 4px; }
      `}</style>
        </div>
    );
}
