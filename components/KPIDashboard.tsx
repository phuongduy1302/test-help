import React, { useState } from 'react';
import { Employee, Task, Role, TaskStatus } from '../types';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend, Cell, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { Trophy, TrendingUp, Target, Award, Users, Briefcase, Star, ArrowUpRight, ArrowDownRight, MessageCircle } from 'lucide-react';

interface KPIDashboardProps {
  employees: Employee[];
  tasks: Task[];
  currentUser: Employee;
}

const KPIDashboard: React.FC<KPIDashboardProps> = ({ employees, tasks, currentUser }) => {
  const isAdminOrManager = currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER;
  const [activeView, setActiveView] = useState<'personal' | 'company'>(isAdminOrManager ? 'company' : 'personal');

  // --- Personal Metrics Calculation ---
  const myTasks = tasks.filter(t => t.assigneeId === currentUser.id);
  const completedTasks = myTasks.filter(t => t.status === TaskStatus.DONE).length;
  const totalMyTasks = myTasks.length;
  const completionRate = totalMyTasks > 0 ? Math.round((completedTasks / totalMyTasks) * 100) : 0;
  
  // Mock Data for Personal Trends
  const personalTrendData = [
    { month: 'T5', score: 78, tasks: 12 },
    { month: 'T6', score: 82, tasks: 15 },
    { month: 'T7', score: 80, tasks: 14 },
    { month: 'T8', score: 85, tasks: 18 },
    { month: 'T9', score: 88, tasks: 20 },
    { month: 'T10', score: currentUser.performanceScore, tasks: completedTasks }
  ];

  // Mock Data for Radar Chart (Skills)
  const skillsData = [
    { subject: 'Tiến độ', A: currentUser.performanceScore, fullMark: 100 },
    { subject: 'Chất lượng', A: currentUser.kpi, fullMark: 100 },
    { subject: 'Teamwork', A: 85, fullMark: 100 },
    { subject: 'Sáng tạo', A: 75, fullMark: 100 },
    { subject: 'Kỷ luật', A: 90, fullMark: 100 },
  ];

  // --- Company Metrics Calculation ---
  const avgCompanyKPI = Math.round(employees.reduce((acc, curr) => acc + curr.kpi, 0) / employees.length);
  const avgPerformance = Math.round(employees.reduce((acc, curr) => acc + curr.performanceScore, 0) / employees.length);

  // Group by Department
  const deptStats = employees.reduce((acc, curr) => {
    if (!acc[curr.department]) {
      acc[curr.department] = { name: curr.department, totalKPI: 0, count: 0, totalScore: 0 };
    }
    acc[curr.department].totalKPI += curr.kpi;
    acc[curr.department].totalScore += curr.performanceScore;
    acc[curr.department].count += 1;
    return acc;
  }, {} as Record<string, any>);

  const deptChartData = Object.values(deptStats).map((d: any) => ({
    name: d.name,
    avgKPI: Math.round(d.totalKPI / d.count),
    avgScore: Math.round(d.totalScore / d.count)
  }));

  // Chat KPI Data
  const chatKpiData = employees.map(e => ({
      name: e.name,
      sent: e.messageCount || 0,
      viewed: e.chatViewCount || 0,
      role: e.role
  })).sort((a,b) => b.viewed - a.viewed);

  // Mock Company Trend
  const companyTrendData = [
    { month: 'Tháng 5', revenue: 4000, kpi: 75 },
    { month: 'Tháng 6', revenue: 3000, kpi: 78 },
    { month: 'Tháng 7', revenue: 2000, kpi: 72 },
    { month: 'Tháng 8', revenue: 2780, kpi: 80 },
    { month: 'Tháng 9', revenue: 1890, kpi: 85 },
    { month: 'Tháng 10', revenue: 2390, kpi: 88 },
  ];

  const topEmployees = [...employees].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, 3);

  const StatCard = ({ title, value, subtext, icon: Icon, color, trend }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 relative overflow-hidden group hover:shadow-md transition-all">
      <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity ${color.text}`}>
          <Icon size={64} />
      </div>
      <div className="relative z-10">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 ${color.bg} ${color.text}`}>
            <Icon size={20} />
        </div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <div className="flex items-end gap-3">
            <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
            {trend && (
                <div className={`flex items-center text-xs font-bold mb-1.5 ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <p className="text-xs text-slate-400 mt-2">{subtext}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">KPI & Hiệu suất</h2>
          <p className="text-slate-500">Theo dõi chỉ số hiệu quả công việc chính (KPI) và xu hướng phát triển.</p>
        </div>
        
        {isAdminOrManager && (
            <div className="bg-slate-100 p-1 rounded-lg flex">
                <button 
                    onClick={() => setActiveView('personal')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeView === 'personal' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Cá nhân
                </button>
                <button 
                    onClick={() => setActiveView('company')}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeView === 'company' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Toàn công ty
                </button>
            </div>
        )}
      </div>

      {activeView === 'personal' ? (
        <>
            {/* Personal Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="Điểm hiệu suất" 
                    value={currentUser.performanceScore} 
                    subtext="Xếp hạng: Tốt"
                    icon={Award} 
                    color={{ bg: 'bg-indigo-100', text: 'text-indigo-600' }}
                    trend={2.5}
                />
                <StatCard 
                    title="Hoàn thành KPI" 
                    value={`${currentUser.kpi}%`} 
                    subtext="Mục tiêu: 100%" 
                    icon={Target} 
                    color={{ bg: 'bg-emerald-100', text: 'text-emerald-600' }}
                    trend={5.0}
                />
                <StatCard 
                    title="Công việc hoàn tất" 
                    value={completedTasks} 
                    subtext={`Tổng giao: ${totalMyTasks}`} 
                    icon={Briefcase} 
                    color={{ bg: 'bg-blue-100', text: 'text-blue-600' }}
                />
                <StatCard 
                    title="Đánh giá TB" 
                    value="4.8/5" 
                    subtext="Từ 12 phản hồi" 
                    icon={Star} 
                    color={{ bg: 'bg-amber-100', text: 'text-amber-600' }}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* KPI Trend Chart */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <TrendingUp size={18} className="text-slate-400" /> Xu hướng hiệu suất 6 tháng
                    </h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={personalTrendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
                                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Area type="monotone" dataKey="score" stroke="#8b5cf6" fillOpacity={1} fill="url(#colorScore)" strokeWidth={3} name="Điểm hiệu suất" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Radar Chart Skills */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6 text-center">Biểu đồ năng lực</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={skillsData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 12 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                                <Radar name="My Skills" dataKey="A" stroke="#ef4444" strokeWidth={2} fill="#ef4444" fillOpacity={0.3} />
                                <Tooltip />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </>
      ) : (
        <>
            {/* Company Overview - Admin View */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-6 text-white shadow-lg">
                    <h3 className="text-slate-400 text-sm font-medium mb-2">KPI Toàn công ty</h3>
                    <div className="flex items-end gap-3 mb-4">
                        <span className="text-4xl font-bold">{avgCompanyKPI}%</span>
                        <span className="text-emerald-400 text-sm font-bold flex items-center mb-1">
                            <ArrowUpRight size={16} /> +4.2%
                        </span>
                    </div>
                    <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full" style={{width: `${avgCompanyKPI}%`}}></div>
                    </div>
                    <p className="text-slate-400 text-xs mt-3">Mục tiêu tháng: 85%</p>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                    <h3 className="text-slate-500 text-sm font-medium mb-2">Điểm hiệu suất TB</h3>
                    <div className="flex items-end gap-3 mb-4">
                        <span className="text-4xl font-bold text-slate-800">{avgPerformance}</span>
                        <span className="text-slate-400 text-xs font-medium mb-1">/ 100</span>
                    </div>
                    <div className="flex justify-between text-xs text-slate-500 mt-6">
                        <span>Thấp nhất: 75</span>
                        <span>Cao nhất: 100</span>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
                    <h3 className="text-slate-500 text-sm font-medium">Nhân sự xuất sắc (Tháng 10)</h3>
                    <div className="flex items-center gap-4 mt-4">
                        <div className="relative">
                            <img src={topEmployees[0].avatar} className="w-14 h-14 rounded-full border-4 border-amber-100" alt="" />
                            <div className="absolute -top-2 -right-2 bg-amber-400 text-white p-1 rounded-full shadow-sm">
                                <Trophy size={12} fill="currentColor" />
                            </div>
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 text-lg">{topEmployees[0].name}</p>
                            <p className="text-xs text-slate-500">{topEmployees[0].role}</p>
                            <p className="text-xs font-bold text-emerald-600 mt-1">Score: {topEmployees[0].performanceScore}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Department Comparison */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6">Hiệu suất theo phòng ban</h3>
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={deptChartData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" width={100} tick={{fontSize: 12, fill: '#64748b'}} />
                                <Tooltip cursor={{fill: '#f8fafc'}} />
                                <Legend />
                                <Bar dataKey="avgKPI" name="KPI Trung bình" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                                <Bar dataKey="avgScore" name="Điểm hiệu suất" fill="#10b981" radius={[0, 4, 4, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chat Interaction KPI */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                         <MessageCircle size={18} className="text-violet-500" /> Tương tác Chat & Hỗ trợ
                    </h3>
                    <div className="h-80">
                         <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chatKpiData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                                <XAxis dataKey="name" tick={{fontSize: 10, fill: '#64748b'}} interval={0} />
                                <YAxis />
                                <Tooltip cursor={{fill: '#f8fafc'}} />
                                <Legend />
                                <Bar dataKey="viewed" name="Lượt xem (Quan tâm)" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="sent" name="Tin nhắn gửi đi" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                    <p className="text-xs text-center text-slate-400 mt-2">Đánh giá mức độ phản hồi và theo dõi công việc trên hệ thống chat</p>
                </div>
            </div>

            {/* Top Employees Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-6 border-b border-slate-100">
                    <h3 className="font-bold text-slate-800">Bảng xếp hạng nhân sự</h3>
                </div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 w-16">#</th>
                            <th className="px-6 py-4">Nhân viên</th>
                            <th className="px-6 py-4">Phòng ban</th>
                            <th className="px-6 py-4">Hoàn thành Task</th>
                            <th className="px-6 py-4">Tương tác Chat</th>
                            <th className="px-6 py-4">Điểm</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {topEmployees.map((emp, index) => (
                            <tr key={emp.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-bold text-slate-400">
                                    {index + 1}
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <img src={emp.avatar} className="w-8 h-8 rounded-full" alt="" />
                                        <span className="font-bold text-slate-700">{emp.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-slate-600">{emp.department}</td>
                                <td className="px-6 py-4 font-medium text-blue-600">{emp.completedTasks}</td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-col text-xs">
                                        <span className="font-bold text-violet-600">{emp.chatViewCount} views</span>
                                        <span className="text-slate-400">{emp.messageCount} msgs</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-bold text-slate-800">{emp.performanceScore}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
      )}
    </div>
  );
};

export default KPIDashboard;