
import React, { useState } from 'react';
import { Employee, Task, Role, LeaveRequest } from '../types';
import { Mail, Phone, MoreHorizontal, Sparkles, X, ShieldAlert, UserPlus, Circle, Filter, Pencil, Calendar as CalendarIcon, List, ChevronLeft, ChevronRight, Activity, Power, KeyRound, Briefcase, Clock, Lock, CheckSquare, Settings, User } from 'lucide-react';
import { generateEmployeeReview } from '../services/geminiService';

interface EmployeeListProps {
  employees: Employee[];
  tasks: Task[];
  leaveRequests: LeaveRequest[];
  currentUser: Employee;
  onUpdateScore: (id: string, newScore: number) => void;
  onAddEmployee?: (emp: Employee) => void;
  onUpdateEmployee?: (emp: Employee) => void;
}

// Definition of granular permissions
const AVAILABLE_PERMISSIONS = [
    { code: 'hrm_manage', label: 'Quản lý Nhân sự (Full)', group: 'Hệ thống' },
    { code: 'system_settings', label: 'Cấu hình Hệ thống', group: 'Hệ thống' },
    { code: 'task_full', label: 'Quản lý Công việc (Giao/Xóa)', group: 'Công việc' },
    { code: 'crm_manage', label: 'Quản lý Khách hàng', group: 'Kinh doanh' },
    { code: 'finance_view', label: 'Xem Lương & Chấm công Admin', group: 'Tài chính' },
    { code: 'report_view', label: 'Xem Báo cáo & KPI Toàn cty', group: 'Báo cáo' },
    { code: 'chat_admin', label: 'Quản trị Chat (Tạo nhóm/Xem tất cả)', group: 'Giao tiếp' },
    { code: 'project_manage', label: 'Quản lý Dự án Thi công', group: 'Dự án' }
];

