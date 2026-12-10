import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bot,
  ClipboardList,
  Compass,
  GitCompare,
  HelpCircle,
  Home,
  Info,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  User as UserIcon,
  X,
  CheckCheck,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../context/AuthContext';
import { useAssistant } from '../context/AssistantContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/universities', label: 'Explore Universities', icon: Compass },
  { to: '/maps', label: 'Campus Maps', icon: MapPin },
  { to: '/faqs', label: 'FAQ Assistant', icon: HelpCircle },
  { to: '/compare', label: 'Compare', icon: GitCompare },
  { to: '/enquiries', label: 'Enquire', icon: ClipboardList },
  { to: '/about', label: 'About Us', icon: Info },
];

export function Navbar() {
  const { user, notifications, markNotificationsRead, logout } = useAuth();
  const { isPanelOpen, setIsPanelOpen } = useAssistant();
  const navigate = useNavigate();

  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-[#FFFDF9]/90 backdrop-blur-md border-b border-[#E6D9C7]">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden p-2 rounded-xl text-[#4A2E1B] hover:bg-[#F4EDE2] cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <Link to="/" className="shrink-0">
            <Logo size="sm" />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {[...NAV_ITEMS, ...(user?.isAdmin ? [{ to: '/admin/enquiries', label: 'Admin', icon: ShieldCheck }] : [])].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-all ${isActive
                  ? 'bg-[#4A2E1B] text-[#FFFDF9] shadow-sm'
                  : 'text-[#5C3A21] hover:bg-[#F4EDE2] hover:text-[#2C1B10]'
                }`
              }
            >
              <item.icon size={15} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setIsPanelOpen(!isPanelOpen)}
            className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-1.5 border transition-all cursor-pointer ${isPanelOpen
                ? 'bg-[#F4EDE2] border-[#C69F59] text-[#4A2E1B]'
                : 'bg-[#4A2E1B] border-[#4A2E1B] text-[#FFFDF9] hover:bg-[#3A2212]'
              }`}
          >
            <Bot size={16} className={isPanelOpen ? 'text-[#9A7430]' : 'text-[#E6C78B]'} />
            <span className="hidden sm:inline">{isPanelOpen ? 'Minimize Buddy' : 'Ask Buddy'}</span>
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              className="relative p-2.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#E6D9C7] text-[#4A2E1B] transition-colors cursor-pointer"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#9A7430] text-[#FFFDF9] text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 bg-[#FFFDF9] border border-[#E6D9C7] rounded-2xl shadow-warm-lg p-3 z-50">
                <div className="flex items-center justify-between px-2 pb-2 border-b border-[#EFE4D4]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#4A2E1B]">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={() => markNotificationsRead()}
                      className="text-[11px] font-semibold text-[#9A7430] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck size={13} />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-[#F4EDE2] mt-1">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#6E5846] py-6 text-center">
                      No notifications yet.
                    </p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-xl my-1 ${n.isRead ? 'opacity-75' : 'bg-[#FAF6F0]'
                          }`}
                      >
                        <p className="text-xs font-semibold text-[#2C1B10]">{n.title}</p>
                        <p className="text-xs text-[#6E5846] mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl bg-[#FAF6F0] hover:bg-[#F4EDE2] border border-[#E6D9C7] transition-colors cursor-pointer"
            >
              <div className="w-7 h-7 rounded-lg bg-[#4A2E1B] text-[#E6C78B] text-xs font-bold flex items-center justify-center">
                {user?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div className="hidden md:block text-left leading-tight">
                <p className="text-xs font-semibold text-[#2C1B10] max-w-[110px] truncate">
                  {user?.name}
                </p>
                <p className="text-[10px] text-[#9A7430] font-medium">{user?.role}</p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-[#FFFDF9] border border-[#E6D9C7] rounded-2xl shadow-warm-lg p-2 z-50">
                <div className="px-3 py-2 border-b border-[#EFE4D4]">
                  <p className="text-xs font-bold text-[#2C1B10] truncate">{user?.name}</p>
                  <p className="text-[11px] text-[#6E5846] truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full mt-1 px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#4A2E1B] hover:bg-[#F4EDE2] flex items-center gap-2 cursor-pointer"
                >
                  <UserIcon size={14} />
                  Profile & Preferences
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                  }}
                  className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-[#8C2D19] hover:bg-[#FDF2F0] flex items-center gap-2 cursor-pointer"
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6D9C7] bg-[#FFFDF9] px-4 py-3 space-y-1">
          {[...NAV_ITEMS, ...(user?.isAdmin ? [{ to: '/admin/enquiries', label: 'Admin Enquiries', icon: ShieldCheck }] : [])].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2.5 rounded-xl text-sm font-medium flex items-center gap-2.5 ${isActive ? 'bg-[#4A2E1B] text-[#FFFDF9]' : 'text-[#5C3A21] hover:bg-[#F4EDE2]'
                }`
              }
            >
              <item.icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
}
