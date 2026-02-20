import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Send, Clock, CheckCircle2, XCircle, AlertCircle, RefreshCw, Smartphone, ListFilter } from "lucide-react";
import { getAllNotifications, createNotification } from "../api/notificationsApi.js";
import "../styles/logs.css";

function formatDateTime(dateString) {
    if (!dateString) return "N/A";
    try {
        return new Date(dateString).toLocaleString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    } catch {
        return "Invalid date";
    }
}

export default function NotificationsPage() {
    const { token } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Form state
    const [form, setForm] = useState({
        phone_number: "",
        message_type: "",
        message_body: "",
        status: "sent",
    });

    useEffect(() => {
        loadNotifications();
    }, []);

    async function loadNotifications() {
        setLoading(true);
        setError("");
        try {
            const data = await getAllNotifications(token);
            setNotifications(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load notifications.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreate(e) {
        e.preventDefault();
        try {
            await createNotification(form, token);
            setForm({
                phone_number: "",
                message_type: "",
                message_body: "",
                status: "sent",
            });
            loadNotifications();
        } catch (err) {
            console.error(err);
            alert("Failed to create notification");
        }
    }

    return (
        <div className="logs-page" style={{ padding: "0", minHeight: "calc(100vh - 64px)", background: "transparent", fontFamily: "'Inter', sans-serif" }}>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: "2rem", maxWidth: "1200px", margin: "0 auto 2rem auto", display: 'flex', alignItems: 'center', gap: '12px' }}
            >
                <div style={{ background: 'var(--accent)', padding: '12px', borderRadius: '12px', color: 'var(--bg-dark)' }}>
                    <Bell size={28} />
                </div>
                <div>
                    <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-on-dark)", marginBottom: "0.2rem" }}>
                        Notifications Center
                    </h2>
                    <p style={{ color: "var(--muted)", margin: 0 }}>
                        Send alerts and comprehensive message logs
                    </p>
                </div>
            </motion.div>

            <div style={{ maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", alignItems: "start" }}>
                {/* LEFT COLUMN: Send Notification Form */}
                <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    style={{ borderRadius: "16px", padding: "2rem" }}
                >
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Send size={18} /> Send New Notification
                    </h3>
                    <form onSubmit={handleCreate}>
                        <div style={{ marginBottom: "1.25rem" }}>
                            <label style={{ display: "block", fontWeight: 600, color: "var(--muted)", marginBottom: "0.5rem", fontSize: "0.9rem" }}>Phone Number <span style={{ color: "var(--error)" }}>*</span></label>
                            <div style={{ position: 'relative' }}>
                                <div style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--muted)' }}><Smartphone size={18} /></div>
                                <input
                                    style={{ width: "100%", padding: "12px 12px 12px 40px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s ease" }}
                                    required
                                    value={form.phone_number}
                                    onChange={(e) => setForm({ ...form, phone_number: e.target.value })}
                                    placeholder="+1 234 567 8900"
                                />
                            </div>
                        </div>

                        <div style={{ marginBottom: "1.25rem" }}>
                            <label style={{ display: "block", fontWeight: 600, color: "var(--muted)", marginBottom: "0.5rem", fontSize: "0.9rem" }}>Message Type <span style={{ color: "var(--error)" }}>*</span></label>
                            <input
                                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s ease" }}
                                required
                                value={form.message_type}
                                onChange={(e) => setForm({ ...form, message_type: e.target.value })}
                                placeholder="e.g. Alert, Reminder, Info"
                            />
                        </div>

                        <div style={{ marginBottom: "1.25rem" }}>
                            <label style={{ display: "block", fontWeight: 600, color: "var(--muted)", marginBottom: "0.5rem", fontSize: "0.9rem" }}>Message Body <span style={{ color: "var(--error)" }}>*</span></label>
                            <textarea
                                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s ease", minHeight: "100px", resize: "vertical" }}
                                required
                                value={form.message_body}
                                onChange={(e) => setForm({ ...form, message_body: e.target.value })}
                                placeholder="Type your message here..."
                            />
                        </div>

                        <div style={{ marginBottom: "1.5rem" }}>
                            <label style={{ display: "block", fontWeight: 600, color: "var(--muted)", marginBottom: "0.5rem", fontSize: "0.9rem" }}>Status <span style={{ color: "var(--error)" }}>*</span></label>
                            <select
                                style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s ease", cursor: 'pointer' }}
                                value={form.status}
                                onChange={(e) => setForm({ ...form, status: e.target.value })}
                            >
                                <option value="sent">Sent</option>
                                <option value="failed">Failed</option>
                                <option value="pending">Pending</option>
                            </select>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            type="submit"
                            style={{ width: "100%", padding: "12px", background: "var(--accent)", color: "var(--bg-dark)", border: "none", borderRadius: "8px", fontSize: "1rem", fontWeight: 700, cursor: "pointer", marginTop: "1rem", transition: "background 0.2s", display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                        >
                            <Send size={18} /> Send Notification
                        </motion.button>
                    </form>
                </motion.div>

                {/* RIGHT COLUMN: Notification History List */}
                <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    style={{ borderRadius: "16px", padding: "2rem", maxHeight: "600px", overflowY: "auto", display: 'flex', flexDirection: 'column' }}
                >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", position: 'sticky', top: 0, background: 'rgba(5, 15, 25, 0.8)', backdropFilter: 'blur(10px)', paddingBottom: '1rem', zIndex: 10 }}>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ListFilter size={18} /> Recent Activity
                        </h3>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={loadNotifications}
                            disabled={loading}
                            style={{
                                background: "rgba(0,0,0,0.2)",
                                border: "1px solid var(--glass-border)",
                                padding: "6px 12px",
                                borderRadius: "8px",
                                color: "var(--text-on-dark)",
                                cursor: loading ? "not-allowed" : "pointer",
                                fontSize: "0.85rem",
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                opacity: loading ? 0.7 : 1
                            }}
                        >
                            <RefreshCw size={14} className={loading ? "spin" : ""} /> Refresh
                        </motion.button>
                    </div>

                    <div style={{ flex: 1, position: 'relative' }}>
                        <AnimatePresence mode="wait">
                            {loading ? (
                                <motion.div
                                    key="loading"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{ color: "var(--muted)", textAlign: "center", padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}
                                >
                                    <RefreshCw size={24} className="spin" color="var(--accent)" />
                                    Loading history...
                                </motion.div>
                            ) : error ? (
                                <motion.div
                                    key="error"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{ color: "var(--error)", textAlign: "center", padding: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}
                                >
                                    <AlertCircle size={24} />
                                    {error}
                                </motion.div>
                            ) : notifications.length === 0 ? (
                                <motion.div
                                    key="empty"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{ color: "var(--muted)", textAlign: "center", padding: "2rem", display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}
                                >
                                    <Bell size={24} style={{ opacity: 0.5 }} />
                                    No notifications found.
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="list"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    style={{ display: "flex", flexDirection: "column", gap: "12px" }}
                                >
                                    {notifications.map((notif, idx) => (
                                        <motion.div
                                            key={notif.id || Math.random()}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: idx * 0.05 }}
                                            whileHover={{ scale: 1.01, backgroundColor: 'rgba(0,0,0,0.3)' }}
                                            style={{ padding: "1.25rem", borderRadius: '12px', border: "1px solid var(--glass-border)", background: 'rgba(0,0,0,0.2)', transition: 'background 0.2s' }}
                                        >
                                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                                                <span style={{ fontWeight: 600, color: "var(--accent)", display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                    {notif.message_type === 'Alert' ? <AlertCircle size={14} color="var(--error)" /> : <Bell size={14} />}
                                                    {notif.message_type}
                                                </span>
                                                <span style={{ fontSize: "0.8rem", color: "var(--muted)", display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Clock size={12} /> {formatDateTime(notif.created_at)}
                                                </span>
                                            </div>
                                            <p style={{ fontSize: "0.95rem", color: "var(--text-on-dark)", margin: "0.5rem 0", lineHeight: 1.5 }}>
                                                {notif.message_body}
                                            </p>
                                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                                                <span style={{ fontSize: "0.85rem", color: "var(--muted)", display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <Smartphone size={14} /> {notif.phone_number}
                                                </span>
                                                <span style={{
                                                    fontSize: "0.75rem",
                                                    padding: "4px 10px",
                                                    borderRadius: "20px",
                                                    background: notif.status === 'failed' ? 'rgba(255,107,107,0.1)' : notif.status === 'pending' ? 'rgba(255,193,7,0.1)' : 'rgba(0, 194, 209, 0.1)',
                                                    color: notif.status === 'failed' ? 'var(--error)' : notif.status === 'pending' ? '#FFC107' : 'var(--success)',
                                                    border: `1px solid ${notif.status === 'failed' ? 'rgba(255,107,107,0.3)' : notif.status === 'pending' ? 'rgba(255,193,7,0.3)' : 'rgba(0, 194, 209, 0.3)'}`,
                                                    fontWeight: 600,
                                                    textTransform: "capitalize",
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '4px'
                                                }}>
                                                    {notif.status === 'failed' ? <XCircle size={12} /> : notif.status === 'pending' ? <Clock size={12} /> : <CheckCircle2 size={12} />}
                                                    {notif.status}
                                                </span>
                                            </div>
                                        </motion.div>
                                    ))}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
