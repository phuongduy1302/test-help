
import React from 'react';
import { NavItem, Role } from '../types';
import { LayoutDashboard, Users, CheckSquare, BarChart3, Settings, LogOut, Briefcase, Headset, ClipboardList, MessageCircle, Clock, Hammer, UserCog, Database, ShieldCheck } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  userRole: Role;
  onLogout: () => void;
  onOpenProfile?: () => void; // New prop
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, userRole, onLogout, onOpenProfile }) => {
  const navItems: NavItem[] = [
    { 
      id: 'dashboard', 
      label: 'Tổng quan', 
      icon: LayoutDashboard 
    },
    { 
      id: 'chat',
      label: 'Thảo luận & Chat',
      icon: MessageCircle
    },
    {
      id: 'timekeeping',
      label: 'Chấm công & Phép',
      icon: Clock
    },
    {
      id: 'projects',
      label: 'Thi công / Dự án',
      icon: Hammer,
      allowedRoles: [Role.ADMIN, Role.MANAGER, Role.OPERATOR, Role.SUPPORT]
    },
    { 
      id: 'reports', 
      label: 'KPI & Báo cáo', 
      icon: BarChart3,
      // Allowed for everyone so they can see personal KPI
    },
    { 
      id: 'crm', 
      label: 'Khách hàng', 
      icon: Briefcase,
      allowedRoles: [Role.ADMIN, Role.SALES, Role.OPERATOR]
    },
    { 
      id: 'support', 
      label: 'Trung tâm Hỗ trợ', 
      icon: Headset,
      allowedRoles: [Role.ADMIN, Role.OPERATOR, Role.SUPPORT, Role.DEV]
    },
    { 
      id: 'tasks', 
      label: 'Công việc chung', 
      icon: CheckSquare 
    },
    { 
      id: 'my-tasks', 
      label: 'Công việc cá nhân', 
      icon: ClipboardList,
      allowedRoles: [Role.ADMIN, Role.MANAGER] // Only Manager+ can see this dedicated tab per requirement
    },
    { 
      id: 'employees', 
      label: 'Nhân sự', 
      icon: Users,
      allowedRoles: [Role.ADMIN] // Only Admin manages HR now
    },
    {
        id: 'settings',
        label: 'Cài đặt hệ thống',
        icon: Database,
        allowedRoles: [Role.ADMIN]
    }
  ];

  const CAG_LOGO_URL = "https://cagboot.com/upload/CAG%20PRO%20cloud%20R.png";

  return (
    // Fire Theme Background: Dark Slate to Deep Red gradient
    <div className="w-64 bg-gradient-to-b from-slate-950 via-[#2d0a0a] to-[#450a0a] text-white flex flex-col h-screen fixed left-0 top-0 shadow-2xl z-50 border-r border-red-900/30">
      <div className="p-6 border-b border-red-900/20 flex flex-col items-center gap-3 bg-white/5 backdrop-blur-sm">
        <div className="w-full flex justify-center py-2">
            <img 
                src={CAG_LOGO_URL} 
                alt="CAG Pro" 
                className="h-10 object-contain drop-shadow-[0_0_10px_rgba(239,68,68,0.6)]"
            />
        </div>
      </div>
      
      <div className="px-6 py-3 bg-red-950/20 border-b border-red-900/20 flex justify-between items-center">
        <p className="text-[10px] text-red-200/70 uppercase font-bold tracking-widest">Menu</p>
        <span className="text-[10px] bg-gradient-to-r from-red-600 to-orange-600 px-2 py-0.5 rounded text-white font-bold shadow-sm border border-red-500/50">{userRole}</span>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1.5 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => {
          // RBAC Check
          if (item.allowedRoles && !item.allowedRoles.includes(userRole)) {
            return null;
          }

          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
                isActive
                  ? 'bg-gradient-to-r from-[#ef4444] to-[#f97316] text-white shadow-lg shadow-red-600/20 translate-x-1'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white hover:shadow-inner'
              }`}
            >
              <Icon size={20} className={isActive ? 'animate-pulse' : 'group-hover:text-red-400 transition-colors'} />
              <span className={`font-medium ${isActive ? 'tracking-wide' : ''}`}>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-red-900/20 space-y-2 bg-black/20">
        {onOpenProfile && (
            <button 
                onClick={onOpenProfile}
                className="w-full flex items-center gap-3 px-4 py-3 text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-colors"
            >
                <UserCog size={20} />
                <span>Tài khoản</span>
            </button>
        )}
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:text-red-200 hover:bg-red-950/50 rounded-xl transition-colors"
        >
          <LogOut size={20} />
          <span>Đăng xuất</span>
        </button>
        
        {/* Footer Info */}
        <div className="pt-4 text-center">
            <p className="text-[10px] text-slate-500 font-medium">© 2026 CAG Pro</p>
            <p className="text-[10px] text-red-500/60 font-bold flex items-center justify-center gap-1 mt-1">
                <ShieldCheck size={10} /> Secured by Luong Vinh
            </p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
