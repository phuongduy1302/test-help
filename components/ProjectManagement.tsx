import React, { useState, useEffect, useRef } from 'react';
import { Project, ProjectItem, Employee, Customer, ProjectType, Role, ChatChannel, ChatMessage } from '../types';
import { Hammer, Plus, Search, Calendar, User, MapPin, CheckCircle2, Circle, MoreVertical, Settings, Wrench, Monitor, X, MessageSquare, Send, UserPlus, BarChart3, Clock, AlertCircle, PieChart } from 'lucide-react';

interface ProjectManagementProps {
    projects: Project[];
    employees: Employee[];
    customers: Customer[];
    currentUser: Employee;
    onAddProject: (project: Project) => void;
    onUpdateProject: (projectId: string, updates: Partial<Project>) => void;
    onUpdateProjectItem: (projectId: string, itemId: string, updates: Partial<ProjectItem>) => void;
    // Chat Props
    chatChannels?: ChatChannel[];
    onSendMessage?: (channelId: string, text: string) => void;
    onCreateProjectChat?: (projectId: string, project: Project) => void;
    onAddMemberToChat?: (channelId: string, empId: string) => void;
}

const ProjectManagement: React.FC<ProjectManagementProps> = ({
    projects, employees, customers, currentUser, onAddProject, onUpdateProject, onUpdateProjectItem,
    chatChannels, onSendMessage, onCreateProjectChat, onAddMemberToChat
}) => {
    const [activeProject, setActiveProject] = useState<Project | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'tasks' | 'chat' | 'analytics'>('tasks');
    
    // Create Form State
    const [newProjName, setNewProjName] = useState('');
    const [newProjCustomer, setNewProjCustomer] = useState('');
    const [newProjType, setNewProjType] = useState<ProjectType>('Construction');
    const [newProjLocation, setNewProjLocation] = useState('');
    const [newProjManager, setNewProjManager] = useState('');

    // Chat State
    const [chatInput, setChatInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

    const getTypeIcon = (type: ProjectType) => {
        switch(type) {
            case 'Construction': return <Hammer size={18} className="text-orange-500" />;
            case 'Support': return <Wrench size={18} className="text-blue-500" />;
            case 'Software': return <Settings size={18} className="text-purple-500" />;
            default: return <Hammer size={18} />;
        }
    }

    const getStatusColor = (status: Project['status']) => {
        switch(status) {
            case 'In Progress': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'Completed': return 'bg-green-100 text-green-700 border-green-200';
            case 'Planning': return 'bg-slate-100 text-slate-700 border-slate-200';
            default: return 'bg-slate-100 text-slate-700';
        }
    }

    const calculateProgress = (items: ProjectItem[]) => {
        if (items.length === 0) return 0;
        const completed = items.filter(i => i.isCompleted).length;
        return Math.round((completed / items.length) * 100);
    }

    const handleCreateProject = (e: React.FormEvent) => {
        e.preventDefault();
        
        let templateItems: ProjectItem[] = [];
        
        if (newProjType === 'Construction') {
            const items = [
                "Bảng hiệu", "Kéo dây mạng", "Bấm đầu mạng", "Làm điện", 
                "Lắp máy", "Gắn Server", "Lắp ghế", "Cài đặt phần mềm", "Bàn giao & Thanh toán"
            ];
            templateItems = items.map((name, idx) => ({
                id: `pi-${Date.now()}-${idx}`,
                name,
                isCompleted: false,
                assigneeId: ''
            }));
        } else if (newProjType === 'Support') {
            templateItems = [
                { id: `pi-${Date.now()}-1`, name: "Kiểm tra mạng", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-2`, name: "Xử lý lỗi máy trạm", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-3`, name: "Vệ sinh thiết bị", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-4`, name: "Bảo trì định kỳ", isCompleted: false, assigneeId: '' },
            ];
        } else if (newProjType === 'Software') {
            templateItems = [
                { id: `pi-${Date.now()}-1`, name: "Cài đặt Master Server", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-2`, name: "Triển khai Client", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-3`, name: "Update Game", isCompleted: false, assigneeId: '' },
                { id: `pi-${Date.now()}-4`, name: "Hướng dẫn sử dụng", isCompleted: false, assigneeId: '' },
            ];
        }

        const newProject: Project = {
            id: `proj-${Date.now()}`,
            name: newProjName,
            customerId: newProjCustomer,
            type: newProjType,
            status: 'Planning',
            items: templateItems,
            location: newProjLocation,
            startDate: new Date().toISOString(),
            managerId: newProjManager || currentUser.id
        };

        onAddProject(newProject);
        setIsCreateModalOpen(false);
        // Reset form
        setNewProjName(''); setNewProjLocation('');
    };

    const handleFinishProject = () => {
        if (!activeProject) return;
        const confirm = window.confirm("Xác nhận hoàn tất dự án? Thời gian kết thúc sẽ được ghi nhận.");
        if (confirm) {
            onUpdateProject(activeProject.id, {
                status: 'Completed',
                endDate: new Date().toISOString()
            });
            // Optimistic update
            setActiveProject({
                ...activeProject,
                status: 'Completed',
                endDate: new Date().toISOString()
            });
        }
    };

    // Chat Logic
    const currentProjectChat = chatChannels?.find(c => c.projectId === activeProject?.id);
    
    useEffect(() => {
        if (activeTab === 'chat' && messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [activeTab, currentProjectChat?.messages]);

    const handleSendChat = (e: React.FormEvent) => {
        e.preventDefault();
        if (chatInput.trim() && currentProjectChat && onSendMessage) {
            onSendMessage(currentProjectChat.id, chatInput);
            setChatInput('');
        }
    };

    const handleAddMember = (empId: string) => {
        if (currentProjectChat && onAddMemberToChat) {
            onAddMemberToChat(currentProjectChat.id, empId);
            setIsAddMemberOpen(false);
        }
    };

    // --- Analytics Helper ---
    const getProjectDuration = (project: Project) => {
        const start = new Date(project.startDate);
        const end = project.endDate ? new Date(project.endDate) : new Date();
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
        return { diffDays, start, end, isRunning: !project.endDate };
    };

    const getResourceAnalysis = (project: Project) => {
        const workload: Record<string, { assigned: number, completed: number }> = {};
        
        // Count tasks per user
        project.items.forEach(item => {
            if (item.assigneeId) {
                if (!workload[item.assigneeId]) workload[item.assigneeId] = { assigned: 0, completed: 0 };
                workload[item.assigneeId].assigned += 1;
                if (item.isCompleted) workload[item.assigneeId].completed += 1;
            }
        });

        // Identify idle members (Technical staff not in workload)
        // Assume technical roles are DEV, SUPPORT, OPERATOR
        const technicalRoles = [Role.DEV, Role.SUPPORT, Role.OPERATOR];
        const allTechStaff = employees.filter(e => technicalRoles.includes(e.accessRole) && e.id !== project.managerId);
        
        const idleMembers = allTechStaff.filter(e => !workload[e.id]);

        return { workload, idleMembers };
    };

    return (
        <div className="h-full flex flex-col bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Thi công & Dự án</h2>
                    <p className="text-slate-500">Quản lý lắp đặt iCafe, bảo trì và triển khai phần mềm.</p>
                </div>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="bg-[#ef4444] text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-red-500/20 hover:bg-red-600 transition-colors flex items-center gap-2"
                >
                    <Plus size={20} /> Tạo dự án mới
                </button>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Project List */}
                <div className="w-1/3 border-r border-slate-200 bg-slate-50 flex flex-col">
                    <div className="p-4 border-b border-slate-200">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input type="text" placeholder="Tìm dự án..." className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444]" />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-2">
                        {projects.map(proj => {
                            const progress = calculateProgress(proj.items);
                            const customer = customers.find(c => c.id === proj.customerId);
                            return (
                                <div 
                                    key={proj.id} 
                                    onClick={() => { setActiveProject(proj); setActiveTab('tasks'); }}
                                    className={`p-4 rounded-xl border cursor-pointer transition-all ${activeProject?.id === proj.id ? 'bg-white border-[#ef4444] shadow-md ring-1 ring-[#ef4444]/20' : 'bg-white border-slate-200 hover:border-slate-300'}`}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-slate-100 p-1.5 rounded-lg">
                                                {getTypeIcon(proj.type)}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-slate-800 text-sm line-clamp-1">{proj.name}</h4>
                                                <p className="text-xs text-slate-500">{customer?.name}</p>
                                            </div>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getStatusColor(proj.status)}`}>
                                            {proj.status}
                                        </span>
                                    </div>
                                    <div className="mt-3">
                                        <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                                            <span>Tiến độ</span>
                                            <span>{progress}%</span>
                                        </div>
                                        <div className="w-full bg-slate-100 rounded-full h-2 shadow-inner">
                                            <div 
                                                className={`h-2 rounded-full transition-all duration-500 ${progress === 100 ? 'bg-green-500' : 'bg-[#ef4444]'}`} 
                                                style={{width: `${progress}%`}}
                                            ></div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between mt-3 text-xs text-slate-500">
                                        <div className="flex items-center gap-1">
                                            <MapPin size={12} />
                                            <span className="truncate max-w-[100px]">{proj.location || 'N/A'}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Calendar size={12} />
                                            {new Date(proj.startDate).toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'})}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Project Details */}
                <div className="w-2/3 flex flex-col bg-white">
                    {activeProject ? (
                        <>
                            <div className="p-6 border-b border-slate-100">
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h3 className="text-2xl font-bold text-slate-800">{activeProject.name}</h3>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-slate-600">
                                            <div className="flex items-center gap-1">
                                                <User size={16} className="text-slate-400" />
                                                Quản lý: <span className="font-medium text-slate-800">{employees.find(e => e.id === activeProject.managerId)?.name}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <MapPin size={16} className="text-slate-400" />
                                                {activeProject.location}
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Clock size={16} className="text-slate-400" />
                                                {activeProject.status === 'Completed' 
                                                    ? <span className="text-green-600 font-bold">Đã hoàn thành</span> 
                                                    : <span className="text-blue-600 font-bold">Đang thực hiện</span>
                                                }
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex items-center gap-2">
                                        {activeProject.status !== 'Completed' && (
                                            <button 
                                                onClick={handleFinishProject}
                                                className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 border border-green-200 rounded-lg hover:bg-green-100 text-sm font-bold transition-colors"
                                            >
                                                <CheckCircle2 size={16} /> Hoàn tất dự án
                                            </button>
                                        )}
                                        <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-400">
                                            <MoreVertical size={20} />
                                        </button>
                                    </div>
                                </div>
                                <div className="flex justify-between items-center">
                                    <div className="flex gap-2">
                                        <div className="px-3 py-1 bg-slate-100 rounded text-xs font-medium text-slate-600 border border-slate-200">
                                            {activeProject.type === 'Construction' ? 'Thi công iCafe' : activeProject.type === 'Support' ? 'Hỗ trợ kỹ thuật' : 'Cài đặt phần mềm'}
                                        </div>
                                        <div className="px-3 py-1 bg-indigo-50 rounded text-xs font-medium text-indigo-600 border border-indigo-100">
                                            Khách hàng: {customers.find(c => c.id === activeProject.customerId)?.name}
                                        </div>
                                    </div>
                                    
                                    {/* Tabs */}
                                    <div className="flex bg-slate-100 p-1 rounded-lg">
                                        <button 
                                            onClick={() => setActiveTab('tasks')}
                                            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${activeTab === 'tasks' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                        >
                                            Hạng mục công việc
                                        </button>
                                        <button 
                                            onClick={() => setActiveTab('analytics')}
                                            className={`px-4 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${activeTab === 'analytics' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                        >
                                            <BarChart3 size={14} /> Phân tích & Hiệu suất
                                        </button>
                                        <button 
                                            onClick={() => setActiveTab('chat')}
                                            className={`px-4 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${activeTab === 'chat' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:text-slate-700'}`}
                                        >
                                            <MessageSquare size={14} /> Thảo luận dự án
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto bg-slate-50/30">
                                {activeTab === 'tasks' && (
                                    <div className="p-6">
                                        <div className="flex justify-between items-center mb-4">
                                            <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                                <ClipboardListIcon /> Hạng mục công việc ({activeProject.items.length})
                                            </h4>
                                            <div className="text-sm text-slate-500">
                                                Đã xong: <span className="font-bold text-green-600">{activeProject.items.filter(i => i.isCompleted).length}</span> / {activeProject.items.length}
                                            </div>
                                        </div>
                                        
                                        <div className="w-full bg-slate-200 h-2 rounded-full mb-6">
                                            <div 
                                                className="bg-green-500 h-2 rounded-full transition-all duration-700" 
                                                style={{width: `${calculateProgress(activeProject.items)}%`}}
                                            ></div>
                                        </div>

                                        <div className="space-y-2">
                                            {activeProject.items.map((item, idx) => (
                                                <div key={item.id} className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors bg-white group">
                                                    <button 
                                                        onClick={() => onUpdateProjectItem(activeProject.id, item.id, { isCompleted: !item.isCompleted })}
                                                        className={`shrink-0 transition-colors ${item.isCompleted ? 'text-green-500' : 'text-slate-300 hover:text-green-500'}`}
                                                    >
                                                        {item.isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                                                    </button>
                                                    
                                                    <div className="flex-1">
                                                        <p className={`font-medium ${item.isCompleted ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                                                            {item.name}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-2">
                                                        <select 
                                                            className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:border-blue-500 text-slate-600"
                                                            value={item.assigneeId || ''}
                                                            onChange={(e) => onUpdateProjectItem(activeProject.id, item.id, { assigneeId: e.target.value })}
                                                        >
                                                            <option value="">-- Chưa giao --</option>
                                                            {employees
                                                                .filter(e => e.accessRole !== Role.SALES) // Filter logic usually for tech staff
                                                                .map(e => (
                                                                <option key={e.id} value={e.id}>{e.name}</option>
                                                            ))}
                                                        </select>
                                                        {item.assigneeId && (
                                                            <img 
                                                                src={employees.find(e => e.id === item.assigneeId)?.avatar} 
                                                                className="w-8 h-8 rounded-full border border-slate-200" 
                                                                title={employees.find(e => e.id === item.assigneeId)?.name}
                                                                alt=""
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'analytics' && (
                                    <div className="p-6 space-y-6">
                                        {/* Time Tracking Card */}
                                        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                                            <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                <Clock size={18} className="text-blue-500"/> Thời gian thực hiện
                                            </h4>
                                            {(() => {
                                                const { diffDays, start, end, isRunning } = getProjectDuration(activeProject);
                                                return (
                                                    <div className="grid grid-cols-3 gap-4">
                                                        <div className="p-3 bg-slate-50 rounded-lg">
                                                            <p className="text-xs text-slate-500 mb-1">Bắt đầu</p>
                                                            <p className="font-medium text-slate-800">{start.toLocaleDateString('vi-VN')}</p>
                                                        </div>
                                                        <div className="p-3 bg-slate-50 rounded-lg">
                                                            <p className="text-xs text-slate-500 mb-1">Kết thúc</p>
                                                            <p className={`font-medium ${isRunning ? 'text-blue-600 italic' : 'text-slate-800'}`}>
                                                                {isRunning ? 'Đang thực hiện...' : end.toLocaleDateString('vi-VN')}
                                                            </p>
                                                        </div>
                                                        <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg">
                                                            <p className="text-xs text-blue-600 mb-1">Tổng thời gian</p>
                                                            <p className="font-bold text-blue-800 text-lg">{diffDays} ngày</p>
                                                        </div>
                                                    </div>
                                                )
                                            })()}
                                        </div>

                                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                            {/* Resource Allocation */}
                                            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                                                <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                    <PieChart size={18} className="text-purple-500"/> Phân bổ công việc
                                                </h4>
                                                <div className="space-y-3">
                                                    {(() => {
                                                        const { workload } = getResourceAnalysis(activeProject);
                                                        if (Object.keys(workload).length === 0) return <p className="text-sm text-slate-400">Chưa có công việc nào được giao.</p>
                                                        
                                                        const totalItems = activeProject.items.length;

                                                        return Object.entries(workload).map(([empId, stats]) => {
                                                            const emp = employees.find(e => e.id === empId);
                                                            const percent = Math.round((stats.assigned / totalItems) * 100);
                                                            return (
                                                                <div key={empId} className="flex items-center gap-3">
                                                                    <img src={emp?.avatar} className="w-8 h-8 rounded-full border border-slate-100" alt="" />
                                                                    <div className="flex-1">
                                                                        <div className="flex justify-between items-center mb-1">
                                                                            <span className="text-sm font-medium text-slate-700">{emp?.name}</span>
                                                                            <span className="text-xs font-bold text-slate-600">{percent}% ({stats.assigned} việc)</span>
                                                                        </div>
                                                                        <div className="w-full bg-slate-100 h-1.5 rounded-full">
                                                                            <div className="bg-purple-500 h-1.5 rounded-full" style={{width: `${percent}%`}}></div>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )
                                                        });
                                                    })()}
                                                </div>
                                            </div>

                                            {/* Idle Resources */}
                                            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                                                <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                                                    <AlertCircle size={18} className="text-amber-500"/> Nhân sự khả dụng (Chưa tham gia)
                                                </h4>
                                                <div className="space-y-2 max-h-60 overflow-y-auto">
                                                    {(() => {
                                                        const { idleMembers } = getResourceAnalysis(activeProject);
                                                        if (idleMembers.length === 0) return <p className="text-sm text-green-600">Tất cả nhân sự kỹ thuật đều đã tham gia!</p>;

                                                        return idleMembers.map(emp => (
                                                            <div key={emp.id} className="flex items-center gap-3 p-2 bg-amber-50 rounded-lg border border-amber-100">
                                                                <img src={emp.avatar} className="w-8 h-8 rounded-full" alt="" />
                                                                <div>
                                                                    <p className="text-sm font-medium text-slate-800">{emp.name}</p>
                                                                    <p className="text-[10px] text-slate-500">{emp.role}</p>
                                                                </div>
                                                                <div className="ml-auto px-2 py-1 bg-white rounded text-[10px] font-bold text-amber-600 shadow-sm">
                                                                    Free
                                                                </div>
                                                            </div>
                                                        ));
                                                    })()}
                                                </div>
                                                <p className="text-[10px] text-slate-400 mt-3 italic">
                                                    * Danh sách này gợi ý các nhân viên kỹ thuật chưa được giao việc trong dự án này để tối ưu nguồn lực.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'chat' && (
                                    <div className="h-full flex flex-col">
                                        {/* Chat Interface */}
                                        {currentProjectChat ? (
                                            <>
                                                <div className="p-3 bg-white border-b border-slate-200 flex justify-between items-center text-xs text-slate-500">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-bold text-slate-700">Thành viên:</span>
                                                        <div className="flex -space-x-2">
                                                            {currentProjectChat.participants.map(pid => (
                                                                <img 
                                                                    key={pid} 
                                                                    src={employees.find(e => e.id === pid)?.avatar} 
                                                                    className="w-6 h-6 rounded-full border border-white"
                                                                    title={employees.find(e => e.id === pid)?.name}
                                                                    alt=""
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="relative">
                                                        <button 
                                                            onClick={() => setIsAddMemberOpen(!isAddMemberOpen)}
                                                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 bg-blue-50 px-2 py-1 rounded"
                                                        >
                                                            <UserPlus size={14} /> Thêm nhân viên
                                                        </button>
                                                        
                                                        {isAddMemberOpen && (
                                                            <div className="absolute top-8 right-0 w-48 bg-white border border-slate-200 shadow-xl rounded-lg z-50 p-2 max-h-60 overflow-y-auto">
                                                                <p className="text-[10px] text-slate-400 mb-2 uppercase font-bold">Chọn nhân viên để thêm:</p>
                                                                {employees
                                                                    .filter(e => !currentProjectChat.participants.includes(e.id))
                                                                    .map(emp => (
                                                                        <div 
                                                                            key={emp.id} 
                                                                            onClick={() => handleAddMember(emp.id)}
                                                                            className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded cursor-pointer"
                                                                        >
                                                                            <img src={emp.avatar} className="w-5 h-5 rounded-full" alt="" />
                                                                            <span className="text-xs text-slate-700 truncate">{emp.name}</span>
                                                                        </div>
                                                                    ))
                                                                }
                                                                {employees.filter(e => !currentProjectChat.participants.includes(e.id)).length === 0 && (
                                                                    <div className="text-center text-xs text-slate-400 py-2">Tất cả nhân viên đã tham gia</div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                                    {currentProjectChat.messages.map((msg) => {
                                                        const isMe = msg.senderId === currentUser.id;
                                                        return (
                                                            <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                                                                {!isMe && !msg.isSystem && (
                                                                    <img src={msg.avatar} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
                                                                )}
                                                                <div className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} max-w-[80%]`}>
                                                                    {!msg.isSystem && (
                                                                        <div className="flex items-baseline gap-2 mb-1">
                                                                            <span className="text-xs font-bold text-slate-600">{isMe ? 'Bạn' : msg.senderName}</span>
                                                                            <span className="text-[10px] text-slate-400">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                                        </div>
                                                                    )}
                                                                    {msg.isSystem ? (
                                                                        <div className="text-xs text-slate-400 italic text-center w-full my-2 bg-slate-100 py-1 px-3 rounded-full mx-auto">
                                                                            {msg.content}
                                                                        </div>
                                                                    ) : (
                                                                        <div className={`px-3 py-2 rounded-xl text-sm ${isMe ? 'bg-blue-600 text-white' : 'bg-white border border-slate-200 text-slate-800'}`}>
                                                                            {msg.content}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                    <div ref={messagesEndRef} />
                                                </div>
                                                <div className="p-3 bg-white border-t border-slate-200">
                                                    <form onSubmit={handleSendChat} className="flex items-center gap-2">
                                                        <input 
                                                            type="text" 
                                                            className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                            placeholder="Nhập tin nhắn..."
                                                            value={chatInput}
                                                            onChange={(e) => setChatInput(e.target.value)}
                                                        />
                                                        <button 
                                                            type="submit" 
                                                            disabled={!chatInput.trim()}
                                                            className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                                        >
                                                            <Send size={16} />
                                                        </button>
                                                    </form>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                                                <MessageSquare size={48} className="mb-4 opacity-20" />
                                                <p className="mb-4">Chưa có kênh thảo luận cho dự án này.</p>
                                                <button 
                                                    onClick={() => onCreateProjectChat && onCreateProjectChat(activeProject.id, activeProject)}
                                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                                                >
                                                    Tạo nhóm thảo luận
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                            <Monitor size={48} className="mb-4 opacity-20" />
                            <p>Chọn một dự án để xem chi tiết</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Project Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-xl text-slate-800">Tạo dự án mới</h3>
                            <button onClick={() => setIsCreateModalOpen(false)}><X size={24} className="text-slate-400" /></button>
                        </div>
                        <form onSubmit={handleCreateProject} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Tên dự án</label>
                                <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]" 
                                    placeholder="VD: Lắp đặt Cyber Star Q9" value={newProjName} onChange={e => setNewProjName(e.target.value)} />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Loại hình</label>
                                    <select className="w-full px-4 py-2 border rounded-lg bg-white" value={newProjType} onChange={e => setNewProjType(e.target.value as ProjectType)}>
                                        <option value="Construction">Thi công iCafe (Trọn gói)</option>
                                        <option value="Support">Hỗ trợ / Bảo trì</option>
                                        <option value="Software">Cài đặt phần mềm</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Khách hàng</label>
                                    <select className="w-full px-4 py-2 border rounded-lg bg-white" value={newProjCustomer} onChange={e => setNewProjCustomer(e.target.value)} required>
                                        <option value="">Chọn khách hàng...</option>
                                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Địa điểm thi công</label>
                                <input type="text" required className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]" 
                                    placeholder="Địa chỉ thực tế..." value={newProjLocation} onChange={e => setNewProjLocation(e.target.value)} />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Quản lý dự án (PIC)</label>
                                <select className="w-full px-4 py-2 border rounded-lg bg-white" value={newProjManager} onChange={e => setNewProjManager(e.target.value)}>
                                    <option value="">Mặc định (Tôi)</option>
                                    {employees.filter(e => e.accessRole === Role.MANAGER || e.accessRole === Role.ADMIN || e.accessRole === Role.OPERATOR).map(e => (
                                        <option key={e.id} value={e.id}>{e.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 px-4 py-2 bg-slate-100 rounded-lg text-slate-700 hover:bg-slate-200">Hủy</button>
                                <button type="submit" className="flex-1 px-4 py-2 bg-[#ef4444] text-white rounded-lg hover:bg-red-600 shadow-lg shadow-red-500/20">Tạo dự án</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const ClipboardListIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
)

export default ProjectManagement;