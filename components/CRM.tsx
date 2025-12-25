
import React from 'react';
import { Customer } from '../types';
import { Search, Phone, Mail, Building, MoreHorizontal, UserCheck, Briefcase, TrendingUp, Filter, Download, Plus, ChevronDown } from 'lucide-react';

interface CRMProps {
  customers: Customer[];
}

const CRM: React.FC<CRMProps> = ({ customers }) => {
  const getStatusBadge = (status: Customer['status']) => {
    switch (status) {
      case 'Lead': return 'bg-slate-100 text-slate-600 border-slate-200';
      case 'Contacted': return 'bg-blue-50 text-blue-600 border-blue-200';
      case 'Negotiating': return 'bg-amber-50 text-amber-600 border-amber-200';
      case 'Closed': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  // Stats
  const totalCustomers = customers.length;
  const newLeads = customers.filter(c => c.status === 'Lead').length;
  const dealsClosed = customers.filter(c => c.status === 'Closed').length;

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Briefcase className="text-blue-600" /> Quản lý Khách hàng (CRM)
          </h2>
          <p className="text-slate-500 mt-1">Hệ thống quản lý quan hệ khách hàng và quy trình bán hàng chuyên nghiệp.</p>
        </div>
        <div className="flex gap-2">
            <button className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-lg font-medium hover:bg-slate-50 transition-colors text-sm shadow-sm">
                <Download size={16} /> Xuất Excel
            </button>
            <button className="bg-[#ef4444] text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-red-500/20 hover:bg-red-600 transition-colors flex items-center gap-2 text-sm">
                <Plus size={16} /> Thêm khách hàng
            </button>
        </div>
      </div>

      {/* Stats Cards - Modern Style */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Tổng khách hàng</p>
                  <h3 className="text-3xl font-bold text-slate-800 mt-1">{totalCustomers}</h3>
              </div>
              <div className="bg-blue-50 p-3 rounded-xl text-blue-600"><Briefcase size={28} /></div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Khách tiềm năng (Mới)</p>
                  <h3 className="text-3xl font-bold text-slate-800 mt-1">{newLeads}</h3>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl text-amber-600"><TrendingUp size={28} /></div>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-shadow">
              <div>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">Đã chốt hợp đồng</p>
                  <h3 className="text-3xl font-bold text-slate-800 mt-1">{dealsClosed}</h3>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600"><UserCheck size={28} /></div>
          </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-4 items-center bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                    type="text" 
                    placeholder="Tìm kiếm theo tên, công ty, SĐT..." 
                    className="w-full pl-10 pr-4 py-2.5 border-none rounded-lg focus:outline-none focus:ring-0 text-sm"
                />
          </div>
          <div className="h-8 w-px bg-slate-200 hidden md:block"></div>
          <div className="flex gap-2 pr-2">
              <div className="relative">
                  <select className="appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-[#ef4444] cursor-pointer hover:bg-slate-100 transition-colors">
                      <option>Tất cả trạng thái</option>
                      <option>Tiềm năng</option>
                      <option>Đang thương lượng</option>
                      <option>Đã chốt</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
              <div className="relative">
                  <select className="appearance-none pl-3 pr-8 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 font-medium focus:outline-none focus:ring-2 focus:ring-[#ef4444] cursor-pointer hover:bg-slate-100 transition-colors">
                      <option>Người phụ trách (Tất cả)</option>
                  </select>
                  <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 border border-slate-200 transition-colors">
                  <Filter size={18} />
              </button>
          </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex-1">
        <table className="w-full text-left border-collapse">
            <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase text-slate-500 font-bold tracking-wider">
                    <th className="px-6 py-4">Khách hàng / Công ty</th>
                    <th className="px-6 py-4">Thông tin liên hệ</th>
                    <th className="px-6 py-4">Trạng thái</th>
                    <th className="px-6 py-4">Cập nhật lần cuối</th>
                    <th className="px-6 py-4">Phụ trách (PIC)</th>
                    <th className="px-6 py-4 text-right">Thao tác</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {customers.map(cust => (
                    <tr key={cust.id} className="hover:bg-slate-50 transition-colors group">
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600 border border-slate-200">
                                    {cust.name.charAt(0)}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition-colors cursor-pointer">{cust.name}</p>
                                    <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                                        <Building size={10} className="text-slate-400" />
                                        {cust.company}
                                    </div>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 px-2 py-1 rounded w-fit">
                                    <Phone size={12} className="text-slate-400" /> 
                                    <span className="font-mono text-xs font-medium">{cust.phone}</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-600 px-2">
                                    <Mail size={12} className="text-slate-400" /> 
                                    <span className="truncate max-w-[150px] text-xs">{cust.email}</span>
                                </div>
                            </div>
                        </td>
                        <td className="px-6 py-4">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border shadow-sm ${getStatusBadge(cust.status)}`}>
                                {cust.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                            {new Date(cust.lastContact).toLocaleDateString('vi-VN')}
                        </td>
                        <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600 border border-indigo-200">
                                    {cust.assignedTo.charAt(0).toUpperCase()}
                                </div>
                                <span className="text-sm text-slate-700 font-medium">{cust.assignedTo}</span>
                            </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                            <button className="p-2 hover:bg-slate-200 rounded-lg text-slate-400 hover:text-blue-600 transition-colors">
                                <MoreHorizontal size={18} />
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>
    </div>
  );
};

export default CRM;
