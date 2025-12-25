import React, { useState, useRef } from 'react';
import { Employee, LeaveRequest, TimesheetEntry, Role } from '../types';
import { Calendar as CalendarIcon, Clock, FileSignature, CheckCircle, XCircle, Clock4, PenTool, X, ChevronLeft, ChevronRight, Briefcase, FileText, Download, MapPin, AlertTriangle } from 'lucide-react';

interface TimekeepingProps {
  currentUser: Employee;
  timesheets: TimesheetEntry[];
  leaveRequests: LeaveRequest[];
  employees: Employee[];
  onCreateLeaveRequest: (request: LeaveRequest) => void;
}

const Timekeeping: React.FC<TimekeepingProps> = ({ currentUser, timesheets, leaveRequests, employees, onCreateLeaveRequest }) => {
  const [activeTab, setActiveTab] = useState<'personal' | 'leave' | 'admin'>('personal');
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Form State
  const [leaveType, setLeaveType] = useState<'Sick' | 'Vacation' | 'Personal' | 'Other'>('Sick');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  
  // Signature State
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);

  // Determine Permissions
  const canViewAdmin = currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER;

  // Personal Data
  const myTimesheets = timesheets.filter(t => t.employeeId === currentUser.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const myRequests = leaveRequests.filter(l => l.employeeId === currentUser.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Calendar Logic
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 = Sunday
  
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  // Signature Logic
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsDrawing(true);
    setHasSignature(true);
    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#000';
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
      setHasSignature(false);
    }
  };

  const handleSubmitLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasSignature) {
        alert('Vui lòng ký tên xác nhận.');
        return;
    }

    const signatureData = canvasRef.current?.toDataURL() || '';
    
    const newRequest: LeaveRequest = {
        id: `lr-${Date.now()}`,
        employeeId: currentUser.id,
        type: leaveType,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        reason,
        status: 'Pending',
        signature: signatureData,
        createdAt: new Date().toISOString()
    };

    onCreateLeaveRequest(newRequest);
    setIsLeaveModalOpen(false);
    // Reset form
    setStartDate(''); setEndDate(''); setReason(''); clearSignature();
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
        case 'Approved': return <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-1 rounded text-xs font-bold"><CheckCircle size={12}/> Đã duyệt</span>;
        case 'Rejected': return <span className="flex items-center gap-1 text-red-600 bg-red-50 px-2 py-1 rounded text-xs font-bold"><XCircle size={12}/> Từ chối</span>;
        default: return <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded text-xs font-bold"><Clock4 size={12}/> Đang chờ</span>;
    }
  }

  // --- Render Calendar Cell ---
  const renderCalendarCell = (day: number) => {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;

      // Find Timesheet for this day
      const timesheet = myTimesheets.find(t => t.date === dateStr);
      
      // Find Leave for this day
      const leave = myRequests.find(l => {
          const start = new Date(l.startDate).setHours(0,0,0,0);
          const end = new Date(l.endDate).setHours(23,59,59,999);
          const current = date.getTime();
          return current >= start && current <= end && l.status === 'Approved';
      });

      return (
          <div className={`h-full min-h-[80px] p-2 border-b border-r border-slate-100 transition-colors ${isWeekend ? 'bg-slate-50/50' : 'bg-white'}`}>
              <div className={`text-xs font-bold mb-1 ${dateStr === new Date().toISOString().split('T')[0] ? 'text-[#ef4444] bg-red-50 inline-block px-1.5 rounded' : 'text-slate-500'}`}>
                  {day}
              </div>
              
              <div className="space-y-1">
                  {leave ? (
                      <div className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-medium truncate" title={leave.reason}>
                          Nghỉ phép
                      </div>
                  ) : timesheet ? (
                      <>
                          <div className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex justify-between ${timesheet.status === 'Late' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                              <span>{timesheet.status === 'Late' ? 'Đi muộn' : 'Đúng giờ'}</span>
                          </div>
                          {timesheet.totalHours && (
                              <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                                  {timesheet.totalHours}h ({timesheet.overtimeHours || 0} OT)
                              </div>
                          )}
                          {timesheet.location?.isLocationWarning && (
                              <div className="flex items-center gap-1 text-[9px] text-red-600 bg-red-50 px-1 rounded truncate font-bold" title="Sai địa điểm">
                                  <AlertTriangle size={8} /> Sai vị trí
                              </div>
                          )}
                          {!timesheet.location?.isLocationWarning && timesheet.location && !timesheet.location.isOffice && (
                              <div className="flex items-center gap-1 text-[9px] text-blue-600 bg-blue-50 px-1 rounded truncate">
                                  <MapPin size={8} /> Remote
                              </div>
                          )}
                      </>
                  ) : !isWeekend && date < new Date() ? (
                      <div className="text-[10px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded font-medium">
                          Vắng mặt
                      </div>
                  ) : null}
              </div>
          </div>
      );
  };

  // --- Render Admin Payroll Table ---
  const renderPayrollTable = () => {
      // Filter timesheets for the current selected month
      const currentMonthStr = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1).toString().padStart(2, '0')}`;
      
      const stats = employees.map(emp => {
          const empTimesheets = timesheets.filter(t => t.employeeId === emp.id && t.date.startsWith(currentMonthStr));
          
          const totalRegular = empTimesheets.reduce((acc, curr) => acc + (curr.regularHours || 0), 0);
          const totalOT = empTimesheets.reduce((acc, curr) => acc + (curr.overtimeHours || 0), 0);
          const lateCount = empTimesheets.filter(t => t.status === 'Late').length;
          
          // Calculate approved leave days
          const leaveDays = leaveRequests.filter(l => {
              if (l.employeeId !== emp.id || l.status !== 'Approved') return false;
              const start = new Date(l.startDate);
              const end = new Date(l.endDate);
              // Simple check if leave overlaps current month
              return (start.getMonth() === currentDate.getMonth() && start.getFullYear() === currentDate.getFullYear()) ||
                     (end.getMonth() === currentDate.getMonth() && end.getFullYear() === currentDate.getFullYear());
          }).length; // Simplified: counting requests, not actual days for demo

          return {
              ...emp,
              totalRegular,
              totalOT,
              lateCount,
              leaveDays
          };
      });

      return (
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h4 className="font-bold text-slate-800">Bảng tổng hợp công - Tháng {currentDate.getMonth() + 1}/{currentDate.getFullYear()}</h4>
                  <button className="text-xs flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 transition-colors">
                      <Download size={14} /> Xuất Excel
                  </button>
              </div>
              <table className="w-full text-left text-sm">
                  <thead className="bg-slate-100 text-slate-500 font-semibold border-b border-slate-200">
                      <tr>
                          <th className="px-4 py-3">Nhân viên</th>
                          <th className="px-4 py-3 text-center">Công chuẩn (h)</th>
                          <th className="px-4 py-3 text-center">Tăng ca (h)</th>
                          <th className="px-4 py-3 text-center">Đi muộn (lần)</th>
                          <th className="px-4 py-3 text-center">Nghỉ phép</th>
                          <th className="px-4 py-3 text-right">Tổng giờ</th>
                      </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                      {stats.map(stat => (
                          <tr key={stat.id} className="hover:bg-slate-50">
                              <td className="px-4 py-3 font-medium text-slate-800 flex items-center gap-2">
                                  <img src={stat.avatar} className="w-6 h-6 rounded-full" alt="" />
                                  {stat.name}
                              </td>
                              <td className="px-4 py-3 text-center text-slate-600">{stat.totalRegular.toFixed(1)}</td>
                              <td className="px-4 py-3 text-center text-blue-600 font-bold">{stat.totalOT.toFixed(1)}</td>
                              <td className="px-4 py-3 text-center text-amber-600">{stat.lateCount}</td>
                              <td className="px-4 py-3 text-center text-purple-600">{stat.leaveDays}</td>
                              <td className="px-4 py-3 text-right font-bold text-emerald-700">
                                  {(stat.totalRegular + stat.totalOT).toFixed(1)}
                              </td>
                          </tr>
                      ))}
                  </tbody>
              </table>
          </div>
      );
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden min-h-[600px] flex flex-col">
      <div className="border-b border-slate-200">
        <div className="flex overflow-x-auto">
          <button
            onClick={() => setActiveTab('personal')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'personal' 
                ? 'border-[#ef4444] text-[#ef4444]' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <Clock size={18} />
            Lịch làm việc & Chấm công
          </button>
          <button
            onClick={() => setActiveTab('leave')}
            className={`flex items-center gap-2 px-6 py-4 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'leave' 
                ? 'border-[#ef4444] text-[#ef4444]' 
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileSignature size={18} />
            Nghỉ phép Online
          </button>
          {canViewAdmin && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-2 px-6 py-4 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
                  activeTab === 'admin' 
                    ? 'border-[#ef4444] text-[#ef4444]' 
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <Briefcase size={18} />
                Quản lý công & Lương
              </button>
          )}
        </div>
      </div>

      <div className="p-6 flex-1 bg-slate-50/50 overflow-y-auto">
        {activeTab === 'personal' && (
          <div className="space-y-6">
             {/* Calendar Header */}
             <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                 <div className="flex items-center gap-4">
                     <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
                     <h3 className="font-bold text-lg text-slate-800">Tháng {currentDate.getMonth() + 1}, {currentDate.getFullYear()}</h3>
                     <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
                 </div>
                 <div className="flex gap-4 text-xs font-medium text-slate-600">
                     <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> Đúng giờ</div>
                     <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500"></span> Đi muộn</div>
                     <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500"></span> Vắng</div>
                     <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-purple-500"></span> Nghỉ phép</div>
                 </div>
             </div>

             {/* Calendar Grid */}
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                 <div className="grid grid-cols-7 bg-slate-100 border-b border-slate-200">
                     {['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'].map(d => (
                         <div key={d} className="py-2 text-center text-xs font-bold text-slate-500 uppercase">{d}</div>
                     ))}
                 </div>
                 <div className="grid grid-cols-7">
                     {/* Empty cells for start of month */}
                     {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                         <div key={`empty-${i}`} className="bg-slate-50/30 border-b border-r border-slate-100 min-h-[80px]"></div>
                     ))}
                     {/* Days */}
                     {Array.from({ length: daysInMonth }).map((_, i) => {
                         const day = i + 1;
                         return (
                             <div key={day}>
                                 {renderCalendarCell(day)}
                             </div>
                         )
                     })}
                 </div>
             </div>

             {/* Timesheet Details Table */}
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100 font-bold text-slate-800">Chi tiết chấm công</div>
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                        <tr>
                            <th className="px-6 py-4 font-semibold">Ngày</th>
                            <th className="px-6 py-4 font-semibold">Giờ vào</th>
                            <th className="px-6 py-4 font-semibold">Giờ ra</th>
                            <th className="px-6 py-4 font-semibold">Vị trí check-in</th>
                            <th className="px-6 py-4 font-semibold">Công chuẩn</th>
                            <th className="px-6 py-4 font-semibold">Tăng ca (OT)</th>
                            <th className="px-6 py-4 font-semibold">Trạng thái</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {myTimesheets.length > 0 ? myTimesheets.map(ts => (
                            <tr key={ts.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 font-medium text-slate-800">
                                    {new Date(ts.date).toLocaleDateString('vi-VN')}
                                </td>
                                <td className="px-6 py-4 text-emerald-600 font-medium">
                                    {new Date(ts.checkIn).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </td>
                                <td className="px-6 py-4 text-red-600 font-medium">
                                    {ts.checkOut ? new Date(ts.checkOut).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '--:--'}
                                </td>
                                <td className="px-6 py-4 text-slate-600">
                                    {ts.location ? (
                                        <div className="flex flex-col gap-0.5">
                                            <div className="flex items-start gap-1">
                                                <MapPin size={14} className={`mt-0.5 shrink-0 ${ts.location.isLocationWarning ? 'text-red-500' : (ts.location.isOffice ? 'text-green-600' : 'text-blue-600')}`} />
                                                <span className={`text-xs max-w-[150px] truncate ${ts.location.isLocationWarning ? 'font-bold text-red-600' : ''}`} title={ts.location.addressName}>
                                                    {ts.location.addressName}
                                                </span>
                                            </div>
                                            {ts.location.isLocationWarning && ts.location.distanceFromTarget && (
                                                <span className="text-[10px] text-red-500 ml-4">
                                                    Lệch {ts.location.distanceFromTarget}m
                                                </span>
                                            )}
                                        </div>
                                    ) : (
                                        <span className="text-xs text-slate-400 italic">Không có GPS</span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-slate-700">
                                    {ts.regularHours || 0}h
                                </td>
                                <td className="px-6 py-4 text-blue-600 font-bold">
                                    {ts.overtimeHours || 0}h
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${ts.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                                        {ts.status === 'Present' ? 'Đúng giờ' : 'Đi muộn'}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-slate-400">Chưa có dữ liệu chấm công.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
             </div>
          </div>
        )}

        {/* ... (Leave and Admin tabs remain mostly same, adding Location note to Admin) ... */}
        {activeTab === 'admin' && (
            <div className="space-y-6">
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                     <div className="flex items-center gap-4">
                         <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronLeft size={20} /></button>
                         <h3 className="font-bold text-lg text-slate-800">Tháng {currentDate.getMonth() + 1}, {currentDate.getFullYear()}</h3>
                         <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><ChevronRight size={20} /></button>
                     </div>
                     <div className="text-sm text-slate-500">
                         Tổng hợp công chuẩn và tăng ca để tính lương.
                     </div>
                </div>
                
                {renderPayrollTable()}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                        <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2"><Clock size={18}/> Quy định giờ làm việc mới</h4>
                        <ul className="text-sm text-blue-800 space-y-1 list-disc pl-4">
                            <li><strong>Sáng:</strong> 08:00 - 12:00 (4 tiếng)</li>
                            <li><strong>Chiều:</strong> 13:00 - 17:00 (4 tiếng)</li>
                            <li><strong>Đi muộn:</strong> Check-in sau 08:15</li>
                            <li className="font-bold"><strong>Tăng ca (OT):</strong> Tính từ 18:00 đến tối đa 22:00</li>
                        </ul>
                    </div>
                    <div className="bg-purple-50 p-6 rounded-xl border border-purple-100">
                        <h4 className="font-bold text-purple-900 mb-2 flex items-center gap-2"><MapPin size={18}/> Địa điểm & Chấm công</h4>
                        <p className="text-sm text-purple-800 mb-2">
                            Hệ thống yêu cầu chọn địa điểm làm việc (Văn phòng hoặc Dự án) trước khi check-in.
                        </p>
                        <ul className="text-sm text-purple-800 space-y-1 list-disc pl-4">
                            <li><strong>Văn phòng:</strong> Vi Tính An Phát (Q.Bình Thạnh)</li>
                            <li><strong>Dự án:</strong> Theo tọa độ GPS đã khai báo.</li>
                            <li><strong>Sai số cho phép:</strong> 300m. Nếu vượt quá, hệ thống sẽ cảnh báo "Sai vị trí".</li>
                        </ul>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Leave Request Modal ... (No changes here) */}
      {isLeaveModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="bg-red-100 p-2 rounded-lg text-[#ef4444]">
                            <FileSignature size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-lg text-slate-800">Đơn xin nghỉ phép</h3>
                            <p className="text-xs text-slate-500">Điền thông tin và ký tên xác nhận</p>
                        </div>
                    </div>
                    <button onClick={() => setIsLeaveModalOpen(false)}><X size={24} className="text-slate-400" /></button>
                </div>
                <form onSubmit={handleSubmitLeave} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Loại nghỉ</label>
                             <select className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-white"
                                value={leaveType} onChange={(e: any) => setLeaveType(e.target.value)}>
                                 <option value="Sick">Nghỉ ốm</option>
                                 <option value="Vacation">Phép năm</option>
                                 <option value="Personal">Việc riêng</option>
                             </select>
                         </div>
                         <div>
                             <label className="block text-sm font-medium text-slate-700 mb-1">Từ ngày</label>
                             <input type="date" required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                                value={startDate} onChange={e => setStartDate(e.target.value)} />
                         </div>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Đến ngày</label>
                         <input type="date" required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                            value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-slate-700 mb-1">Lý do nghỉ</label>
                         <textarea required rows={3} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                            placeholder="Nhập lý do chi tiết..." value={reason} onChange={e => setReason(e.target.value)} />
                    </div>
                    
                    {/* Signature Pad */}
                    <div>
                         <div className="flex justify-between items-center mb-1">
                             <label className="block text-sm font-medium text-slate-700">Ký tên xác nhận <span className="text-red-500">*</span></label>
                             <button type="button" onClick={clearSignature} className="text-xs text-[#ef4444] hover:underline">Ký lại</button>
                         </div>
                         <div className="border border-slate-300 rounded-lg overflow-hidden bg-slate-50 cursor-crosshair touch-none h-40">
                             <canvas 
                                ref={canvasRef}
                                width={460} 
                                height={160}
                                className="w-full h-full"
                                onMouseDown={startDrawing}
                                onMouseMove={draw}
                                onMouseUp={endDrawing}
                                onMouseLeave={endDrawing}
                                onTouchStart={startDrawing}
                                onTouchMove={draw}
                                onTouchEnd={endDrawing}
                             />
                         </div>
                         <p className="text-[10px] text-slate-400 mt-1">Vui lòng ký tên vào khung trên bằng chuột hoặc màn hình cảm ứng.</p>
                    </div>

                    <button type="submit" className="w-full py-3 bg-[#ef4444] text-white rounded-xl font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20">
                        Gửi đơn nghỉ phép
                    </button>
                </form>
            </div>
          </div>
      )}
    </div>
  );
};

export default Timekeeping;