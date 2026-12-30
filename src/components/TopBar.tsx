import React, { useState } from 'react';
import { Feather, Menu, User, X } from 'lucide-react';
import { NavSection, StudentProfile, TrackLevel } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  activeProfile: StudentProfile;
  profileCount: number;
  onChangeTrack: (track: TrackLevel) => void;
  onOpenProfiles: () => void;
}

const NAV_TABS: { id: NavSection; label: string }[] = [
  { id: 'desk', label: 'Desk' },
  { id: 'tutorials', label: 'Practice' },
  { id: 'assessments', label: 'Tests' },
  { id: 'vocabulary', label: 'Words' },
  { id: 'history', label: 'History' },
  { id: 'worksheets', label: 'Print' },
];

const TRACKS: { id: TrackLevel; label: string }[] = [
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
  { id: 'advanced', label: 'Advanced' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onSelectSection,
  activeProfile,
  profileCount,
  onChangeTrack,
  onOpenProfiles,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: NavSection) => {
    onSelectSection(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2DAC8] bg-[#F7F4EC]/95 backdrop-blur-xs">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* Primary Row: Wordmark, Navigation, Student Switcher */}
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => handleNav('desk')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#1A2B49] text-[#FFFDF8]">
              <Feather className="h-4 w-4" />
            </span>
            <span className="font-academic text-xl font-semibold tracking-tight text-[#1A2B49]">
              Cursive Camp
            </span>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main Navigation">
            {NAV_TABS.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNav(tab.id)}
                  className={`relative rounded-md px-3.5 py-2 text-[15px] font-medium transition-colors ${
                    active
                      ? 'text-[#1A2B49] font-semibold'
                      : 'text-[#5A6577] hover:text-[#1A2B49]'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-0.5 h-[2px] rounded-full bg-[#1A2B49]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Student Switcher + Mobile Menu Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenProfiles}
              className="inline-flex items-center gap-2 rounded-full border border-[#DDD5C3] bg-[#FFFDF8] px-3.5 py-1.5 text-sm font-medium text-[#1A2B49] transition-colors hover:border-[#1A2B49]/40"
              title="Switch or manage student profiles"
            >
              <User className="h-3.5 w-3.5 text-[#5A6577]" />
              <span>{activeProfile.name}</span>
              {profileCount > 1 && (
                <span className="text-xs text-[#647082]">({profileCount})</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-md border border-[#DDD5C3] bg-[#FFFDF8] p-2 text-[#1A2B49] md:hidden"
              aria-label={mobileMenuOpen ? 'Close Navigation' : 'Open Navigation'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Quiet Full-Word Level Bar: Beginner · Intermediate · Advanced */}
        <div className="flex items-center justify-between border-t border-[#EAE3D3] py-2 text-sm">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden text-xs font-medium text-[#647082] sm:inline">Level:</span>
            <div
              className="inline-flex items-center gap-1"
              role="group"
              aria-label="Learning Level"
            >
              {TRACKS.map((t) => {
                const active = activeProfile.track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeTrack(t.id)}
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold transition-colors sm:text-sm ${
                      active
                        ? 'bg-[#1A2B49] text-[#FFFDF8]'
                        : 'text-[#5A6577] hover:bg-[#EAE3D3]/70 hover:text-[#1A2B49]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden text-xs text-[#647082] sm:block">
            Zaner-Bloser Cursive · {activeProfile.handedness === 'left' ? 'Left-Handed' : 'Right-Handed'}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E2DAC8] bg-[#FFFDF8] px-4 py-3 md:hidden">
          <nav className="grid grid-cols-3 gap-2">
            {NAV_TABS.map((tab) => {
              const active = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNav(tab.id)}
                  className={`rounded-lg px-3 py-2 text-center text-sm font-medium ${
                    active
                      ? 'bg-[#1A2B49] text-white'
                      : 'bg-[#F7F4EC] text-[#3B4C69] hover:bg-[#EFEADE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
