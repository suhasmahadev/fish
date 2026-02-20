import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import {
    Home,
    Bot,
    Package,
    Layers,
    ClipboardList,
    BarChart2,
    Warehouse,
    CreditCard,
    Move,
    Anchor
} from "lucide-react";

export default function DashboardSidebar() {
    const location = useLocation();
    const path = location.pathname;
    const [hoveredItem, setHoveredItem] = useState(null);

    const menuItems = [
        { name: 'Home', icon: Home, path: '/dashboard' },
        { name: 'AI Agent', icon: Bot, path: '/chat' },
        { name: 'Vessels', icon: Anchor, path: '/dashboard/vessels' },
        { name: 'Species', icon: Layers, path: '/dashboard/species' },
        { name: 'Catch', icon: ClipboardList, path: '/dashboard/catch' },
        { name: 'Analytics', icon: BarChart2, path: '/dashboard/analytics' },
        { name: 'Storage', icon: Warehouse, path: '/dashboard/storage' },
        { name: 'Auctions', icon: CreditCard, path: '/dashboard/auctions' },
        { name: 'Notifs', icon: Move, path: '/dashboard/notifications' },
    ];

    return (
        <aside style={{
            width: '260px',
            background: 'var(--bg-medium)',
            height: '100vh',
            padding: '2rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            borderRight: '1px solid var(--glass-border)',
            position: 'fixed',
            left: 0,
            top: 0,
            zIndex: 100,
            boxShadow: '4px 0 24px rgba(0, 229, 255, 0.04)'
        }}>
            {/* Brand */}
            <Link
                to="/"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginBottom: '2.5rem',
                    paddingLeft: '0.5rem',
                    textDecoration: 'none'
                }}
            >
                <div style={{
                    width: '36px',
                    height: '36px',
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 12px rgba(0,229,255,0.35)',
                    flexShrink: 0
                }}>
                    <Anchor size={18} color="#fff" />
                </div>
                <span style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: 'var(--text-on-dark)',
                    fontFamily: "var(--font-display)",
                    letterSpacing: '-0.3px'
                }}>
                    Marine Fishery
                </span>
            </Link>

            {/* Section Label */}
            <div style={{
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                color: 'var(--muted)',
                marginBottom: '0.75rem',
                paddingLeft: '1rem',
                fontWeight: 600
            }}>
                Main Menu
            </div>

            {/* Nav Items */}
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
                {menuItems.map((item) => {
                    const isActive = path === item.path;
                    const isHovered = hoveredItem === item.name;
                    return (
                        <Link
                            key={item.name}
                            to={item.path}
                            onMouseEnter={() => setHoveredItem(item.name)}
                            onMouseLeave={() => setHoveredItem(null)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                padding: '11px 16px',
                                borderRadius: '10px',
                                textDecoration: 'none',
                                color: isActive
                                    ? 'var(--accent)'
                                    : isHovered
                                        ? 'var(--text-on-dark)'
                                        : 'var(--muted)',
                                background: isActive
                                    ? 'rgba(0, 229, 255, 0.1)'
                                    : isHovered
                                        ? 'rgba(0, 229, 255, 0.05)'
                                        : 'transparent',
                                boxShadow: isActive
                                    ? 'inset 0 0 0 1px rgba(0, 229, 255, 0.2)'
                                    : 'none',
                                fontWeight: isActive ? 600 : 500,
                                fontSize: '0.9rem',
                                transition: 'all 0.2s ease',
                                borderLeft: isActive
                                    ? '2px solid var(--accent)'
                                    : '2px solid transparent'
                            }}
                        >
                            <item.icon
                                size={18}
                                strokeWidth={isActive ? 2.5 : 2}
                                style={{ color: isActive ? 'var(--accent)' : 'inherit', flexShrink: 0 }}
                            />
                            <span>{item.name}</span>
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom badge */}
            <div style={{
                marginTop: 'auto',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 8px',
                borderTop: '1px solid var(--glass-border)'
            }}>
                <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--accent), var(--accent-violet))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: '#fff',
                    flexShrink: 0
                }}>
                    EP
                </div>
                <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-on-dark)' }}>
                        Enterprise
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                        v2.4.0 • Online
                    </div>
                </div>
            </div>
        </aside>
    );
}
