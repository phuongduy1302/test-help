import React, { useState } from 'react';
import { Ticket, Role, Employee, Priority } from '../types';
import { Ticket as TicketIcon, AlertTriangle, CheckCircle, Clock, UserPlus, MessageSquare } from 'lucide-react';

interface SupportCenterProps {
  tickets: Ticket[];
  employees: Employee[];
  currentUser: Employee;
  onAssignTicket: (ticketId: string, empId: string) => void;
}

const SupportCenter: React.FC<SupportCenterProps> = ({ tickets, employees, currentUser, onAssignTicket }) => {
  const isOperator = currentUser.accessRole === Role.OPERATOR || currentUser.accessRole === Role.ADMIN;
  
  const getPriorityColor = (p: Priority) => {
      if (p === Priority.URGENT) return 'text-red-600 bg-red-50 border-red-100';
      if (p === Priority.HIGH) return 'text-orange-600 bg-orange-50 border-orange-100';
      return 'text-blue-600 bg-blue-50 border-blue-100';
  };

  const getStatusIcon = (status: Ticket['status']) => {
      switch(status) {
          case 'Open': return <AlertTriangle className="text-red-500" size={18} />;
          case 'Resolved': return <CheckCircle className="text-green-500" size={18} />;
          default: return <Clock className="text-blue-500" size={18} />;
      }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Trung tâm Hỗ trợ & Điều phối</h2>
          <p className="text-slate-500">
            {isOperator 
                ? 'Tiếp nhận thông tin và điều phối kỹ thuật viên.' 
                : 'Danh sách các sự cố cần xử lý.'}
          </p>
        </div>
        <div className="flex gap-3">
             <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600">
                 <span className="w-2 h-2 rounded-full bg-red-500"></span>
                 3 Đang chờ
             </div>
             {isOperator && (
                <button className="bg-slate-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-slate-800">
                    + Tạo Ticket mới
                </button>
             )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tickets.map(ticket => {
            const assignee = employees.find(e => e.id === ticket.assignedTo);
            
            return (
                <div key={ticket.id} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-lg ${ticket.type === 'Bug' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                                <TicketIcon size={24} />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">#{ticket.id}</span>
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold border ${getPriorityColor(ticket.priority)}`}>
                                        {ticket.priority}
                                    </span>
                                    <span className="text-xs text-slate-500 flex items-center gap-1">
                                        {getStatusIcon(ticket.status)} {ticket.status}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-1">{ticket.subject}</h3>
                                <p className="text-slate-600 text-sm mb-3">{ticket.description}</p>
                                <div className="flex items-center gap-4 text-sm text-slate-500">
                                    <span className="flex items-center gap-1 font-medium text-slate-700">
                                        <div className="w-2 h-2 rounded-full bg-slate-400"></div>
                                        {ticket.customerName}
                                    </span>
                                    <span>•</span>
                                    <span>{new Date(ticket.createdAt).toLocaleDateString('vi-VN')}</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                             {/* Assignment Section */}
                             <div className="flex items-center gap-2">
                                {assignee ? (
                                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-100">
                                        <img src={assignee.avatar} className="w-6 h-6 rounded-full" alt="" />
                                        <span className="text-sm font-medium text-slate-700">{assignee.name}</span>
                                    </div>
                                ) : (
                                    <div className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium border border-amber-100 animate-pulse">
                                        Chưa phân công
                                    </div>
                                )}
                             </div>

                             {isOperator && !assignee && (
                                 <div className="mt-2 flex gap-2">
                                     <select 
                                        className="text-sm border border-slate-300 rounded px-2 py-1"
                                        onChange={(e) => onAssignTicket(ticket.id, e.target.value)}
                                        defaultValue=""
                                     >
                                         <option value="" disabled>Chọn nhân viên</option>
                                         {employees
                                            .filter(e => e.accessRole === Role.DEV || e.accessRole === Role.SUPPORT)
                                            .map(e => (
                                                <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                                         ))}
                                     </select>
                                 </div>
                             )}

                             {ticket.status !== 'Resolved' && (
                                 <button className="mt-2 text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                                     <MessageSquare size={14} /> Cập nhật tiến độ
                                 </button>
                             )}
                        </div>
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
};

export default SupportCenter;
