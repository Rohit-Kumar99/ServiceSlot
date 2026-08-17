import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  Users,
  Wrench,
  Monitor,
  LogOut,
  Menu,
  X,
  ClipboardList,
  Settings,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

const navByRole = {
  [ROLES.CUSTOMER]: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/services', label: 'Services', icon: Wrench },
    { to: '/book', label: 'Book Appointment', icon: Calendar },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/devices', label: 'My Devices', icon: Monitor },
    { to: '/profile', label: 'Profile', icon: UserCircle },
  ],
  [ROLES.RECEPTIONIST]: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/queue', label: 'Queue', icon: ClipboardList },
    { to: '/walk-in', label: 'Walk-in', icon: Wrench },
    { to: '/customers', label: 'Customers', icon: Users },
  ],
  [ROLES.TECHNICIAN]: [
    { to: '/dashboard', label: 'My Schedule', icon: Calendar },
  ],
  [ROLES.ADMIN]: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/queue', label: 'Queue', icon: ClipboardList },
    { to: '/walk-in', label: 'Walk-in', icon: Wrench },
    { to: '/customers', label: 'Customers', icon: Users },
    { to: '/admin/services', label: 'Services', icon: Wrench },
    { to: '/admin/technicians', label: 'Technicians', icon: Settings },
    { to: '/admin/users', label: 'Users', icon: Users },
  ],
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = navByRole[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavItems = () => (
    <>
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-primary-50 text-primary-700'
                : 'text-muted hover:bg-gray-100 hover:text-text'
            }`
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-64 shrink-0 border-r border-border bg-white lg:block">
        <div className="flex h-16 items-center border-b border-border px-6">
          <Link to="/dashboard" className="text-lg font-bold text-primary-700">
            ServiceSlot
          </Link>
        </div>
        <nav className="space-y-1 p-4">
          <NavItems />
        </nav>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-border px-6">
              <span className="text-lg font-bold text-primary-700">ServiceSlot</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1">
                <X size={20} />
              </button>
            </div>
            <nav className="space-y-1 p-4">
              <NavItems />
            </nav>
          </aside>
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-border bg-white px-4 lg:px-8">
          <button
            className="rounded-md p-2 text-muted hover:bg-gray-100 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={20} />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-text">{user?.name}</p>
              <p className="text-xs capitalize text-muted">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-md p-2 text-muted hover:bg-gray-100 hover:text-text"
              title="Logout"
            >
              <LogOut size={18} />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
