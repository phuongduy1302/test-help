
import React, { useState } from 'react';
import { ActivityLog, Employee } from '../types';
import { Search, LogIn, LogOut, MessageSquare, Hand, Clock, Filter, Activity } from 'lucide-react';

interface ActivityLogViewerProps {
    logs: ActivityLog[];
    employees: Employee[];
}

const ActivityLogViewer: React.FC<ActivityLogViewerProps> = ({ logs, employees }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterAction, setFilterAction] = useState<string>('ALL');

    const filteredLogs = logs.filter(log => {
        const matchesSearch = 
            log.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
            log.employeeName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterAction === 'ALL' || log.action === filterAction;
        return matchesSearch && matchesFilter;
    }).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const getActionIcon = (action: string) => {
        switch(action) {
            case 'LOGIN': return <LogIn size={16} className="text-green-500" />;
            case 'LOGOUT': return <LogOut size={16} className="text-slate-400" />;
            case 'CREATE_CHAT': return <MessageSquare size={16} className="text-blue-500" />;
            case 'CLAIM_CHAT': return <Hand size={16} className="text-orange-500" />;
            case 'CHECK_IN': return <Clock size={16} className="text-emerald-500" />;
            case 'CHECK_OUT': return <Clock size={16} className="text-red-500" />;
            default: return <Activity size={16} className="text-slate-500" />;
        }
    };

    const getActionLabel = (action: string) => {
        switch(action) {
            case 'LOGIN': return 'Đăng nhập';
            case 'LOGOUT': return 'Đăng xuất';
            case 'CREATE_CHAT': return 'Tạo nhóm Chat';
            case 'CLAIM_CHAT': return 'Nhận khách';
            case 'CHECK_IN': return 'Chấm công vào';
            case 'CHECK_OUT': return 'Chấm công ra';
            default: return action;
        }
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden h-[600px] flex flex-col">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
                <div className="flex gap-4 items-center">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input 
                            type="text" 
                            placeholder="Tìm nhân viên, nội dung..." 
                            className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200">
                        <Filter size={14} className="text-slate-400" />
                        <select 
                            className="text-sm bg-transparent outline-none cursor-pointer"
                            value={filterAction}
                            onChange={e => setFilterAction(e.target.value)}
                        >
                            <option value="ALL">Tất cả hành động</option>
                            <option value="LOGIN">Đăng nhập</option>
                            <option value="LOGOUT">Đăng xuất</option>
                            <option value="CREATE_CHAT">Tạo nhóm Chat</option>
                            <option value="CLAIM_CHAT">Nhận khách hàng</option>
                            <option value="CHECK_IN">Chấm công</option>
                        </select>
                    </div>
                </div>
                <div className="text-xs text-slate-500 font-medium">
                    {filteredLogs.length} bản ghi
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                        <tr>
                            <th className="px-6 py-3 font-semibold text-slate-600">Thời gian</th>
                            <th className="px-6 py-3 font-semibold text-slate-600">Nhân viên</th>
                            <th className="px-6 py-3 font-semibold text-slate-600">Hành động</th>
                            <th className="px-6 py-3 font-semibold text-slate-600">Chi tiết</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredLogs.map(log => {
                            const emp = employees.find(e => e.id === log.employeeId);
                            return (
                                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-3 text-slate-500 whitespace-nowrap">
                                        {new Date(log.timestamp).toLocaleString('vi-VN')}
                                    </td>
                                    <td className="px-6 py-3">
                                        <div className="flex items-center gap-2">
                                            {emp ? (
                                                <img src={emp.avatar} className="w-6 h-6 rounded-full border border-slate-200" alt="" />
                                            ) : (
                                                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] text-slate-500">?</div>
                                            )}
                                            <span className="font-medium text-slate-700">{log.employeeName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold border ${
                                            log.action === 'LOGIN' ? 'bg-green-50 text-green-700 border-green-200' :
                                            log.action === 'LOGOUT' ? 'bg-slate-100 text-slate-600 border-slate-200' :
                                            log.action === 'CLAIM_CHAT' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                            'bg-blue-50 text-blue-700 border-blue-200'
                                        }`}>
                                            {getActionIcon(log.action)}
                                            {getActionLabel(log.action)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-slate-600">
                                        {log.description}
                                    </td>
                                </tr>
                            );
                        })}
                        {filteredLogs.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                    Không tìm thấy hoạt động nào.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ActivityLogViewer;
