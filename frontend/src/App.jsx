import { Outlet, useLocation } from "react-router-dom";
import Header from "./components/Header.jsx";
import MarineBackground from "./components/MarineBackground.jsx";
import AutomationControlPanel from "./components/AutomationControlPanel.jsx";

export default function App() {
  const location = useLocation();

  return (
    <div className="app-root" style={{ minHeight: '100vh', position: 'relative' }}>
      <MarineBackground />
      <Header />
      <AutomationControlPanel />
      <main className="app-main" style={{ position: 'relative', zIndex: 1, paddingBottom: '40px' }}>

        {/* key forces minimal re-mount on route change */}
        <Outlet key={location.pathname} />
      </main>
    </div>
  );
}
