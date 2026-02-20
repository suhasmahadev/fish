import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, AlertCircle, Thermometer, BrainCircuit, Activity } from "lucide-react";
import {
    getSpoilageByBatch,
    evaluateSpoilage,
    recommendAuctionPrice,
} from "../api/analyticsApi.js";
import "../styles/logs.css";

export default function AnalyticsPage() {
    const { token } = useAuth();

    const [spoilageQuery, setSpoilageQuery] = useState("");
    const [spoilageResult, setSpoilageResult] = useState(null);

    const [evalForm, setEvalForm] = useState({
        catch_batch_id: "",
        avg_temperature: "",
        hours_since_catch: "",
    });
    const [evalResult, setEvalResult] = useState(null);

    const [priceForm, setPriceForm] = useState({
        species_name: "",
        catch_weight_kg: "",
        recent_avg_price: "",
        demand_index: "",
    });
    const [priceResult, setPriceResult] = useState(null);

    async function handleGetSpoilage() {
        try {
            const result = await getSpoilageByBatch(spoilageQuery, token);
            setSpoilageResult(result);
        } catch (err) {
            console.error(err);
            setSpoilageResult({ error: err.message });
        }
    }

    async function handleEvaluateSpoilage(e) {
        e.preventDefault();
        try {
            const result = await evaluateSpoilage(
                {
                    catch_batch_id: parseInt(evalForm.catch_batch_id),
                    hours_since_catch: parseFloat(evalForm.hours_since_catch),
                    hours_before_ice: 2,
                    avg_storage_temp: parseFloat(evalForm.avg_temperature),
                    temp_variance: 1.5,
                    species_shelf_life: 48,
                    weight_kg: 500,
                },
                token
            );
            setEvalResult(result);
        } catch (err) {
            console.error(err);
            setEvalResult({ error: err.message });
        }
    }

    async function handleRecommendPrice(e) {
        e.preventDefault();
        try {
            const result = await recommendAuctionPrice(
                {
                    species_name: priceForm.species_name,
                    catch_weight_kg: parseFloat(priceForm.catch_weight_kg),
                    recent_avg_price: parseFloat(priceForm.recent_avg_price),
                    demand_index: parseFloat(priceForm.demand_index),
                },
                token
            );
            setPriceResult(result);
        } catch (err) {
            console.error(err);
            setPriceResult({ error: err.message });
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
                        <BarChart3 size={28} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-on-dark)", marginBottom: "0.2rem" }}>
                            Analytics Dashboard
                        </h2>
                        <p style={{ color: "var(--muted)", margin: 0 }}>
                            AI-driven insights for spoilage and pricing
                        </p>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) minmax(300px, 1fr)', gap: '24px' }}>

                    {/* Spoilage Prediction Card */}
                    <motion.div
                        className="glass-panel"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        style={{
                            borderRadius: "16px",
                            padding: "2rem",
                            gridColumn: 'span 2'
                        }}
                    >
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <Activity size={20} /> Spoilage Prediction by Batch
                        </h3>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                            <input
                                placeholder="Enter Catch Batch ID (UUID)"
                                value={spoilageQuery}
                                onChange={(e) => setSpoilageQuery(e.target.value)}
                                style={{
                                    flex: 1,
                                    padding: "12px",
                                    borderRadius: "8px",
                                    border: "1px solid var(--glass-border)",
                                    outline: "none",
                                    fontSize: "0.95rem",
                                    background: "rgba(0,0,0,0.2)",
                                    color: "var(--text-on-dark)"
                                }}
                            />
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleGetSpoilage}
                                className="glow-edge"
                                style={{
                                    background: "var(--accent)",
                                    color: "var(--bg-dark)",
                                    padding: "12px 20px",
                                    borderRadius: "8px",
                                    border: "none",
                                    fontWeight: 700,
                                    cursor: "pointer"
                                }}
                            >
                                Analyze
                            </motion.button>
                        </div>
                        {spoilageResult && (
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                style={{
                                    marginTop: "20px",
                                    padding: "20px",
                                    background: spoilageResult.error ? "rgba(255,107,107,0.1)" : "rgba(0,194,209,0.1)",
                                    borderRadius: "12px",
                                    border: spoilageResult.error ? "1px solid rgba(255,107,107,0.3)" : "1px solid rgba(0,194,209,0.3)"
                                }}
                            >
                                {spoilageResult.error ? (
                                    <p style={{ color: "var(--error)", margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <AlertCircle size={16} /> Error: {spoilageResult.error}
                                    </p>
                                ) : (
                                    <>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <strong style={{ color: 'var(--muted)' }}>Risk Level:</strong>
                                            <span style={{ fontWeight: 700, color: spoilageResult.predicted_risk === 'High' ? 'var(--error)' : 'var(--success)' }}>
                                                {spoilageResult.predicted_risk}
                                            </span>
                                        </div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                            <strong style={{ color: 'var(--muted)' }}>Confidence:</strong>
                                            <span style={{ color: 'var(--text-on-dark)' }}>{(spoilageResult.confidence_score * 100).toFixed(1)}%</span>
                                        </div>
                                        <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                            <strong style={{ color: 'var(--accent)' }}>Recommendation:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{spoilageResult.recommended_action}</span>
                                        </div>
                                    </>
                                )}
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Evaluate Spoilage (ML) Card */}
                    <motion.div
                        className="glass-panel"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        style={{
                            borderRadius: "16px",
                            padding: "2rem",
                        }}
                    >
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <BrainCircuit size={18} /> Evaluate New Data
                        </h3>
                        <form onSubmit={handleEvaluateSpoilage}>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Batch ID <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={evalForm.catch_batch_id}
                                    onChange={(e) => setEvalForm({ ...evalForm, catch_batch_id: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Avg Temp (°C)
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <div style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--muted)' }}><Thermometer size={16} /></div>
                                        <input
                                            type="number"
                                            step="0.1"
                                            required
                                            value={evalForm.avg_temperature}
                                            onChange={(e) => setEvalForm({ ...evalForm, avg_temperature: e.target.value })}
                                            style={{ width: "100%", padding: "12px 12px 12px 34px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                        />
                                    </div>
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Hours Since Catch
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={evalForm.hours_since_catch}
                                        onChange={(e) => setEvalForm({ ...evalForm, hours_since_catch: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                    />
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                style={{
                                    width: "100%",
                                    marginTop: "20px",
                                    background: "transparent",
                                    color: "var(--accent)",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    border: "1px solid var(--accent)",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Activity size={18} /> Run Evaluation
                            </motion.button>
                        </form>
                        {evalResult && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                style={{ marginTop: "15px", padding: "15px", background: "rgba(0,0,0,0.4)", borderRadius: "8px", fontSize: '0.9rem', color: 'var(--accent)', border: '1px solid var(--glass-border)', overflowX: 'auto' }}>
                                <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'monospace' }}>{JSON.stringify(evalResult, null, 2)}</pre>
                            </motion.div>
                        )}
                    </motion.div>

                    {/* Price Recommendation (ML) Card */}
                    <motion.div
                        className="glass-panel"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 }}
                        style={{
                            borderRadius: "16px",
                            padding: "2rem",
                        }}
                    >
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--accent)", marginBottom: "1.5rem", display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <TrendingUp size={18} /> Price Recommender
                        </h3>
                        <form onSubmit={handleRecommendPrice}>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Species Name <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={priceForm.species_name}
                                    onChange={(e) => setPriceForm({ ...priceForm, species_name: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Weight (kg)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={priceForm.catch_weight_kg}
                                        onChange={(e) => setPriceForm({ ...priceForm, catch_weight_kg: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                    />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Recent Price
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={priceForm.recent_avg_price}
                                        onChange={(e) => setPriceForm({ ...priceForm, recent_avg_price: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                    />
                                </div>
                            </div>
                            <div className="form-group">
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Demand Index (0-10) <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={priceForm.demand_index}
                                    onChange={(e) => setPriceForm({ ...priceForm, demand_index: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: 'var(--text-on-dark)' }}
                                />
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                type="submit"
                                style={{
                                    width: "100%",
                                    marginTop: "20px",
                                    background: "var(--accent)",
                                    color: "var(--bg-dark)",
                                    padding: "12px",
                                    borderRadius: "8px",
                                    border: "none",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    gap: '8px'
                                }}
                            >
                                <TrendingUp size={18} /> Get Price
                            </motion.button>
                        </form>
                        {priceResult && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                style={{ marginTop: "15px", padding: "15px", background: "rgba(0,0,0,0.4)", borderRadius: "8px", fontSize: '0.9rem', color: 'var(--accent)', border: '1px solid var(--glass-border)', overflowX: 'auto' }}>
                                <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'monospace' }}>{JSON.stringify(priceResult, null, 2)}</pre>
                            </motion.div>
                        )}
                    </motion.div>
                </div>
            </div>
        </div>
    );
}
