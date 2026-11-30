import React from 'react';

export type GlobalDestination = 'home' | 'saved' | 'history' | 'profile';

export function GlobalNavigation({
  activeDestination,
  onNavigate,
}: {
  activeDestination?: GlobalDestination;
  onNavigate: (destination: GlobalDestination) => void;
}) {
  return (
    <nav className="home-bottom-nav" aria-label="Main navigation">
      <NavigationItem
        label="Home"
        active={activeDestination === 'home'}
        icon={<HomeIcon />}
        onClick={() => onNavigate('home')}
      />
      <NavigationItem
        label="Saved"
        active={activeDestination === 'saved'}
        icon={<SavedIcon />}
        onClick={() => onNavigate('saved')}
      />
      <NavigationItem
        label="History"
        active={activeDestination === 'history'}
        icon={<HistoryIcon />}
        onClick={() => onNavigate('history')}
      />
      <NavigationItem
        label="Profile"
        active={activeDestination === 'profile'}
        icon={<ProfileIcon />}
        onClick={() => onNavigate('profile')}
      />
    </nav>
  );
}

function NavigationItem({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`home-nav-item ${active ? 'active' : ''}`}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m4 10 8-6.5 8 6.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-9Z" />
      <path d="M9.5 20.5v-6h5v6" />
    </svg>
  );
}

function SavedIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-3.8L6 21V4.5Z" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 8.5A8.5 8.5 0 1 1 3.8 14" />
      <path d="M4.5 3.5v5h5M12 7.5v5l3.5 2" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c.6-4.2 3.1-6.3 7.5-6.3s6.9 2.1 7.5 6.3" />
    </svg>
  );
}
