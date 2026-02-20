import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { motion } from "framer-motion";
import { Warehouse, Plus, ThermometerSun, Clock } from "lucide-react";
import {
    getAllStorageUnits,
    createStorageUnit,
    logTemperature,
    getTemperatureLogs,
} from "../api/storageApi.js";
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

export default function StoragePage() {
    const { token } = useAuth();
    const [storageUnits, setStorageUnits] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showStorageForm, setShowStorageForm] = useState(false);
    const [showTempForm, setShowTempForm] = useState(false);
    const [selectedStorageLogs, setSelectedStorageLogs] = useState(null);

    const [storageForm, setStorageForm] = useState({
        location: "",
        max_capacity_kg: "",
        current_load_kg: "",
        current_temp: "",
    });

    const [tempForm, setTempForm] = useState({
        storage_unit_id: "",
        recorded_temp: "",
    });

    useEffect(() => {
        loadStorageUnits();
    }, []);

    async function loadStorageUnits() {
        setLoading(true);
        setError("");
        try {
            const data = await getAllStorageUnits(token);
            setStorageUnits(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load storage units.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateStorage(e) {
        e.preventDefault();
        try {
            await createStorageUnit(
                {
                    location: storageForm.location,
                    max_capacity_kg: parseFloat(storageForm.max_capacity_kg),
                    current_load_kg: parseFloat(storageForm.current_load_kg),
                    current_temp: parseFloat(storageForm.current_temp),
                },
                token
            );
            setShowStorageForm(false);
            setStorageForm({
                location: "",
                max_capacity_kg: "",
                current_load_kg: "",
                current_temp: "",
            });
            loadStorageUnits();
        } catch (err) {
            console.error(err);
            alert("Failed to create storage unit");
        }
    }

    async function handleLogTemp(e) {
        e.preventDefault();
        try {
            await logTemperature(
                {
                    storage_unit_id: tempForm.storage_unit_id,
                    recorded_temp: parseFloat(tempForm.recorded_temp),
                    timestamp: new Date().toISOString(),
                },
                token
            );
            setShowTempForm(false);
            setTempForm({
                storage_unit_id: "",
                recorded_temp: "",
            });
            alert("Temperature logged successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to log temperature");
        }
    }

    async function handleViewTempLogs(storageId) {
        try {
            const logs = await getTemperatureLogs(storageId, token);
            setSelectedStorageLogs({ storageId, logs });
        } catch (err) {
            console.error(err);
            alert("Failed to load temperature logs");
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
                        <Warehouse size={28} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-on-dark)", marginBottom: "0.2rem" }}>
                            Storage Management
                        </h2>
                        <p style={{ color: "var(--muted)", margin: 0 }}>
                            Track storage units, capacity, and temperature logs
                        </p>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 2fr) minmax(300px, 1fr)', gap: '24px', marginBottom: '3rem' }}>

                    {/* Add Storage Unit Card */}
                    <motion.div
                        className="glass-panel"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{
                            borderRadius: "16px",
                            padding: "2rem",
                        }}
                    >
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Plus size={18} /> Add Storage Unit
                        </h3>

                        <form onSubmit={handleCreateStorage}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Location <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        required
                                        value={storageForm.location}
                                        onChange={(e) => setStorageForm({ ...storageForm, location: e.target.value })}
                                        placeholder="e.g. Warehouse A, Portside"
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Max Capacity (kg) <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={storageForm.max_capacity_kg}
                                        onChange={(e) => setStorageForm({ ...storageForm, max_capacity_kg: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Current Load (kg) <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={storageForm.current_load_kg}
                                        onChange={(e) => setStorageForm({ ...storageForm, current_load_kg: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Current Temp (°C) <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={storageForm.current_temp}
                                        onChange={(e) => setStorageForm({ ...storageForm, current_temp: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                className="glow-edge"
                                style={{
                                    width: "100%",
                                    marginTop: "20px",
                                    background: "var(--accent)",
                                    color: "var(--bg-dark)",
                                    padding: "14px",
                                    borderRadius: "10px",
                                    fontWeight: 700,
                                    fontSize: "1rem",
                                    border: "none",
                                    cursor: "pointer"
                                }}
                            >
                                Create Unit
                            </motion.button>
                        </form>
                    </motion.div>

                    {/* Log Temperature Card */}
                    <motion.div
                        className="glass-panel"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{
                            borderRadius: "16px",
                            padding: "2rem",
                            background: "rgba(0, 194, 209, 0.05)"
                        }}
                    >
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ThermometerSun size={18} /> Quick Log Temp
                        </h3>
                        <form onSubmit={handleLogTemp}>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Storage Unit ID <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={tempForm.storage_unit_id}
                                    onChange={(e) => setTempForm({ ...tempForm, storage_unit_id: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    placeholder="UUID..."
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: "20px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Recorded Temp (°C) <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    value={tempForm.recorded_temp}
                                    onChange={(e) => setTempForm({ ...tempForm, recorded_temp: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                style={{
                                    width: "100%",
                                    background: "transparent",
                                    border: "1px solid var(--accent)",
                                    color: "var(--accent)",
                                    padding: "12px",
                                    borderRadius: "10px",
                                    fontWeight: 600,
                                    fontSize: "0.95rem",
                                    cursor: "pointer",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <ThermometerSun size={16} /> Log Temp
                            </motion.button>
                        </form>
                    </motion.div>
                </div>

                {/* List Section */}
                <div style={{ marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-on-dark)" }}>Active Units</h3>
                </div>

                {loading && <p style={{ color: 'var(--accent)' }}>Loading node status...</p>}
                {error && <p style={{ color: 'var(--error)' }}>{error}</p>}

                <div className="log-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px', perspective: '1000px' }}>
                    {storageUnits.length === 0 ? (
                        <p style={{ color: 'var(--muted)' }}>No storage units logged.</p>
                    ) : (
                        storageUnits.map((unit, idx) => (
                            <motion.div
                                key={unit.id}
                                className="glass-panel"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                whileHover={{ scale: 1.02, rotateX: 2, rotateY: -2 }}
                                style={{
                                    padding: "20px",
                                    borderRadius: "12px",
                                    transformStyle: 'preserve-3d'
                                }}
                            >
                                <div style={{ transform: 'translateZ(20px)' }}>
                                    <h3 style={{ margin: "0 0 10px 0", color: "var(--accent)", fontSize: '1.1rem' }}>{unit.location}</h3>
                                    <div style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <p><strong>Capacity:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{unit.current_load_kg} / {unit.max_capacity_kg} kg</span></p>
                                        <p><strong>Current Temp:</strong> <span style={{ color: unit.current_temp > -18 ? 'var(--error)' : 'var(--success)' }}>{unit.current_temp}°C</span></p>
                                    </div>
                                </div>
                                <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px solid var(--glass-border)", transform: 'translateZ(20px)' }}>
                                    <button
                                        onClick={() => handleViewTempLogs(unit.id)}
                                        style={{
                                            background: "rgba(0,0,0,0.3)",
                                            color: "var(--accent)",
                                            border: "1px solid var(--glass-border)",
                                            padding: "8px 12px",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            fontSize: "0.85rem",
                                            fontWeight: 500,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <Clock size={14} /> View Logs
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {selectedStorageLogs && (
                    <div style={{
                        position: 'fixed',
                        top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(11, 30, 45, 0.8)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000
                    }}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="glass-panel"
                            style={{
                                width: "500px",
                                borderRadius: "16px",
                                padding: "2rem",
                                border: '1px solid var(--accent)'
                            }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                                <h3 style={{ margin: 0, color: "var(--accent)", display: 'flex', alignItems: 'center', gap: '8px' }}><Clock size={20} /> Temperature Logs</h3>
                                <button onClick={() => setSelectedStorageLogs(null)} style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid var(--error)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--error)' }}>&times;</button>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--muted)', marginBottom: '1rem', fontFamily: 'monospace' }}>Unit ID: {selectedStorageLogs.storageId}</p>

                            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                {selectedStorageLogs.logs.length === 0 ? (
                                    <p style={{ color: 'var(--muted)' }}>No logs found.</p>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left' }}>
                                                <th style={{ padding: '8px', color: 'var(--muted)' }}>Temp (°C)</th>
                                                <th style={{ padding: '8px', color: 'var(--muted)' }}>Time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedStorageLogs.logs.map((log) => (
                                                <tr key={log.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
                                                    <td style={{ padding: '8px', fontWeight: 600, color: log.recorded_temp > -18 ? 'var(--error)' : 'var(--success)' }}>{log.recorded_temp}°C</td>
                                                    <td style={{ padding: '8px', color: 'rgba(255,255,255,0.7)' }}>{formatDateTime(log.timestamp)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </div>
        </div>
    );
}
