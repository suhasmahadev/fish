import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { motion } from "framer-motion";
import { Gavel, Plus, Users } from "lucide-react";
import {
    getAllAuctions,
    createAuction,
    createBid,
    getBidsForAuction,
} from "../api/auctionApi.js";
import "../styles/logs.css";

function formatDate(dateString) {
    if (!dateString) return "N/A";
    try {
        return new Date(dateString).toLocaleDateString("en-IN", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    } catch {
        return "Invalid date";
    }
}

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

export default function AuctionsPage() {
    const { token } = useAuth();
    const [auctions, setAuctions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [showAuctionForm, setShowAuctionForm] = useState(false);
    const [showBidForm, setShowBidForm] = useState(false);
    const [selectedAuctionBids, setSelectedAuctionBids] = useState(null);

    const [auctionForm, setAuctionForm] = useState({
        port: "",
        auction_date: "",
        base_price_per_kg: "",
        recommended_price_per_kg: "",
    });

    const [bidForm, setBidForm] = useState({
        auction_id: "",
        buyer_name: "",
        bid_price_per_kg: "",
        quantity_kg: "",
    });

    useEffect(() => {
        loadAuctions();
    }, []);

    async function loadAuctions() {
        setLoading(true);
        setError("");
        try {
            const data = await getAllAuctions(token);
            setAuctions(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setError("Failed to load auctions.");
        } finally {
            setLoading(false);
        }
    }

    async function handleCreateAuction(e) {
        e.preventDefault();
        try {
            await createAuction(
                {
                    port: auctionForm.port,
                    auction_date: auctionForm.auction_date,
                    base_price_per_kg: parseFloat(auctionForm.base_price_per_kg),
                    recommended_price_per_kg: auctionForm.recommended_price_per_kg
                        ? parseFloat(auctionForm.recommended_price_per_kg)
                        : null,
                },
                token
            );
            setShowAuctionForm(false);
            setAuctionForm({
                port: "",
                auction_date: "",
                base_price_per_kg: "",
                recommended_price_per_kg: "",
            });
            loadAuctions();
        } catch (err) {
            console.error(err);
            alert("Failed to create auction");
        }
    }

    async function handleCreateBid(e) {
        e.preventDefault();
        try {
            await createBid(
                {
                    auction_id: bidForm.auction_id,
                    buyer_name: bidForm.buyer_name,
                    bid_price_per_kg: parseFloat(bidForm.bid_price_per_kg),
                    quantity_kg: parseFloat(bidForm.quantity_kg),
                    timestamp: new Date().toISOString(),
                },
                token
            );
            setShowBidForm(false);
            setBidForm({
                auction_id: "",
                buyer_name: "",
                bid_price_per_kg: "",
                quantity_kg: "",
            });
            alert("Bid created successfully");
        } catch (err) {
            console.error(err);
            alert("Failed to create bid");
        }
    }

    async function handleViewBids(auctionId) {
        try {
            const bids = await getBidsForAuction(auctionId, token);
            setSelectedAuctionBids({ auctionId, bids });
        } catch (err) {
            console.error(err);
            alert("Failed to load bids");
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
                        <Gavel size={28} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: "1.8rem", fontWeight: 700, color: "var(--text-on-dark)", marginBottom: "0.2rem" }}>
                            Auctions & Bidding
                        </h2>
                        <p style={{ color: "var(--muted)", margin: 0 }}>
                            Manage live auctions, pricing strategies, and buyer bids
                        </p>
                    </div>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 2fr) minmax(300px, 1fr)', gap: '24px', marginBottom: '3rem' }}>

                    {/* Create Auction Card */}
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
                            <Plus size={18} /> Create New Auction
                        </h3>

                        <form onSubmit={handleCreateAuction}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Port <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        required
                                        value={auctionForm.port}
                                        onChange={(e) => setAuctionForm({ ...auctionForm, port: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Date <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={auctionForm.auction_date}
                                        onChange={(e) => setAuctionForm({ ...auctionForm, auction_date: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)", colorScheme: 'dark' }}
                                    />
                                </div>
                                <div className="form-group">
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Base Price/kg <span style={{ color: "var(--error)" }}>*</span>
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={auctionForm.base_price_per_kg}
                                        onChange={(e) => setAuctionForm({ ...auctionForm, base_price_per_kg: e.target.value })}
                                        style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    />
                                </div>
                                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                    <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                        Recommended Price/kg
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={auctionForm.recommended_price_per_kg}
                                        onChange={(e) => setAuctionForm({ ...auctionForm, recommended_price_per_kg: e.target.value })}
                                        placeholder="Optional (AI Suggestion)"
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
                                    cursor: "pointer",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                <Gavel size={18} /> Launch Auction
                            </motion.button>
                        </form>
                    </motion.div>

                    {/* Place Bid Card */}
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
                            <Users size={18} /> Place Bid
                        </h3>
                        <form onSubmit={handleCreateBid}>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Auction ID <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={bidForm.auction_id}
                                    onChange={(e) => setBidForm({ ...bidForm, auction_id: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                    placeholder="UUID..."
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Buyer Name <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    required
                                    value={bidForm.buyer_name}
                                    onChange={(e) => setBidForm({ ...bidForm, buyer_name: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: "15px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Bid Price/kg <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    required
                                    value={bidForm.bid_price_per_kg}
                                    onChange={(e) => setBidForm({ ...bidForm, bid_price_per_kg: e.target.value })}
                                    style={{ width: "100%", padding: "12px", borderRadius: "8px", border: "1px solid var(--glass-border)", outline: "none", background: "rgba(0,0,0,0.2)", color: "var(--text-on-dark)" }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: "20px" }}>
                                <label style={{ fontWeight: 600, color: "var(--muted)", marginBottom: "8px", display: "block" }}>
                                    Quantity (kg) <span style={{ color: "var(--error)" }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    required
                                    value={bidForm.quantity_kg}
                                    onChange={(e) => setBidForm({ ...bidForm, quantity_kg: e.target.value })}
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
                                    color: "var(--accent)",
                                    padding: "12px",
                                    borderRadius: "10px",
                                    fontWeight: 600,
                                    fontSize: "0.95rem",
                                    cursor: "pointer",
                                    border: "1px solid var(--accent)",
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                Submit Bid
                            </motion.button>
                        </form>
                    </motion.div>
                </div>

                {/* List Section */}
                <div style={{ marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 700, color: "var(--text-on-dark)" }}>Active Auctions</h3>
                </div>

                {loading && <p style={{ color: 'var(--accent)' }}>Loading node status...</p>}
                {error && <p style={{ color: 'var(--error)' }}>{error}</p>}

                <div className="log-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px', perspective: '1000px' }}>
                    {auctions.length === 0 ? (
                        <p style={{ color: "var(--muted)" }}>No auctions found.</p>
                    ) : (
                        auctions.map((auction, idx) => (
                            <motion.div
                                key={auction.id}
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
                                    <h3 style={{ margin: "0 0 10px 0", color: "var(--accent)", fontSize: '1.1rem' }}>{auction.port}</h3>
                                    <div style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.7)", display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                        <p><strong>Date:</strong> <span style={{ color: 'var(--text-on-dark)' }}>{formatDate(auction.auction_date)}</span></p>
                                        <p><strong>Base Price:</strong> <span style={{ color: 'var(--text-on-dark)' }}>₹{auction.base_price_per_kg}/kg</span></p>
                                        {auction.recommended_price_per_kg && (
                                            <p style={{ color: 'var(--success)', fontWeight: 600 }}>AI Recommended: ₹{auction.recommended_price_per_kg}/kg</p>
                                        )}
                                    </div>
                                </div>
                                <div style={{ marginTop: "15px", paddingTop: "15px", borderTop: "1px solid var(--glass-border)", transform: 'translateZ(20px)' }}>
                                    <button
                                        onClick={() => handleViewBids(auction.id)}
                                        style={{
                                            background: "rgba(0,0,0,0.3)",
                                            color: "var(--accent)",
                                            border: "1px solid var(--glass-border)",
                                            padding: "8px 12px",
                                            borderRadius: "6px",
                                            cursor: "pointer",
                                            fontSize: "0.85rem",
                                            fontWeight: 600,
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <Users size={14} /> View Bids
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>

                {selectedAuctionBids && (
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
                                <h3 style={{ margin: 0, color: "var(--accent)", display: 'flex', alignItems: 'center', gap: '8px' }}><Users size={20} /> Bids for Auction</h3>
                                <button onClick={() => setSelectedAuctionBids(null)} style={{ background: 'rgba(255,107,107,0.1)', border: '1px solid var(--error)', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--error)' }}>&times;</button>
                            </div>

                            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                {selectedAuctionBids.bids.length === 0 ? (
                                    <p style={{ color: 'var(--muted)' }}>No bids yet.</p>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                        <thead>
                                            <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left' }}>
                                                <th style={{ padding: '8px', color: 'var(--muted)' }}>Buyer</th>
                                                <th style={{ padding: '8px', color: 'var(--muted)' }}>Bid/kg</th>
                                                <th style={{ padding: '8px', color: 'var(--muted)' }}>Qty</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedAuctionBids.bids.map((bid) => (
                                                <tr key={bid.id} style={{ borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
                                                    <td style={{ padding: '8px', fontWeight: 600, color: 'var(--text-on-dark)' }}>{bid.buyer_name}</td>
                                                    <td style={{ padding: '8px', color: 'var(--success)', fontWeight: 600 }}>₹{bid.bid_price_per_kg}</td>
                                                    <td style={{ padding: '8px', color: 'rgba(255,255,255,0.7)' }}>{bid.quantity_kg} kg</td>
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
