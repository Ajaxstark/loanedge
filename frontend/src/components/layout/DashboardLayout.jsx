import { useEffect, useState } from 'react';
import Sidebar from '../Sidebar';

function DashboardLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const checkCollapsed = () => {
      const saved = localStorage.getItem('sidebar_collapsed');
      setCollapsed(saved === 'true');
    };

    checkCollapsed();

    const interval = setInterval(checkCollapsed, 300);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <Sidebar />

      <main
        className={`min-h-screen w-full transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {children}
      </main>
    </div>
  );
}

export default DashboardLayout;