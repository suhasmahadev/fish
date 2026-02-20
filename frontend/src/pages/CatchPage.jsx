import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { motion } from "framer-motion";
import { Package, Plus } from "lucide-react";
import {
    getAllCatchBatches,
    createCatchBatch,
    updateCatchStatus,
} from "../api/catchApi.js";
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

export default function CatchPage() {
    const { token } = useAuth();
    const [catchBatches, setCatchBatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({
        vessel_id: "",
        species_id: "",
        catch_weight_kg: "",
        catch_time: "",
        landing_port: "",
        ice_applied_time: "",
        quality_grade: "",
        current_status: "stored",
    });

    useEffect(() => {
        loadCatchBatches();
    }, [filter]);

    async function loadCatchBatches() {
        setLoading(true);
        setError("");
        try {
            const data = await getAllCatchBatches(token, filter || null);
            setCatchBatches(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load catch batches.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreate(e) {
        e.preventDefault();
        try {
            await createCatchBatch(
                {
                    vessel_id: form.vessel_id,
                    species_id: form.species_id,
                    catch_weight_kg: parseFloat(form.catch_weight_kg),
                    catch_time: new Date(form.catch_time).toISOString(),
                    landing_port: form.landing_port,
                    ice_applied_time: form.ice_applied_time
                        ? new Date(form.ice_applied_time).toISOString()
                        : null,
                    quality_grade: form.quality_grade || null,
                    current_status: form.current_status,
                },
                token
            );
            setShowForm(false);
            setForm({
                vessel_id: "",
                species_id: "",
                catch_weight_kg: "",
                catch_time: "",
                landing_port: "",
                ice_applied_time: "",
                quality_grade: "",
                current_status: "stored",
            });
            loadCatchBatches();
        } catch (err) {
            console.error(err);
            alert("Failed to create catch batch");
        }
    }

    async function handleUpdateStatus(batchId, newStatus) {
        try {
            await updateCatchStatus(batchId, newStatus, token);
            loadCatchBatches();
        } catch (err) {
            console.error(err);
            alert("Failed to update status");
        }
    }

    return (
        <div className="logs-page" style={{ padding: "0" }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginBottom: "2rem", display: 'flex', alignItems: 'center', gap: '12px' }}
                >
                    <div style={{ background: 'var(--accent)', padding: '12px', borderRadius: '12px', color: 'var(--bg-dark)' }}>
                        <Package size={28} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-on-dark)", marginBottom: "0.2rem" }}>
                            Catch Batches
                        </h2>
                        <p style={{ color: "var(--muted)", margin: 0 }}>
                            Log new catches, monitor status, and track quality
                        </p>
                    </div>
                </motion.div>

                {/* Main Form Card */}
                <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{
                        borderRadius: "16px",
                        padding: "2rem",
                        marginBottom: "3rem"
                    }}>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Plus size={18} /> Log New Catch Batch
                    </h3>

                    <form onSubmit={handleCreate}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(250px, 1fr) minmax(250px, 1fr)', gap: '20px' }}>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Vessel ID <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={form.vessel_id}
                                    onChange={(e) => setForm({ ...form, vessel_id: e.target.value })}
                                    placeholder="UUID of vessel"
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Species ID <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={form.species_id}
                                    onChange={(e) => setForm({ ...form, species_id: e.target.value })}
                                    placeholder="UUID of species"
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Catch Weight (kg) <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    value={form.catch_weight_kg}
                                    onChange={(e) => setForm({ ...form, catch_weight_kg: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Catch Time <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="datetime-local"
                                    required
                                    value={form.catch_time}
                                    onChange={(e) => setForm({ ...form, catch_time: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Landing Port <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={form.landing_port}
                                    onChange={(e) => setForm({ ...form, landing_port: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Ice Applied Time
                                </label>
                                <input
                                    type="datetime-local"
                                    value={form.ice_applied_time}
                                    onChange={(e) => setForm({ ...form, ice_applied_time: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Quality Grade
                                </label>
                                <input
                                    value={form.quality_grade}
                                    onChange={(e) => setForm({ ...form, quality_grade: e.target.value })}
                                    placeholder="e.g. A, B, C"
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Current Status <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <select
                                    value={form.current_status}
                                    onChange={(e) => setForm({ ...form, current_status: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                >
                                    <option value="stored" style={{ background: 'var(--bg-dark)' }}>Stored</option>
                                    <option value="auctioned" style={{ background: 'var(--bg-dark)' }}>Auctioned</option>
                                    <option value="transported" style={{ background: 'var(--bg-dark)' }}>Transported</option>
                                    <option value="spoiled" style={{ background: 'var(--bg-dark)' }}>Spoiled</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ marginTop: "2rem" }}>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="glow-edge"
                                style={{
                                    width: "100%",
                                    background: "var(--accent)",
                                    color: "var(--bg-dark)",
                                    padding: "14px",
                                    borderRadius: "10px",
                                    fontWeight: 700,
                                    fontSize: "1rem",
                                    border: "none",
                                    cursor: "pointer",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <i className="fa-solid fa-fish-fins" /> Record Catch
                            </motion.button>
                        </div>
                    </form>
                    {/* Note Box */}
                    <div style={{
                        marginTop: "1.5rem",
                        padding: "1rem",
                        background: "rgba(0, 194, 209, 0.05)",
                        borderRadius: "8px",
                        border: "1px solid var(--glass-border)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px"
                    }}>
                        <div style={{ color: "var(--accent)", marginTop: "2px" }}><i className="fa-regular fa-lightbulb"></i></div>
                        <p style={{ fontSize: "0.85rem", color: "var(--muted)", lineHeight: 1.5, margin: 0 }}>
                            <strong>Tip:</strong> Recording the exact time ice was applied improves the accuracy of ML spoilage predictions.
                        </p>
                    </div>
                </motion.div>

                {/* Filter Section */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-on-dark)" }}>Recent Batches</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>Filter:</span>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            style={{ padding: "8px 12px", borderRadius: "8px", border: "1px solid var(--glass-border)", background: "rgba(0,0,0,0.2)", fontSize: "0.9rem", color: 'var(--text-on-dark)' }}
                        >
                            <option value="" style={{ background: 'var(--bg-dark)' }}>All Statuses</option>
                            <option value="stored" style={{ background: 'var(--bg-dark)' }}>Stored</option>
                            <option value="auctioned" style={{ background: 'var(--bg-dark)' }}>Auctioned</option>
                            <option value="transported" style={{ background: 'var(--bg-dark)' }}>Transported</option>
                            <option value="spoiled" style={{ background: 'var(--bg-dark)' }}>Spoiled</option>
                        </select>
                    </div>
                </div>

                {loading && <p style={{ color: 'var(--accent)' }}>Loading node status...</p>}
                {error && <p style={{ color: 'var(--error)' }}>{error}</p>}

                <div className="log-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', perspective: '1000px' }}>
                    {catchBatches.length === 0 ? (
                        <p style={{ color: "var(--muted)" }}>No catch batches found.</p>
                    ) : (
                        catchBatches.map((batch, idx) => (
                            <motion.div
                                key={batch.id}
                                className="glass-panel"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05 }}
                                whileHover={{ scale: 1.02, rotateX: 2, rotateY: -2 }}
                                style={{
                                    padding: "20px",
                                    borderRadius: "12px",
                                    transformStyle: 'preserve-3d'
                                }}
                            >
                                <div style={{ transform: 'translateZ(20px)' }}>
                                    <h3 style={{ margin: "0 0 10px 0", color: "var(--accent)", fontSize: '1.1rem' }}>Batch #{String(batch.id).slice(0, 6)}</h3>
                                    <div style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <p><strong>Weight:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{batch.catch_weight_kg} kg</span></p>
                                        <p><strong>Port:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{batch.landing_port}</span></p>
                                        <p><strong>Time:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{formatDateTime(batch.catch_time)}</span></p>
                                        <div style={{ marginTop: '5px' }}>
                                            <span style={{
                                                padding: '4px 8px',
                                                borderRadius: '4px',
                                                background: batch.current_status === 'spoiled' ? 'rgba(255,107,107,0.1)' : 'rgba(0,194,209,0.1)',
                                                color: batch.current_status === 'spoiled' ? 'var(--error)' : 'var(--success)',
                                                fontWeight: 600,
                                                fontSize: '0.8rem',
                                                textTransform: 'uppercase',
                                                border: `1px solid ${batch.current_status === 'spoiled' ? 'rgba(255,107,107,0.3)' : 'rgba(0,194,209,0.3)'}`
                                            }}>
                                                {batch.current_status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px solid var(--glass-border)", transform: 'translateZ(20px)' }}>
                                    <select
                                        onChange={(e) => handleUpdateStatus(batch.id, e.target.value)}
                                        value={batch.current_status}
                                        style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: 'var(--accent)' }}
                                    >
                                        <option value="stored" style={{ background: 'var(--bg-dark)' }}>Stored</option>
                                        <option value="auctioned" style={{ background: 'var(--bg-dark)' }}>Auctioned</option>
                                        <option value="transported" style={{ background: 'var(--bg-dark)' }}>Transported</option>
                                        <option value="spoiled" style={{ background: 'var(--bg-dark)' }}>Spoiled</option>
                                    </select>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
