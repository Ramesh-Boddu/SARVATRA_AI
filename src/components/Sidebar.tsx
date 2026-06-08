import { motion } from 'motion/react';
import { 
  Globe, 
  Map, 
  History, 
  Navigation, 
  Star, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp,
  MapPin,
  Calendar,
  LogOut,
  LogIn,
  User as UserIcon
} from 'lucide-react';
import { cn } from '../lib/utils';
import { User } from 'firebase/auth';
import { ExplorerStats } from '../lib/xp';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: any) => void;
  user: User | null;
  onLogin: () => void;
  onLogout: () => void;
  level: number;
  xpPercent: number;
  stats?: ExplorerStats | null;
  actionsXp?: number;
}

export default function Sidebar({ 
  isOpen, 
  setIsOpen, 
  activeTab, 
  setActiveTab,
  user,
  onLogin,
  onLogout,
  level,
  xpPercent,
  stats,
  actionsXp = 0
}: SidebarProps) {
  const countries = stats?.countriesVisited ?? 3;
  const cities = stats?.citiesExplored ?? 8;
  const distance = stats?.totalDistance ?? 14500;
  const memories = stats?.memoriesCount ?? 0;

  const countriesXp = countries * 500;
  const citiesXp = cities * 200;
  const distanceXp = Math.floor(distance * 0.1);
  const memoriesXp = memories * 250;
  const totalCompositeXp = 5460 + countriesXp + citiesXp + distanceXp + memoriesXp + actionsXp;

  const menuItems = [
    { id: 'explore', icon: Globe, label: 'Explore' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'memories', icon: Star, label: 'Memories' },
    { id: 'stats', icon: BarChart3, label: 'Analytics' },
  ];

  return (
    <motion.aside
      initial={false}
      animate={{ width: isOpen ? '20rem' : '5rem' }}
      className="relative flex flex-col border-r border-white/10 bg-black/40 backdrop-blur-xl transition-all"
    >
      {/* Toggle Button */}
      <div className="absolute -right-3 top-20 z-50 group/toggle">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-6 w-6 items-center justify-center rounded-full border border-white/20 bg-black text-white hover:bg-brand-primary hover:text-black transition-all cursor-pointer shadow-[0_0_10px_rgba(0,0,0,0.5)]"
          title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
        </button>
        <div className="absolute left-8 top-1/2 -translate-y-1/2 invisible opacity-0 scale-95 group-hover/toggle:visible group-hover/toggle:opacity-100 group-hover/toggle:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[9px] font-mono font-bold tracking-widest uppercase px-2 py-1 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
          {isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
        </div>
      </div>

      {/* Menu Sections */}
      <div className="mt-20 flex flex-1 flex-col gap-2 p-4 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <div key={item.id} className="relative group/tooltip">
            <button
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex-1 w-full flex items-center gap-4 rounded-xl p-3 transition-all cursor-pointer",
                activeTab === item.id 
                  ? "bg-brand-primary/10 text-brand-primary border border-brand-primary/20" 
                  : "text-white/60 hover:bg-white/5 hover:text-white"
              )}
              title={!isOpen ? item.label : undefined}
            >
              <item.icon size={24} />
              {isOpen && <span className="font-medium">{item.label}</span>}
            </button>
            {!isOpen && (
              <div className="absolute left-full ml-3 top-1/2 -translate-y-1/2 invisible opacity-0 scale-95 group-hover/tooltip:visible group-hover/tooltip:opacity-100 group-hover/tooltip:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1.5 rounded-xl whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                {item.label}
              </div>
            )}
          </div>
        ))}

        {/* Menu items list */}
      </div>

      {/* User Auth Section */}
      <div className="mt-auto border-t border-white/10 p-4 bg-black/20 backdrop-blur-md shrink-0">
        {isOpen ? (
          user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 overflow-hidden flex-1">
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="Avatar" 
                  className="h-10 w-10 rounded-xl border border-white/20 object-cover shrink-0 select-none"
                  referrerPolicy="no-referrer"
                />
                <div className="text-left overflow-hidden flex-1">
                  <div className="text-sm font-bold truncate text-white">{user.displayName || 'Traveler'}</div>
                  <div className="relative group/xp mt-1 flex flex-col gap-1 cursor-help">
                    <div className="flex items-center justify-between text-[9px] text-brand-primary font-mono font-bold tracking-widest uppercase mb-0.5">
                      <span>Explorer LV. {level}</span>
                      <span className="text-white/40">{xpPercent}% XP</span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div 
                        className="h-full bg-brand-primary shadow-[0_0_8px_rgba(0,242,255,0.4)] transition-all duration-500" 
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>

                    {/* Formula hover flyout card */}
                    <div className="absolute left-[calc(100%+16px)] bottom-[-30px] w-64 rounded-2xl border border-brand-primary/30 bg-black/95 p-4 text-left shadow-[0_0_25px_rgba(0,242,255,0.2)] backdrop-blur-xl pointer-events-none opacity-0 scale-95 translate-x-[-10px] group-hover/xp:opacity-100 group-hover/xp:scale-100 group-hover/xp:translate-x-0 transition-all duration-300 z-50">
                      <div className="text-[10px] font-mono font-bold tracking-[0.15em] text-brand-primary uppercase mb-2">Cartographic Progression</div>
                      <div className="text-xs font-bold text-white mb-3">Level {level} Experience Formula</div>
                      <div className="space-y-1.5 font-mono text-[9px] text-white/75 border-b border-white/10 pb-2.5 mb-2.5">
                        <div className="flex justify-between">
                          <span className="text-white/40">Historical Legacy:</span>
                          <span className="text-brand-primary font-bold">5460 XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Countries ({countries}):</span>
                          <span className="text-brand-primary">+{countriesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Cities Explored ({cities}):</span>
                          <span className="text-brand-primary">+{citiesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">km Traveled ({distance}):</span>
                          <span className="text-brand-primary">+{distanceXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Memories Shared ({memories}):</span>
                          <span className="text-brand-primary">+{memoriesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Live Sync & Actions:</span>
                          <span className="text-brand-primary">+{actionsXp} XP</span>
                        </div>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-white/95 font-mono">Total Cumulative:</span>
                        <span className="text-brand-primary">{totalCompositeXp} XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative group/signout shrink-0">
                <button 
                  onClick={onLogout}
                  className="p-2 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut size={18} />
                </button>
                <div className="absolute bottom-12 right-0 invisible opacity-0 scale-95 group-hover/signout:visible group-hover/signout:opacity-100 group-hover/signout:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[8px] font-mono font-bold tracking-widest uppercase px-2 py-1 rounded-lg whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                  Sign Out
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 overflow-hidden flex-1">
                <div className="h-10 w-10 rounded-xl border border-white/10 bg-white/5 flex items-center justify-center text-brand-primary shrink-0 select-none font-mono text-[10px] font-black tracking-wider uppercase border-dashed">
                  Guest
                </div>
                <div className="text-left overflow-hidden flex-1">
                  <div className="text-sm font-bold truncate text-white/70">Guest Explorer</div>
                  <div className="relative group/xp mt-1 flex flex-col gap-1 cursor-help">
                    <div className="flex items-center justify-between text-[9px] text-brand-primary font-mono font-bold tracking-widest uppercase mb-0.5">
                      <span>Explorer LV. {level}</span>
                      <span className="text-white/40">{xpPercent}% XP</span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div 
                        className="h-full bg-brand-primary shadow-[0_0_8px_rgba(0,242,255,0.4)] transition-all duration-500" 
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>

                    {/* Formula hover flyout card */}
                    <div className="absolute left-[calc(100%+16px)] bottom-[-30px] w-64 rounded-2xl border border-brand-primary/30 bg-black/95 p-4 text-left shadow-[0_0_25px_rgba(0,242,255,0.2)] backdrop-blur-xl pointer-events-none opacity-0 scale-95 translate-x-[-10px] group-hover/xp:opacity-100 group-hover/xp:scale-100 group-hover/xp:translate-x-0 transition-all duration-300 z-50">
                      <div className="text-[10px] font-mono font-bold tracking-[0.15em] text-brand-primary uppercase mb-2">Cartographic Progression</div>
                      <div className="text-xs font-bold text-white mb-3">Level {level} Experience Formula</div>
                      <div className="space-y-1.5 font-mono text-[9px] text-white/75 border-b border-white/10 pb-2.5 mb-2.5">
                        <div className="flex justify-between">
                          <span className="text-white/40">Historical Legacy:</span>
                          <span className="text-brand-primary font-bold">5460 XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Countries ({countries}):</span>
                          <span className="text-brand-primary">+{countriesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Cities Explored ({cities}):</span>
                          <span className="text-brand-primary">+{citiesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">km Traveled ({distance}):</span>
                          <span className="text-brand-primary">+{distanceXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Memories Shared ({memories}):</span>
                          <span className="text-brand-primary">+{memoriesXp} XP</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-white/40">Live Sync & Actions:</span>
                          <span className="text-brand-primary">+{actionsXp} XP</span>
                        </div>
                      </div>
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-white/95 font-mono">Total Cumulative:</span>
                        <span className="text-brand-primary">{totalCompositeXp} XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <button 
                onClick={onLogin}
                className="flex items-center justify-center gap-2 w-full rounded-xl bg-brand-primary text-black hover:bg-brand-primary/95 font-bold text-xs uppercase tracking-widest py-2.5 transition-all hover:scale-[1.01] active:scale-95 cursor-pointer border border-brand-primary/20 shadow-[0_0_15px_rgba(0,242,255,0.1)]"
              >
                <LogIn size={14} /> Connect to Save
              </button>
            </div>
          )
        ) : (
          user ? (
            <div className="relative group/usercol flex justify-center">
              <button 
                onClick={onLogout}
                className="relative rounded-xl border border-white/10 hover:border-brand-primary/40 overflow-hidden cursor-pointer"
                title={`Sign Out (${user.displayName || 'Traveler'})`}
              >
                <img 
                  src={user.photoURL || `https://ui-avatars.com/api/?name=${user.displayName}`} 
                  alt="Avatar" 
                  className="h-10 w-10 object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-red-600/85 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <LogOut size={16} className="text-white" />
                </div>
              </button>
              <div className="absolute left-full ml-3 bottom-0 invisible opacity-0 scale-95 group-hover/usercol:visible group-hover/usercol:opacity-100 group-hover/usercol:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1.5 rounded-xl whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                <div className="font-bold text-white mb-1">{user.displayName || 'Traveler'}</div>
                <div>Level {level} • {xpPercent}% XP</div>
                <div className="text-[8px] text-white/50 mt-1">HOVER IMAGE TO LOGOUT</div>
              </div>
            </div>
          ) : (
            <div className="relative group/logincol flex justify-center">
              <button 
                onClick={onLogin}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-primary/20 bg-brand-primary/10 text-brand-primary hover:bg-brand-primary hover:text-black transition-all cursor-pointer shadow-[0_0_10px_rgba(0,242,255,0.15)]"
                title="Connect Account"
              >
                <UserIcon size={18} />
              </button>
              <div className="absolute left-full ml-3 bottom-0 invisible opacity-0 scale-95 group-hover/logincol:visible group-hover/logincol:opacity-100 group-hover/logincol:scale-100 bg-black/95 border border-brand-primary/30 text-brand-primary text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1.5 rounded-xl whitespace-nowrap shadow-[0_0_15px_rgba(0,242,255,0.25)] pointer-events-none transition-all duration-200 z-50">
                <div className="font-bold text-white mb-1">Guest Explorer</div>
                <div>Level {level} • {xpPercent}% XP</div>
                <div className="text-[8px] text-white/50 mt-1">CLICK TO CONNECT</div>
              </div>
            </div>
          )
        )}
      </div>
    </motion.aside>
  );
}
