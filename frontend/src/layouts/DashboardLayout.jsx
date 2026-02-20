import { Outlet } from "react-router-dom";
import DashboardSidebar from "../components/DashboardSidebar";
import DashboardHeader from "../components/DashboardHeader";

export default function DashboardLayout() {
    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
            <DashboardSidebar />
            <div style={{ flex: 1, marginLeft: '260px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
                <DashboardHeader />
                <main style={{
                    flex: 1,
                    padding: '2rem',
                    overflowY: 'auto',
                    background: 'var(--bg-dark)'
                }}>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
