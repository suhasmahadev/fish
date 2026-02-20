import { Search, Bell, ShieldCheck } from "lucide-react";
import { useSearchParams } from "react-router-dom";

export default function DashboardHeader() {
    const [searchParams, setSearchParams] = useSearchParams();
    return (
        <header style={{
            height: '68px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 2rem',
            background: 'var(--bg-medium)',
            borderBottom: '1px solid var(--glass-border)',
            position: 'sticky',
            top: 0,
            zIndex: 50,
            backdropFilter: 'blur(12px)',
        }}>
            {/* Search Bar */}
            <div style={{
                flex: 1,
                maxWidth: '540px',
                background: 'rgba(255,255,255,0.04)',
                borderRadius: '10px',
                padding: '9px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                border: '1px solid var(--glass-border)',
                transition: 'border-color 0.2s',
            }}>
                <Search size={16} color="var(--muted)" />
                <input
                    type="text"
                    placeholder="Ask AI agent or search inventory..."
                    value={searchParams.get("q") || ""}
                    onChange={(e) => {
                        const term = e.target.value;
                        if (term) { setSearchParams({ q: term }); }
                        else { setSearchParams({}); }
                    }}
                    style={{
                        border: 'none',
                        outline: 'none',
                        width: '100%',
                        fontSize: '0.9rem',
                        color: 'var(--text-on-dark)',
                        background: 'transparent',
                    }}
                />
            </div>

            {/* Right Section */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {/* System Secure Badge */}
                <div style={{
                    background: 'linear-gradient(135deg, rgba(0,229,255,0.12), rgba(124,58,237,0.12))',
                    border: '1px solid rgba(0,229,255,0.2)',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--accent)',
                }}>
                    <ShieldCheck size={14} />
                    System Secure
                </div>

                {/* Notification Bell */}
                <button style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--muted)',
                    display: 'flex',
                    alignItems: 'center',
                    padding: '6px',
                    borderRadius: '8px',
                    transition: 'color 0.2s',
                }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
                >
                    <Bell size={20} />
                </button>

                {/* Profile */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-on-dark)' }}>
                            Admin User
                        </div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                            Fishery Manager
                        </div>
                    </div>
                    <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        color: '#fff',
                        fontSize: '0.8rem',
                        boxShadow: '0 0 10px rgba(0,229,255,0.3)',
                    }}>
                        AD
                    </div>
                </div>
            </div>
        </header>
    );
}