const EmployeeList: React.FC<EmployeeListProps> = ({ employees, tasks, leaveRequests, currentUser, onUpdateScore, onAddEmployee, onUpdateEmployee }) => {
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [aiReview, setAiReview] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  
  // Tab State instead of ViewMode
  const [activeTab, setActiveTab] = useState<'list' | 'schedule'>('list');
  
  // Calendar State
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [filterDept, setFilterDept] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'online' | 'working' | 'inactive'>('all');

  // Form State
  const [empId, setEmpId] = useState('');
  const [empName, setEmpName] = useState('');
  const [empUsername, setEmpUsername] = useState('');
  const [empPassword, setEmpPassword] = useState('');
  const [empRole, setEmpRole] = useState('');
  const [empDept, setEmpDept] = useState('');
  const [empAccessRole, setEmpAccessRole] = useState<Role>(Role.OPERATOR);
  const [empPhone, setEmpPhone] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empAvatar, setEmpAvatar] = useState('');
  const [empScore, setEmpScore] = useState(80);
  const [empCompleted, setEmpCompleted] = useState(0);
  const [empIsActive, setEmpIsActive] = useState(true);
  const [empPermissions, setEmpPermissions] = useState<string[]>([]);

  // Permission Checks
  const canEditScore = currentUser.accessRole === Role.ADMIN;
  const canGenerateReview = currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER;
  const canManageEmployee = currentUser.accessRole === Role.ADMIN;

  // Department List for Filter
  const uniqueDepartments = Array.from(new Set(employees.map(e => e.department)));
  
  // Apply Filters
  const filteredEmployees = employees.filter(e => {
      const deptMatch = filterDept === 'all' || e.department === filterDept;
      const statusMatch = filterStatus === 'all' 
          ? true 
          : filterStatus === 'online' 
              ? e.isOnline 
              : filterStatus === 'working' 
                  ? !!e.currentAttendance 
                  : e.isActive === false; // 'inactive'
      return deptMatch && statusMatch;
  });

  const handleGenerateReview = async (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsLoadingAi(true);
    setAiReview('');
    
    // Simulate AI delay for UX or call real API
    const review = await generateEmployeeReview(employee, tasks);
    setAiReview(review);
    setIsLoadingAi(false);
  };

  const closeModal = () => {
    setSelectedEmployee(null);
    setAiReview('');
  };

  const openAddModal = () => {
      setModalMode('add');
      setEmpId(`emp-${Date.now()}`);
      setEmpName(''); setEmpUsername(''); setEmpPassword('');
      setEmpRole(''); setEmpDept(''); setEmpAccessRole(Role.OPERATOR);
      setEmpPhone(''); setEmpEmail(''); setEmpAvatar('');
      setEmpIsActive(true);
      setEmpPermissions([]);
      setIsModalOpen(true);
  }

  const openEditModal = (emp: Employee) => {
      setModalMode('edit');
      setEmpId(emp.id);
      setEmpName(emp.name);
      setEmpUsername(emp.username);
      setEmpPassword(emp.password || '');
      setEmpRole(emp.role);
      setEmpDept(emp.department);
      setEmpAccessRole(emp.accessRole);
      setEmpPhone(emp.phone);
      setEmpEmail(emp.email);
      setEmpAvatar(emp.avatar);
      setEmpScore(emp.performanceScore);
      setEmpCompleted(emp.completedTasks);
      setEmpIsActive(emp.isActive ?? true);
      setEmpPermissions(emp.customPermissions || []);
      setIsModalOpen(true);
  }

  const handleResetPassword = () => {
      const newPass = prompt("Nhập mật khẩu mới cho nhân viên này:", "123456");
      if (newPass) {
          setEmpPassword(newPass);
          alert("Đã đặt lại mật khẩu tạm thời. Vui lòng bấm 'Cập nhật' để lưu.");
      }
  }

  const togglePermission = (code: string) => {
      setEmpPermissions(prev => 
          prev.includes(code) ? prev.filter(p => p !== code) : [...prev, code]
      );
  }

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Check for duplicate username (exclude self)
      const existingUser = employees.find(e => e.username === empUsername && e.id !== empId);
      if (existingUser) {
          alert(`Tên đăng nhập "${empUsername}" đã tồn tại. Vui lòng chọn tên khác.`);
          return;
      }

      const empData: Employee = {
          id: empId,
          name: empName,
          username: empUsername,
          password: empPassword,
          role: empRole,
          department: empDept,
          accessRole: empAccessRole,
          email: empEmail,
          phone: empPhone,
          avatar: modalMode === 'add' ? `https://ui-avatars.com/api/?name=${encodeURIComponent(empName)}&background=random&color=fff` : empAvatar,
          performanceScore: modalMode === 'add' ? 80 : empScore,
          completedTasks: modalMode === 'add' ? 0 : empCompleted,
          kpi: modalMode === 'add' ? 0 : 0, 
          isOnline: modalMode === 'add' ? false : undefined,
          isActive: empIsActive,
          customPermissions: empPermissions
      };

      if (modalMode === 'add' && onAddEmployee) {
          onAddEmployee(empData);
      } else if (modalMode === 'edit' && onUpdateEmployee) {
          onUpdateEmployee(empData);
      }

      setIsModalOpen(false);
  }

  // Calendar Logic
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 is Sunday
  
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const renderCalendarCell = (day: number) => {
      if (!day) return null;
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      const isToday = dateStr === new Date().toISOString().split('T')[0];
      
      const dayTasks = tasks.filter(t => t.dueDate.startsWith(dateStr));
      const dayLeaves = leaveRequests.filter(l => {
          if (l.status !== 'Approved') return false;
          const start = new Date(l.startDate).setHours(0,0,0,0);
          const end = new Date(l.endDate).setHours(23,59,59,999);
          const current = date.getTime();
          return current >= start && current <= end;
      });

      return (
          <div className={`h-full w-full p-2 transition-colors ${isToday ? 'bg-amber-50' : 'hover:bg-slate-50'}`}>
              <div className={`text-xs font-bold mb-1 ${isToday ? 'text-amber-600' : 'text-slate-500'}`}>{day}</div>
              <div className="space-y-1 overflow-y-auto max-h-[80px] custom-scrollbar">
                  {dayLeaves.map(leave => {
                      const emp = employees.find(e => e.id === leave.employeeId);
                      return (
                          <div key={leave.id} className="text-[10px] bg-red-100 text-red-700 border border-red-200 px-1.5 py-0.5 rounded truncate font-medium flex items-center gap-1" title={`${emp?.name} - ${leave.type}`}>
                              <span>✈️</span> {emp?.name}
                          </div>
                      );
                  })}
                  {dayTasks.map(task => {
                      const assignee = employees.find(e => e.id === task.assigneeId);
                      return (
                          <div key={task.id} className="text-[10px] bg-blue-100 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded truncate font-medium" title={`${task.title} (${assignee?.name})`}>
                              📝 {task.title}
                          </div>
                      );
                  })}
              </div>
          </div>
      );
  };

  // Group permissions by 'group' field
  const groupedPermissions = AVAILABLE_PERMISSIONS.reduce((acc, perm) => {
      if (!acc[perm.group]) acc[perm.group] = [];
      acc[perm.group].push(perm);
      return acc;
  }, {} as Record<string, typeof AVAILABLE_PERMISSIONS>);

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Quản lý Nhân sự</h2>
           <p className="text-slate-500 text-sm mt-1">Danh sách nhân viên, phân quyền và lịch làm việc toàn công ty.</p>
        </div>
        
        {canManageEmployee && (
            <button 
                onClick={openAddModal}
                className="bg-[#ef4444] hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-red-500/20 flex items-center gap-2 whitespace-nowrap"
            >
                <UserPlus size={18} />
                Thêm nhân viên
            </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mb-6 bg-white rounded-t-xl px-2 pt-2">
          <button 
            onClick={() => setActiveTab('list')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${
                activeTab === 'list' 
                ? 'border-[#ef4444] text-[#ef4444]' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
              <List size={18} />
              Danh sách nhân viên
          </button>
          <button 
            onClick={() => setActiveTab('schedule')}
            className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${
                activeTab === 'schedule' 
                ? 'border-[#ef4444] text-[#ef4444]' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
              <CalendarIcon size={18} />
              Lịch làm việc chung
          </button>
      </div>

      {/* LIST VIEW */}
      {activeTab === 'list' && (
        <>
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <Filter size={16} className="text-slate-400" />
                    <select 
                        value={filterDept} 
                        onChange={(e) => setFilterDept(e.target.value)}
                        className="outline-none text-sm bg-transparent font-medium text-slate-600 cursor-pointer min-w-[140px]"
                    >
                        <option value="all">Tất cả phòng ban</option>
                        {uniqueDepartments.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-sm">
                    <Activity size={16} className="text-slate-400" />
                    <select 
                        value={filterStatus} 
                        onChange={(e) => setFilterStatus(e.target.value as any)}
                        className="outline-none text-sm bg-transparent font-medium text-slate-600 cursor-pointer min-w-[120px]"
                    >
                        <option value="all">Mọi trạng thái</option>
                        <option value="online">Đang Online</option>
                        <option value="working">Đang làm việc</option>
                        <option value="inactive">Đã bị khóa</option>
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-8">
                {filteredEmployees.map((emp) => (
                <div key={emp.id} className={`bg-white rounded-2xl shadow-sm border p-6 transition-all hover:-translate-y-1 hover:shadow-md relative overflow-hidden group ${emp.isActive === false ? 'border-red-200 bg-red-50/50' : 'border-slate-100'}`}>
                    
                    {/* Status Indicators */}
                    <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
                        <div className="bg-white/80 backdrop-blur px-2 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                            <div className={`w-2.5 h-2.5 rounded-full ${emp.isOnline ? 'bg-green-500 animate-pulse' : 'bg-slate-300'}`}></div>
                            <span className={`text-[10px] font-bold uppercase tracking-wide ${emp.isOnline ? 'text-green-600' : 'text-slate-400'}`}>
                                {emp.isOnline ? 'Online' : 'Offline'}
                            </span>
                        </div>
                        {emp.isActive === false && (
                            <div className="bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full shadow-sm">
                                ĐÃ KHÓA
                            </div>
                        )}
                    </div>

                    {/* Edit Button for Admin */}
                    {canManageEmployee && (
                        <button 
                            onClick={() => openEditModal(emp)}
                            className="absolute top-4 right-4 p-2 bg-white border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 rounded-lg transition-colors z-20 shadow-sm"
                            title="Chỉnh sửa & Phân quyền"
                        >
                            <Pencil size={16} />
                        </button>
                    )}

                    <div className="flex flex-col items-center mt-6 mb-4 text-center relative z-10">
                        <div className={`relative ${emp.isActive === false ? 'opacity-50 grayscale' : ''}`}>
                            <img src={emp.avatar} alt={emp.name} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-sm" />
                            {emp.currentAttendance && (
                                <div className="absolute -bottom-1 -right-1 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-white shadow-sm flex items-center gap-1 animate-fade-in">
                                    <Activity size={10} /> Working
                                </div>
                            )}
                        </div>
                        <h3 className="font-bold text-slate-900 text-lg mt-3">{emp.name}</h3>
                        <p className="text-slate-500 text-sm">{emp.role}</p>
                        
                        {/* Department & Role Tag */}
                        <div className="flex flex-wrap justify-center gap-2 mt-2">
                            <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                {emp.department}
                            </span>
                            <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${
                                emp.accessRole === Role.ADMIN ? 'bg-slate-800 text-white border-slate-800' : 
                                emp.accessRole === Role.MANAGER ? 'bg-blue-100 text-blue-700 border-blue-200' : 
                                'bg-violet-50 text-violet-600 border-violet-100'
                            }`}>
                                {emp.accessRole}
                            </span>
                        </div>
                    </div>

                    <div className="space-y-2 mb-6 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Mail size={16} className="text-slate-400" />
                        <span className="truncate">{emp.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Phone size={16} className="text-slate-400" />
                        <span>{emp.phone}</span>
                    </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                            <p className="text-xs text-slate-500 mb-1">Hiệu suất</p>
                            <span className={`text-lg font-bold ${emp.performanceScore >= 80 ? 'text-green-600' : 'text-amber-600'}`}>
                                {emp.performanceScore}
                            </span>
                        </div>
                        <div className="bg-slate-50 p-3 rounded-xl text-center border border-slate-100">
                            <p className="text-xs text-slate-500 mb-1">Task xong</p>
                            <span className="text-lg font-bold text-blue-600">
                                {emp.completedTasks}
                            </span>
                        </div>
                    </div>

                    <div className="flex gap-2">
                    {canGenerateReview && emp.isActive !== false ? (
                        <button 
                            onClick={() => handleGenerateReview(emp)}
                            className="flex-1 flex items-center justify-center gap-2 bg-violet-50 text-violet-600 hover:bg-violet-100 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                        >
                            <Sparkles size={16} />
                            AI Đánh giá
                        </button>
                    ) : (
                        <div className="flex-1"></div>
                    )}
                    
                    {canEditScore && emp.isActive !== false && (
                        <button 
                            onClick={() => {
                                const newScore = Math.min(100, emp.performanceScore + 1);
                                onUpdateScore(emp.id, newScore);
                            }}
                            className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
                            title="Cộng điểm nhanh"
                        >
                            +1
                        </button>
                    )}
                    </div>
                </div>
                ))}
            </div>
        </>
      )}

      {/* SCHEDULE VIEW */}
      {activeTab === 'schedule' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col h-full overflow-hidden">
              <div className="flex justify-between items-center mb-6 shrink-0">
                  <div className="flex items-center gap-4">
                      <button onClick={prevMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={24} className="text-slate-600" /></button>
                      <h3 className="text-xl font-bold text-slate-800">
                          Tháng {currentDate.getMonth() + 1}, {currentDate.getFullYear()}
                      </h3>
                      <button onClick={nextMonth} className="p-1 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={24} className="text-slate-600" /></button>
                  </div>
                  <div className="flex items-center gap-4 text-sm bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-red-100 border border-red-200 rounded"></div> 
                          <span className="text-slate-600">Nghỉ phép</span>
                      </div>
                      <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-blue-100 border border-blue-200 rounded"></div> 
                          <span className="text-slate-600">Hạn công việc (Deadline)</span>
                      </div>
                  </div>
              </div>

              <div className="grid grid-cols-7 border border-slate-200 rounded-t-lg bg-slate-50 shrink-0">
                  {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
                      <div key={d} className="py-3 text-center text-xs font-bold text-slate-500 border-r border-slate-200 last:border-r-0">
                          {d}
                      </div>
                  ))}
              </div>
              <div className="flex-1 grid grid-cols-7 border-l border-b border-slate-200 rounded-b-lg overflow-y-auto">
                  {/* Empty cells for prev month */}
                  {Array.from({ length: firstDay }).map((_, i) => (
                      <div key={`empty-${i}`} className="min-h-[100px] bg-slate-50/30 border-r border-b border-slate-200"></div>
                  ))}

                  {/* Days */}
                  {Array.from({ length: daysInMonth }).map((_, i) => {
                      const day = i + 1;
                      return (
                          <div key={day} className="min-h-[100px] border-r border-b border-slate-200 last:border-r-0">
                              {renderCalendarCell(day)}
                          </div>
                      );
                  })}
              </div>
          </div>
      )}

      {/* AI Review Modal ... (No change) */}
      {selectedEmployee && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-violet-50">
              <div className="flex items-center gap-3">
                <div className="bg-violet-100 p-2 rounded-lg">
                    <Sparkles className="text-violet-600" size={20} />
                </div>
                <div>
                    <h3 className="font-bold text-slate-800">AI Đánh giá Nhân sự</h3>
                    <p className="text-xs text-slate-500">Dựa trên Gemini Pro 2.5</p>
                </div>
              </div>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6">
                <div className="flex items-center gap-3 mb-4">
                     <img src={selectedEmployee.avatar} className="w-10 h-10 rounded-full" alt="avatar" />
                     <div>
                         <p className="font-bold text-slate-800">{selectedEmployee.name}</p>
                         <p className="text-xs text-slate-500">{selectedEmployee.role}</p>
                     </div>
                </div>

              {isLoadingAi ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-violet-600 mb-3"></div>
                  <p className="text-sm text-slate-500 animate-pulse">Đang phân tích dữ liệu công việc...</p>
                </div>
              ) : (
                <div className="prose prose-sm prose-slate max-w-none bg-slate-50 p-4 rounded-xl border border-slate-100">
                   <div className="whitespace-pre-line text-slate-700 leading-relaxed">
                        {aiReview}
                   </div>
                </div>
              )}
            </div>
            
            <div className="p-6 pt-0 flex justify-end">
                <button onClick={closeModal} className="bg-slate-900 text-white px-6 py-2 rounded-lg hover:bg-slate-800 font-medium">
                    Đóng
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Employee Modal (Add & Edit) */}
      {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl animate-fade-in max-h-[95vh] overflow-y-auto">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 sticky top-0 z-20">
                      <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                          <User className="text-blue-500" size={24} />
                          {modalMode === 'add' ? 'Thêm nhân viên mới' : 'Chỉnh sửa & Phân quyền'}
                      </h3>
                      <button onClick={() => setIsModalOpen(false)}><X className="text-slate-400" /></button>
                  </div>
                  <form onSubmit={handleSubmit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Basic Info Section */}
                      <div className="col-span-2">
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b pb-2">Thông tin cơ bản</h4>
                      </div>
                      
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-sm font-medium text-slate-700 mb-1">Họ và tên</label>
                          <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none" 
                            value={empName} onChange={e => setEmpName(e.target.value)} placeholder="Nguyễn Văn A" />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-sm font-medium text-slate-700 mb-1">Chức danh (Job Title)</label>
                          <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none" 
                            value={empRole} onChange={e => setEmpRole(e.target.value)} placeholder="Sales Executive" />
                      </div>
                      
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                          <input type="email" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none" 
                            value={empEmail} onChange={e => setEmpEmail(e.target.value)} placeholder="email@cagpro.vn" />
                      </div>
                      <div className="col-span-2 md:col-span-1">
                          <label className="block text-sm font-medium text-slate-700 mb-1">Số điện thoại</label>
                          <input type="tel" required className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none" 
                            value={empPhone} onChange={e => setEmpPhone(e.target.value)} placeholder="09xxxxxxxx" />
                      </div>

                      {/* Login Info Section */}
                      <div className="col-span-2 mt-2">
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                              <KeyRound size={14} /> Thông tin đăng nhập & Bảo mật
                          </h4>
                      </div>

                      <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Tài khoản (Username)</label>
                            <input 
                                type="text" 
                                required 
                                className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none ${modalMode === 'edit' ? 'bg-orange-50 border-orange-200' : 'bg-white'}`}
                                value={empUsername} 
                                onChange={e => setEmpUsername(e.target.value)} 
                                placeholder="username" 
                            />
                            {modalMode === 'edit' && (
                                <p className="text-[10px] text-orange-600 mt-1 flex items-center gap-1">
                                    <ShieldAlert size={10} /> Thay đổi username sẽ ảnh hưởng đến việc đăng nhập ngay lập tức.
                                </p>
                            )}
                      </div>
                      <div className="col-span-2 md:col-span-1 relative">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu</label>
                            <input type="password" required={modalMode === 'add'} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none" 
                                value={empPassword} onChange={e => setEmpPassword(e.target.value)} placeholder={modalMode === 'edit' ? "****** (Giữ nguyên)" : "password"} />
                            {modalMode === 'edit' && (
                                <button 
                                    type="button" 
                                    onClick={handleResetPassword}
                                    className="absolute top-8 right-2 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 flex items-center gap-1"
                                >
                                    <KeyRound size={12} /> Reset
                                </button>
                            )}
                      </div>

                      <div className="col-span-2 mt-2">
                          <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b pb-2 flex items-center gap-2">
                              <Briefcase size={14} /> Vai trò & Phân quyền
                          </h4>
                      </div>

                      <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Phòng ban</label>
                            <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none bg-white"
                                value={empDept} onChange={e => setEmpDept(e.target.value)} required>
                                <option value="">Chọn phòng ban</option>
                                <option value="Ban Giám Đốc">Ban Giám Đốc</option>
                                <option value="Kinh doanh">Kinh doanh</option>
                                <option value="Kỹ thuật">Kỹ thuật</option>
                                <option value="Hỗ trợ kỹ thuật">Hỗ trợ kỹ thuật</option>
                                <option value="OS Online">OS Online</option>
                            </select>
                        </div>
                        <div className="col-span-2 md:col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Vai trò chính (System Role)</label>
                            <select className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none bg-white"
                                value={empAccessRole} onChange={e => setEmpAccessRole(e.target.value as Role)} required>
                                <option value={Role.ADMIN}>Admin (Quản trị viên)</option>
                                <option value={Role.MANAGER}>Manager (Quản lý)</option>
                                <option value={Role.SALES}>Sales (Kinh doanh)</option>
                                <option value={Role.DEV}>Developer (Lập trình)</option>
                                <option value={Role.SUPPORT}>IT Support (Hỗ trợ)</option>
                                <option value={Role.OPERATOR}>OS Online (Vận hành)</option>
                            </select>
                        </div>
                            
                        {/* Granular Permissions Grouped */}
                        <div className="col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-200">
                            <label className="block text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                                <Settings size={16} className="text-slate-500" />
                                Phân quyền chi tiết (Custom Permissions)
                            </label>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {Object.entries(groupedPermissions).map(([group, perms]) => (
                                    <div key={group} className="bg-white p-3 rounded-lg border border-slate-100 shadow-sm">
                                        <h5 className="text-xs font-bold text-blue-600 uppercase mb-2 pb-1 border-b border-slate-50">{group}</h5>
                                        <div className="space-y-2">
                                            {perms.map(perm => (
                                                <label key={perm.code} className="flex items-start gap-2 cursor-pointer hover:bg-slate-50 p-1 rounded transition-colors">
                                                    <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-colors shrink-0 ${empPermissions.includes(perm.code) ? 'bg-[#ef4444] border-[#ef4444]' : 'bg-white border-slate-300'}`}>
                                                        {empPermissions.includes(perm.code) && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                                    </div>
                                                    <input 
                                                        type="checkbox" 
                                                        className="hidden" 
                                                        checked={empPermissions.includes(perm.code)} 
                                                        onChange={() => togglePermission(perm.code)} 
                                                    />
                                                    <span className="text-xs text-slate-700">{perm.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="col-span-2 pt-2 border-t border-slate-100">
                            <label className="flex items-center gap-3 cursor-pointer group w-fit">
                                <div className={`w-12 h-6 rounded-full p-1 transition-colors ${empIsActive ? 'bg-green-500' : 'bg-slate-300'}`} onClick={() => setEmpIsActive(!empIsActive)}>
                                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${empIsActive ? 'translate-x-6' : 'translate-x-0'}`}></div>
                                </div>
                                <div>
                                    <span className="font-bold text-slate-700 select-none group-hover:text-slate-900 block text-sm">
                                        Trạng thái hoạt động
                                    </span>
                                    <span className={`text-xs ${empIsActive ? 'text-green-600' : 'text-red-600'}`}>
                                        {empIsActive ? 'Đang hoạt động (Active)' : 'Đã khóa tài khoản (Inactive)'}
                                    </span>
                                </div>
                            </label>
                        </div>

                      <div className="col-span-2 pt-4 flex gap-3 sticky bottom-0 bg-white border-t mt-4 pb-0">
                          <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 px-4 py-3 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 font-bold transition-colors">Hủy bỏ</button>
                          <button type="submit" className="flex-1 px-4 py-3 bg-[#ef4444] text-white rounded-xl hover:bg-red-600 font-bold transition-colors shadow-lg shadow-red-500/20">
                              {modalMode === 'add' ? 'Tạo nhân viên' : 'Lưu thay đổi'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default EmployeeList;
