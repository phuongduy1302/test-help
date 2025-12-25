
import React from 'react';
import { Employee, Task, TaskStatus } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Users, CheckCircle, Clock, Zap } from 'lucide-react';

interface DashboardProps {
  employees: Employee[];
  tasks: Task[];
}

// Fire & Tech Colors: Red, Orange, Purple, Pink
const COLORS = ['#ef4444', '#f97316', '#8b5cf6', '#ec4899'];

const Dashboard: React.FC<DashboardProps> = ({ employees, tasks }) => {
  // Calculate stats
  const totalEmployees = employees.length;
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === TaskStatus.DONE).length;
  const inProgressTasks = tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length;
  
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Prepare chart data
  const statusData = [
    { name: 'Hoàn thành', value: completedTasks },
    { name: 'Đang làm', value: inProgressTasks },
    { name: 'Chờ duyệt', value: tasks.filter(t => t.status === TaskStatus.REVIEW).length },
    { name: 'Cần làm', value: tasks.filter(t => t.status === TaskStatus.TODO).length },
  ];

  const employeePerformance = employees.map(emp => ({
    name: emp.name.split(' ').pop(), // Last name
    score: emp.performanceScore,
    kpi: emp.kpi
  }));

  const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-start justify-between hover:shadow-md transition-shadow relative overflow-hidden group">
      {/* Decorative background circle */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 group-hover:scale-110 transition-transform ${color.bg.replace('bg-', 'bg-')}`}></div>
      
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
        <p className={`text-xs font-bold mt-2 ${color.text} flex items-center gap-1`}>
            {subtext}
        </p>
      </div>
      <div className={`p-3 rounded-xl shadow-sm ${color.bg} ${color.text}`}>
        <Icon size={24} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
             <Zap size={24} className="text-orange-500 fill-orange-500" />
             Tổng quan hệ thống
          </h2>
          <p className="text-slate-500">Chào mừng trở lại, <span className="font-bold text-slate-700">Administrator</span>.</p>
        </div>
        <div className="bg-gradient-to-r from-red-50 to-orange-50 text-red-700 border border-red-100 px-4 py-2 rounded-lg text-sm font-bold shadow-sm">
          {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Tổng nhân sự" 
          value={totalEmployees} 
          subtext="+2 trong tháng này" 
          icon={Users} 
          color={{ bg: 'bg-red-100', text: 'text-red-600' }} 
        />
        <StatCard 
          title="Công việc" 
          value={totalTasks} 
          subtext={`${completionRate}% đã hoàn thành`} 
          icon={CheckCircle} 
          color={{ bg: 'bg-orange-100', text: 'text-orange-600' }} 
        />
        <StatCard 
          title="Hiệu suất TB" 
          value="85.5" 
          subtext="Tăng 1.2% so với tuần trước" 
          icon={TrendingUp} 
          color={{ bg: 'bg-purple-100', text: 'text-purple-600' }} 
        />
        <StatCard 
          title="Giờ làm việc" 
          value="164h" 
          subtext="Trung bình tuần này" 
          icon={Clock} 
          color={{ bg: 'bg-pink-100', text: 'text-pink-600' }} 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 lg:col-span-2">
          <h3 className="text-lg font-bold text-slate-800 mb-6 border-l-4 border-red-500 pl-3">Hiệu suất nhân viên (Top 4)</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={employeePerformance} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 500}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  cursor={{fill: '#fff1f2'}}
                  contentStyle={{borderRadius: '12px', border: '1px solid #fee2e2', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                {/* Fire Gradient Definition */}
                <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#ef4444" stopOpacity={1}/>
                        <stop offset="100%" stopColor="#f97316" stopOpacity={1}/>
                    </linearGradient>
                    <linearGradient id="colorKpi" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity={1}/>
                        <stop offset="100%" stopColor="#ec4899" stopOpacity={1}/>
                    </linearGradient>
                </defs>
                <Bar dataKey="score" name="Điểm hiệu suất" fill="url(#colorScore)" radius={[6, 6, 0, 0]} barSize={30} />
                <Bar dataKey="kpi" name="KPI (%)" fill="url(#colorKpi)" radius={[6, 6, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Task Distribution */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6 border-l-4 border-orange-500 pl-3">Trạng thái công việc</h3>
          <div className="h-64 w-full flex items-center justify-center">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}} />
                </PieChart>
             </ResponsiveContainer>
          </div>
          <div className="space-y-3 mt-4">
            {statusData.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: COLORS[index] }}></div>
                  <span className="text-sm font-medium text-slate-600">{item.name}</span>
                </div>
                <span className="text-sm font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
