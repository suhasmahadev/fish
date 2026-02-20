import { Link } from "react-router-dom";
import { Anchor, ArrowRight } from "lucide-react";

export default function LandingHeader() {
    return (
        <header style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.25rem 3rem',
            background: 'rgba(11, 18, 32, 0.7)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            borderBottom: '1px solid var(--glass-border)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            maxWidth: '100%',
            width: '100%',
        }}>
            {/* Brand */}
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
                <div style={{
                    width: '36px',
                    height: '36px',
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                    borderRadius: '9px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(0,229,255,0.3)',
                }}>
                    <Anchor size={18} color="#fff" />
                </div>
                <span style={{
                    fontSize: '1.2rem',
                    fontWeight: 700,
                    color: 'var(--text-on-dark)',
                    fontFamily: "var(--font-display)",
                }}>
                    Marine Fishery
                </span>
            </Link>

            {/* Nav Links */}
            <nav style={{ display: 'flex', gap: '2.5rem' }}>
                {['Features', 'Solutions', 'Pricing'].map((item) => (
                    <Link
                        key={item}
                        to={`/${item.toLowerCase()}`}
                        style={{
                            color: 'var(--muted)',
                            fontWeight: 500,
                            fontSize: '0.95rem',
                            textDecoration: 'none',
                            transition: 'color 0.2s',
                        }}
                        onMouseEnter={e => e.target.style.color = 'var(--text-on-dark)'}
                        onMouseLeave={e => e.target.style.color = 'var(--muted)'}
                    >
                        {item}
                    </Link>
                ))}
            </nav>

            {/* CTA */}
            <Link
                to="/dashboard"
                style={{
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                    color: '#fff',
                    padding: '10px 22px',
                    borderRadius: '50px',
                    textDecoration: 'none',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.9rem',
                    boxShadow: '0 0 14px rgba(0,229,255,0.2)',
                    transition: 'filter 0.2s, transform 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.filter = 'brightness(1.1)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.filter = ''; e.currentTarget.style.transform = ''; }}
            >
                Enter Dashboard <ArrowRight size={15} />
            </Link>
        </header>
    );
}
