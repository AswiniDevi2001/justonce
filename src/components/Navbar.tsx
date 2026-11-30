import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export type ActiveRoute = 'home' | 'occasions' | 'list' | 'dashboard';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}

export function Navbar({ activeRoute, onNavigate }: NavbarProps) {
  const { user, signingIn, signInWithGoogle } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{ id: ActiveRoute; label: string }> = [
    { id: 'home', label: 'Explore' },
    { id: 'occasions', label: 'Occasions' },
    { id: 'list', label: 'List an Item' },
    { id: 'dashboard', label: 'Dashboard' },
  ];

  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'Account';

  const handleNav = (id: ActiveRoute) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E5DDD0]">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-editorial text-2xl font-semibold tracking-[0.06em] text-[#1F2120] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5F7464] rounded"
        >
          JUST ONCE
        </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5C605B]">
          {navItems.map((item) => {
            const isActive = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#5F7464] rounded ${
                  isActive ? 'text-[#1F2120]' : 'hover:text-[#1F2120]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[#5F7464] transition-opacity duration-150 ${
                    isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {user ? (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className="px-4 py-2 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5F7464]"
            >
              {firstName}
            </button>
          ) : (
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="px-4 py-2 rounded-lg bg-[#1F2120] text-[#FAF7F2] text-sm font-medium hover:bg-[#323533] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#5F7464]"
            >
              {signingIn ? 'Signing in...' : 'Sign in'}
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#1F2120] hover:bg-[#F2ECE1] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5DDD0] bg-[#FAF7F2] px-6 py-4 flex flex-col gap-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`text-left py-2.5 px-3 rounded-lg text-sm font-medium transition-colors ${
                activeRoute === item.id
                  ? 'bg-[#F2ECE1] text-[#1F2120]'
                  : 'text-[#5C605B] hover:bg-[#F2ECE1]/60 hover:text-[#1F2120]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
