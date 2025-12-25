
import React, { useState } from 'react';
import { Employee, Role } from '../types';
import { User, Lock, ArrowRight, AlertCircle, ShieldCheck, CheckCircle2, Globe, Building2, Briefcase, Flame, Zap } from 'lucide-react';

interface LoginProps {
  onLogin: (user: Employee) => void;
  employees: Employee[];
}

const Login: React.FC<LoginProps> = ({ onLogin, employees }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      // Trim inputs to avoid accidental whitespace errors
      const safeUsername = username.trim();
      const safePassword = password.trim();

      // 1. Try to find user in existing data
      let user = employees.find(
        (emp) => emp.username === safeUsername && emp.password === safePassword
      );

      // 2. Emergency Fallback / Hardcoded Admin Access
      // This ensures Admin can ALWAYS login even if database is empty or corrupted
      if (!user && safeUsername === 'admin' && safePassword === 'Cag789') {
          console.warn("⚠️ Using Emergency Admin Login");
          user = {
            id: 'admin01',
            username: 'admin',
            password: 'Cag789',
            accessRole: Role.ADMIN,
            name: 'Administrator',
            role: 'Giám đốc Điều hành',
            department: 'Ban Giám Đốc',
            avatar: 'https://ui-avatars.com/api/?name=Admin&background=ef4444&color=fff',
            email: 'admin@cagpro.vn',
            phone: '0900000000',
            performanceScore: 100,
            completedTasks: 0,
            kpi: 100,
            isOnline: true,
            isActive: true
          };
      }

      if (user) {
        if (user.isActive === false) {
            setError('Tài khoản này đã bị vô hiệu hóa.');
            setIsLoading(false);
        } else {
            onLogin(user);
        }
      } else {
        setError('Tên đăng nhập hoặc mật khẩu không chính xác.');
        setIsLoading(false);
      }
    }, 800);
  };

  const CAG_LOGO_URL = "https://cagboot.com/upload/CAG%20PRO%20cloud%20R.png";

  return (
    <div className="min-h-screen flex w-full bg-white font-sans">
      {/* Left Side - Enterprise Branding (Fire/Magma Theme) */}
      <div className="hidden lg:flex lg:w-5/12 relative bg-slate-950 overflow-hidden flex-col justify-between p-12 text-white">
        {/* Background Effects - Deep Red & Purple Magma */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#450a0a] to-purple-950 z-0"></div>
        <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] z-0"></div>
        
        {/* Glowing Orbs (Fire & RGB Energy) */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-red-600 rounded-full mix-blend-overlay filter blur-3xl opacity-40 animate-pulse"></div>
        <div className="absolute bottom-24 -left-24 w-80 h-80 bg-orange-500 rounded-full mix-blend-overlay filter blur-3xl opacity-30 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-600 rounded-full mix-blend-overlay filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>

        {/* Content */}
        <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
                <div className="w-12 h-12 bg-gradient-to-br from-red-600 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/40 border border-white/10">
                    <Flame size={24} className="text-white fill-white" />
                </div>
                <div>
                    <span className="block font-bold text-xl tracking-wide text-white">CAG PRO</span>
                    <span className="block text-[10px] text-orange-200 tracking-[0.2em] uppercase">Enterprise System</span>
                </div>
            </div>

            <h1 className="text-5xl font-bold leading-tight mb-6">
                Đánh thức <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-orange-400 to-purple-400">
                    Hỏa Khí Doanh Nghiệp
                </span>
            </h1>
            
            <p className="text-slate-300 text-lg mb-8 max-w-sm leading-relaxed border-l-4 border-red-500 pl-4">
                Năng lượng quản trị bứt phá, tốc độ xử lý vượt trội và bảo mật tuyệt đối.
            </p>

            <div className="space-y-5">
                <div className="flex items-center gap-4 group">
                    <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 group-hover:bg-red-500/20 transition-colors">
                        <Zap className="text-red-400 shrink-0" size={20} fill="currentColor" />
                    </div>
                    <div>
                        <span className="block text-slate-100 font-bold text-sm">Tốc độ & Hiệu suất</span>
                        <span className="block text-slate-400 text-xs">Xử lý tác vụ thời gian thực</span>
                    </div>
                </div>
                <div className="flex items-center gap-4 group">
                    <div className="p-2 rounded-lg bg-orange-500/10 border border-orange-500/20 group-hover:bg-orange-500/20 transition-colors">
                        <CheckCircle2 className="text-orange-400 shrink-0" size={20} />
                    </div>
                    <div>
                        <span className="block text-slate-100 font-bold text-sm">Chính xác & Minh bạch</span>
                        <span className="block text-slate-400 text-xs">Hệ thống báo cáo thông minh</span>
                    </div>
                </div>
                <div className="flex items-center gap-4 group">
                    <div className="p-2 rounded-lg bg-purple-500/10 border border-purple-500/20 group-hover:bg-purple-500/20 transition-colors">
                        <ShieldCheck className="text-purple-400 shrink-0" size={20} />
                    </div>
                    <div>
                        <span className="block text-slate-100 font-bold text-sm">Bảo mật cấp cao</span>
                        <span className="block text-slate-400 text-xs">Bảo vệ dữ liệu toàn diện</span>
                    </div>
                </div>
            </div>
        </div>

        <div className="relative z-10 flex justify-between items-end text-xs font-medium uppercase tracking-widest border-t border-white/10 pt-6">
            <span className="text-slate-400">© 2026 CAG Pro</span>
            <div className="flex items-center gap-2 text-red-400">
                <ShieldCheck size={14} /> Secured by Luong Vinh
            </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-7/12 flex items-center justify-center p-8 bg-white relative">
        {/* Subtle background decoration (Fire sparks) */}
        <div className="absolute top-0 right-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute -top-10 -right-10 w-96 h-96 bg-red-100/50 rounded-full blur-3xl opacity-50"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-100/50 rounded-full blur-3xl opacity-50"></div>
        </div>

        <div className="w-full max-w-md bg-white p-10 rounded-3xl shadow-[0_20px_60px_-15px_rgba(239,68,68,0.15)] border border-red-50 z-10 relative">
            <div className="text-center mb-10">
                <img src={CAG_LOGO_URL} alt="CAG Pro" className="h-20 mx-auto mb-4 object-contain drop-shadow-md" />
                <h2 className="text-2xl font-bold text-slate-800">Đăng nhập Hệ thống</h2>
                <div className="flex justify-center gap-1 mt-3">
                    <div className="h-1 w-8 bg-red-500 rounded-full"></div>
                    <div className="h-1 w-4 bg-orange-500 rounded-full"></div>
                    <div className="h-1 w-2 bg-purple-500 rounded-full"></div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm flex items-start gap-3 border border-red-100 animate-shake shadow-sm">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    <div>
                        <p className="font-bold">Đăng nhập thất bại</p>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            <div className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">Tài khoản</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-red-500 transition-colors">
                            <User size={20} />
                        </div>
                        <input
                            type="text"
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-slate-800 font-medium placeholder:text-slate-400"
                            placeholder="Nhập tên đăng nhập"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5 ml-1">Mật khẩu</label>
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-red-500 transition-colors">
                            <Lock size={20} />
                        </div>
                        <input
                            type="password"
                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 transition-all text-slate-800 font-medium placeholder:text-slate-400"
                            placeholder="Nhập mật khẩu"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer group">
                    <div 
                        className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${rememberMe ? 'bg-gradient-to-r from-red-500 to-orange-500 border-transparent' : 'bg-white border-slate-300 group-hover:border-red-400'}`}
                        onClick={() => setRememberMe(!rememberMe)}
                    >
                        {rememberMe && <CheckCircle2 size={14} className="text-white" />}
                    </div>
                    <span className="text-sm text-slate-600 select-none group-hover:text-red-600 transition-colors" onClick={() => setRememberMe(!rememberMe)}>Ghi nhớ</span>
                </label>
                <a href="#" className="text-sm font-bold text-red-600 hover:text-red-700 hover:underline">Quên mật khẩu?</a>
            </div>

            <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-red-600 via-orange-600 to-red-600 bg-[length:200%_auto] hover:bg-right text-white py-3.5 rounded-xl font-bold hover:shadow-lg hover:shadow-orange-500/30 focus:ring-4 focus:ring-red-200 transition-all duration-500 flex items-center justify-center gap-2 mt-2 transform active:scale-[0.99]"
            >
                {isLoading ? (
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                ) : (
                <>
                    Đăng Nhập Ngay
                    <ArrowRight size={18} />
                </>
                )}
            </button>
            </form>

            <div className="mt-10 pt-6 border-t border-slate-100 flex justify-center gap-8 text-slate-400">
                <a href="#" className="hover:text-red-600 transition-colors flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-wider">
                    <Globe size={20} /> Website
                </a>
                <a href="#" className="hover:text-orange-600 transition-colors flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-wider">
                    <Briefcase size={20} /> Support
                </a>
                <a href="#" className="hover:text-purple-600 transition-colors flex flex-col items-center gap-1 text-[10px] font-medium uppercase tracking-wider">
                    <ShieldCheck size={20} /> Policy
                </a>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
