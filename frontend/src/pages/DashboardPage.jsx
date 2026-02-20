import { useState } from "react";
import { useNavigate, useLocation, Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/logs.css";
import {
    Anchor,
    Fish,
    Package,
    Gavel,
    Warehouse,
    LineChart,
    Bell,
    Brain,
    ArrowRight,
    LayoutDashboard,
    LogOut
} from "lucide-react";

export default function DashboardPage() {
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const [agentQuery, setAgentQuery] = useState("");

    const handleAgentSubmit = (e) => {
        e.preventDefault();
        if (agentQuery.trim()) {
            navigate(`/chat?query=${encodeURIComponent(agentQuery)}`);
        }
    };

    const modules = [
        {
            title: "Dashboard",
            description: "Overview of all metrics and active modules",
            icon: LayoutDashboard,
            path: "/dashboard",
        },
        {
            title: "Vessels",
            description: "Manage fishing vessels, registrations, and owner information",
            icon: Anchor,
            path: "/dashboard/vessels",
        },
        {
            title: "Species",
            description: "Track fish species, categories, and storage requirements",
            icon: Fish,
            path: "/dashboard/species",
        },
        {
            title: "Catch Batches",
            description: "Monitor catch batches, weights, and quality grades",
            icon: Package,
            path: "/dashboard/catch",
        },
        {
            title: "Auctions",
            description: "Manage auctions, bids, and pricing strategies",
            icon: Gavel,
            path: "/dashboard/auctions",
        },
        {
            title: "Storage",
            description: "Track storage units, capacity, and temperature logs",
            icon: Warehouse,
            path: "/dashboard/storage",
        },
        {
            title: "Analytics",
            description: "Spoilage prediction and price recommendations",
            icon: LineChart,
            path: "/dashboard/analytics",
        },
        {
            title: "Notifications",
            description: "Send and manage SMS notifications",
            icon: Bell,
            path: "/dashboard/notifications",
        },
        {
            title: "Intelligence Node",
            description: "Chat with the agent for orchestration and execution planning",
            icon: Brain,
            path: "/chat",
        },
    ];

    // Filter out Dashboard item for the Grid view (keep others)
    const searchTerm = searchParams.get("q")?.toLowerCase() || "";

    const gridModules = modules.filter(m => {
        const matchesType = m.path !== "/dashboard";
        const matchesSearch = m.title.toLowerCase().includes(searchTerm) ||
            m.description.toLowerCase().includes(searchTerm);
        return matchesType && matchesSearch;
    });

    return (
        <div style={{ height: '100%' }}>

            {/* Agent Input Capsule */}
            <motion.div
                className="glass-panel"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                    borderRadius: "16px",
                    padding: "24px",
                    marginBottom: "3rem",
                    position: 'relative',
                    overflow: 'hidden'
                }}
            >
                {/* Decorative background element */}
                <div style={{
                    position: 'absolute',
                    top: '-50%',
                    right: '-10%',
                    width: '300px',
                    height: '300px',
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0,245,212,0.15) 0%, transparent 70%)',
                    pointerEvents: 'none'
                }} />

                <form onSubmit={handleAgentSubmit}>
                    <label
                        htmlFor="agent-query"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            color: "var(--accent)",
                            fontWeight: "600",
                            marginBottom: "12px",
                            fontSize: "1.1rem"
                        }}
                    >
                        <Brain size={20} />
                        Consult orchestration node
                    </label>
                    <div style={{ display: "flex", gap: "12px" }}>
                        <input
                            id="agent-query"
                            type="text"
                            value={agentQuery}
                            onChange={(e) => setAgentQuery(e.target.value)}
                            placeholder="e.g., Should I store or auction batch 12?"
                            style={{
                                flex: 1,
                                padding: "16px 24px",
                                borderRadius: "12px",
                                border: "1px solid var(--glass-border)",
                                fontSize: "16px",
                                outline: "none",
                                background: "rgba(0,0,0,0.3)",
                                color: "var(--text-on-dark)",
                                boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)"
                            }}
                        />
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            className="glow-edge"
                            type="submit"
                            style={{
                                background: "var(--accent)",
                                color: "var(--bg-dark)",
                                padding: "0 32px",
                                fontSize: "1rem",
                                borderRadius: "12px",
                                fontWeight: 700,
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            Execute
                        </motion.button>
                    </div>
                </form>
            </motion.div>

            {/* Module Cards Grid */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '24px',
                perspective: '1000px'
            }}>
                {gridModules.map((module, idx) => (
                    <motion.div
                        key={module.path}
                        className="glass-panel"
                        onClick={() => navigate(module.path)}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        whileHover={{
                            scale: 1.02,
                            rotateX: 2,
                            rotateY: -2,
                            boxShadow: '0 20px 40px rgba(0, 194, 209, 0.3)'
                        }}
                        style={{
                            borderRadius: '16px',
                            padding: '24px',
                            cursor: 'pointer',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            minHeight: '220px',
                            position: 'relative',
                            overflow: 'hidden',
                            transformStyle: 'preserve-3d'
                        }}
                    >
                        {/* Hover flare */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                            style={{
                                position: 'absolute',
                                inset: 0,
                                background: 'radial-gradient(circle at center, rgba(0,245,212,0.1) 0%, transparent 70%)',
                                pointerEvents: 'none'
                            }}
                        />

                        <div style={{ transform: 'translateZ(20px)' }}>
                            <div style={{
                                width: '48px',
                                height: '48px',
                                background: 'rgba(0, 194, 209, 0.15)',
                                border: '1px solid var(--glass-border)',
                                borderRadius: '12px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '1.5rem',
                                color: 'var(--muted)'
                            }}>
                                <module.icon size={24} strokeWidth={1.5} />
                            </div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.75rem', color: 'var(--accent)' }}>{module.title}</h3>
                            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5, marginBottom: '2rem' }}>
                                {module.description}
                            </p>
                        </div>

                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            letterSpacing: '1px',
                            color: 'var(--muted)',
                            textTransform: 'uppercase',
                            transform: 'translateZ(30px)'
                        }}>
                            ACCESS NODE <ArrowRight size={14} />
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
