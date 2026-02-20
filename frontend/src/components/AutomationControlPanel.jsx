import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Activity, Server, AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { BASE_URL } from '../api/apiClient';

export default function AutomationControlPanel() {
    const [statusData, setStatusData] = useState(null);
    const [lastScan, setLastScan] = useState(Date.now());
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await fetch(`${BASE_URL}/orchestrate/status`);
                if (res.ok) {
                    const data = await res.json();
                    setStatusData(data);
                    setLastScan(Date.now());
                    setError(false);
                } else {
                    setError(true);
                }
            } catch (err) {
                setError(true);
            }
        };

        fetchStatus();
        const interval = setInterval(fetchStatus, 5000); // Polling every 5s for real-time vibe
        return () => clearInterval(interval);
    }, []);

    const isRunning = statusData?.status === "RUNNING";

    return (
        <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel"
            style={{
                position: 'fixed',
                bottom: '24px',
                right: '24px',
                width: '320px',
                padding: '16px',
                borderRadius: '16px',
                zIndex: 50
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <h4 style={{ margin: 0, color: 'var(--text-on-dark)', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Server size={16} color="var(--accent)" />
                    Orchestration Health
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                        style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: isRunning ? 'var(--success)' : 'var(--warning)'
                        }}
                    />
                    <span style={{ fontSize: '0.75rem', color: isRunning ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                        {isRunning ? 'ACTIVE' : 'IDLE'}
                    </span>
                </div>
            </div>

            <div style={{
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '8px',
                padding: '12px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#ccc' }}>
                    <span>Active Jobs:</span>
                    <span style={{ color: '#fff', fontWeight: 600 }}>{statusData?.active_jobs || 0}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#ccc' }}>
                    <span>Last Scan:</span>
                    <span style={{ color: '#fff' }}>{new Date(lastScan).toLocaleTimeString()}</span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#ccc' }}>
                    <span>API Connection:</span>
                    {error ? (
                        <span style={{ color: 'var(--error)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <AlertTriangle size={12} /> Failed
                        </span>
                    ) : (
                        <span style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <ShieldCheck size={12} /> Secure
                        </span>
                    )}
                </div>
            </div>

            <button style={{
                marginTop: '12px',
                width: '100%',
                background: 'transparent',
                border: '1px solid var(--accent)',
                color: 'var(--accent)',
                padding: '6px',
                borderRadius: '8px',
                fontSize: '0.75rem',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
            }}
                onClick={() => fetch(`${BASE_URL}/orchestrate/full-system-scan`, { method: 'POST' })}
                className="glow-edge"
            >
                <Zap size={12} />
                Force System Scan
            </button>
        </motion.div>
    );
}
