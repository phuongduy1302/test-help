
import React, { useState, useRef } from 'react';
import { Task, TaskStatus, Employee, Priority, Role } from '../types';
import { Calendar, Clock, MoreVertical, Plus, CheckCircle2, AlertCircle, Lock, Filter, X, MessageSquare, Send, Star, User, Tag, Trash2, Edit2, Image as ImageIcon, UploadCloud, ArrowUpDown } from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  employees: Employee[];
  currentUser: Employee;
  onAddTask: (task: Task) => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onUpdateProgress: (taskId: string, progress: number) => void;
  onUpdateTask?: (taskId: string, updates: Partial<Task>) => void; // Added for Edit/Tagging
  onDeleteTask?: (taskId: string) => void; // Added for Delete
  onAddComment: (taskId: string, content: string) => void;
  onRateTask: (taskId: string, rating: number, feedback: string) => void;
  isPersonalView?: boolean; // New prop to control access
}

const TaskBoard: React.FC<TaskBoardProps> = ({ 
    tasks, 
    employees, 
    currentUser, 
    onAddTask, 
    onUpdateStatus,
    onUpdateProgress,
    onUpdateTask,
    onDeleteTask,
    onAddComment,
    onRateTask,
    isPersonalView = false
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterAssignee, setFilterAssignee] = useState<string>('all');
  const [filterTag, setFilterTag] = useState<string>('');
  
  // Sorting State
  const [sortBy, setSortBy] = useState<'newest' | 'dueDate' | 'priority' | 'assignee'>('newest');
  
  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  
  // Comment Input
  const [commentInput, setCommentInput] = useState('');

  // Rating State
  const [ratingInput, setRatingInput] = useState(0);
  const [feedbackInput, setFeedbackInput] = useState('');
  
  // Permissions
  const canCreateTask = currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER || isPersonalView;
  
  // Task Form State
  const [taskId, setTaskId] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState(employees[0]?.id || '');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>(Priority.MEDIUM);
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  
  // Tags State
  const [newTaskTags, setNewTaskTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  // Attachments State
  const [newTaskAttachments, setNewTaskAttachments] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 0. Get Unique Tags for Filter Dropdown
  const uniqueTags = Array.from(new Set(tasks.flatMap(t => t.tags || []))).sort();

  // 1. Filter Logic
  const filteredTasks = tasks.filter(task => {
    const matchStatus = filterStatus === 'all' || task.status === filterStatus;
    const matchPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchAssignee = filterAssignee === 'all' || task.assigneeId === filterAssignee;
    // Check if tag matches exact string from dropdown (or empty)
    const matchTag = !filterTag || (task.tags && task.tags.includes(filterTag));
    
    return matchStatus && matchPriority && matchAssignee && matchTag;
  });

  // 2. Sort Logic
  const getPriorityWeight = (p: Priority) => {
      switch(p) {
          case Priority.URGENT: return 4;
          case Priority.HIGH: return 3;
          case Priority.MEDIUM: return 2;
          case Priority.LOW: return 1;
          default: return 0;
      }
  };

  const sortedTasks = [...filteredTasks].sort((a, b) => {
      switch (sortBy) {
          case 'dueDate':
              // Ascending: Earliest date first
              return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          case 'priority':
              // Descending: Higher priority first
              return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
          case 'assignee':
              // Alphabetical A-Z
              const nameA = employees.find(e => e.id === a.assigneeId)?.name || '';
              const nameB = employees.find(e => e.id === b.assigneeId)?.name || '';
              return nameA.localeCompare(nameB);
          case 'newest':
          default:
              // Descending: Newest created first
              return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
  });

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.URGENT: return 'bg-red-50 text-red-700 border-red-200 ring-1 ring-red-100';
      case Priority.HIGH: return 'bg-orange-50 text-orange-700 border-orange-200 ring-1 ring-orange-100';
      case Priority.MEDIUM: return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
      switch(status) {
          case TaskStatus.DONE: return 'bg-green-500';
          case TaskStatus.IN_PROGRESS: return 'bg-orange-500'; // Fire Theme: Active = Orange
          case TaskStatus.REVIEW: return 'bg-purple-500'; // Fire Theme: Review = Purple
          default: return 'bg-slate-300';
      }
  }

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') {
          e.preventDefault();
          if (tagInput.trim() && !newTaskTags.includes(tagInput.trim())) {
              setNewTaskTags([...newTaskTags, tagInput.trim()]);
              setTagInput('');
          }
      }
  };

  // Helper: Compress Image to avoid LocalStorage Quota Exceeded
  const compressImage = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = (event) => {
              const img = new Image();
              img.src = event.target?.result as string;
              img.onload = () => {
                  const canvas = document.createElement('canvas');
                  const MAX_WIDTH = 800; // Resize to max 800px width
                  const MAX_HEIGHT = 800;
                  let width = img.width;
                  let height = img.height;

                  if (width > height) {
                      if (width > MAX_WIDTH) {
                          height *= MAX_WIDTH / width;
                          width = MAX_WIDTH;
                      }
                  } else {
                      if (height > MAX_HEIGHT) {
                          width *= MAX_HEIGHT / height;
                          height = MAX_HEIGHT;
                      }
                  }
                  canvas.width = width;
                  canvas.height = height;
                  const ctx = canvas.getContext('2d');
                  ctx?.drawImage(img, 0, 0, width, height);
                  // Compress to JPEG with 0.7 quality
                  resolve(canvas.toDataURL('image/jpeg', 0.7));
              };
              img.onerror = (err) => reject(err);
          };
          reader.onerror = (err) => reject(err);
      });
  };

  // Image Upload Handling with Compression
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          setIsUploading(true);
          const files = Array.from(e.target.files) as File[];
          
          try {
              const promises = files.map(file => compressImage(file));
              const compressedImages = await Promise.all(promises);
              setNewTaskAttachments(prev => [...prev, ...compressedImages]);
          } catch (error) {
              console.error("Error processing images", error);
              alert("Lỗi khi xử lý ảnh. Vui lòng thử lại.");
          } finally {
              setIsUploading(false);
              // Reset input
              if (fileInputRef.current) fileInputRef.current.value = '';
          }
      }
  };

  const removeAttachment = (indexToRemove: number) => {
      setNewTaskAttachments(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Tagging in Detail Modal
  const handleDetailTagAdd = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && onUpdateTask && currentSelectedTask) {
          e.preventDefault();
          const val = (e.target as HTMLInputElement).value.trim();
          if (val && (!currentSelectedTask.tags || !currentSelectedTask.tags.includes(val))) {
              const updatedTags = [...(currentSelectedTask.tags || []), val];
              onUpdateTask(currentSelectedTask.id, { tags: updatedTags });
              (e.target as HTMLInputElement).value = '';
          }
      }
  };

  const handleDetailTagRemove = (tagToRemove: string) => {
      if (onUpdateTask && currentSelectedTask) {
          const updatedTags = (currentSelectedTask.tags || []).filter(t => t !== tagToRemove);
          onUpdateTask(currentSelectedTask.id, { tags: updatedTags });
      }
  };

  const removeTag = (tagToRemove: string) => {
      setNewTaskTags(newTaskTags.filter(tag => tag !== tagToRemove));
  };

  const openAddModal = () => {
      setModalMode('add');
      setNewTaskTitle('');
      setNewTaskDesc('');
      setNewTaskAssignee(isPersonalView ? currentUser.id : employees[0]?.id || '');
      setNewTaskPriority(Priority.MEDIUM);
      setNewTaskDueDate(new Date(Date.now() + 86400000).toISOString().split('T')[0]);
      setNewTaskTags([]);
      setNewTaskAttachments([]);
      setIsFormOpen(true);
  }

  const openEditModal = (e: React.MouseEvent, task: Task) => {
      e.stopPropagation();
      setModalMode('edit');
      setTaskId(task.id);
      setNewTaskTitle(task.title);
      setNewTaskDesc(task.description);
      setNewTaskAssignee(task.assigneeId);
      setNewTaskPriority(task.priority);
      setNewTaskDueDate(task.dueDate.split('T')[0]);
      setNewTaskTags(task.tags || []);
      setNewTaskAttachments(task.attachments || []);
      setIsFormOpen(true);
  }

  const handleDeleteTask = (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      if(window.confirm("Bạn có chắc muốn xóa công việc này?") && onDeleteTask) {
          onDeleteTask(id);
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle || !newTaskAssignee) return;

    if (modalMode === 'add') {
        const newTask: Task = {
            id: `task-${Date.now()}`,
            title: newTaskTitle,
            description: newTaskDesc,
            assigneeId: newTaskAssignee,
            status: TaskStatus.TODO,
            priority: newTaskPriority,
            progress: 0,
            dueDate: newTaskDueDate || new Date(Date.now() + 86400000).toISOString(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            comments: [],
            tags: newTaskTags,
            attachments: newTaskAttachments
        };
        onAddTask(newTask);
    } else if (modalMode === 'edit' && onUpdateTask) {
        onUpdateTask(taskId, {
            title: newTaskTitle,
            description: newTaskDesc,
            assigneeId: newTaskAssignee,
            priority: newTaskPriority,
            dueDate: newTaskDueDate,
            tags: newTaskTags,
            attachments: newTaskAttachments,
            updatedAt: new Date().toISOString()
        });
    }

    setIsFormOpen(false);
  };

  const handleOpenTaskDetail = (task: Task) => {
      setSelectedTask(task);
      setCommentInput('');
      setRatingInput(task.rating || 0);
      setFeedbackInput(task.customerFeedback || '');
  }

  const submitComment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!selectedTask || !commentInput.trim()) return;
      onAddComment(selectedTask.id, commentInput);
      setCommentInput('');
  }

  const submitRating = () => {
      if (!selectedTask || ratingInput === 0) return;
      onRateTask(selectedTask.id, ratingInput, feedbackInput);
      alert('Đã gửi đánh giá thành công!');
  }

  const currentSelectedTask = tasks.find(t => t.id === selectedTask?.id) || selectedTask;
  
  const canUpdateProgress = currentSelectedTask && (
      currentUser.accessRole === Role.ADMIN || 
      currentUser.accessRole === Role.MANAGER || 
      currentUser.id === currentSelectedTask.assigneeId
  );

  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{isPersonalView ? "Công việc của tôi" : "Quản lý Công việc"}</h2>
          <p className="text-slate-500">Theo dõi tiến độ {isPersonalView ? "cá nhân" : "dự án"} CAG Pro</p>
        </div>
        
        {canCreateTask && (
            <button 
            onClick={openAddModal}
            // Fire Theme Button
            className="bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-orange-500/20 flex items-center gap-2 transition-all transform active:scale-95"
            >
            <Plus size={20} />
            {isPersonalView ? "Thêm việc cá nhân" : "Giao việc mới"}
            </button>
        )}
      </div>

      {/* Filters & Sort Bar - Fire Theme Accents */}
      <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm mb-6 flex flex-col md:flex-row gap-4 md:items-center justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-slate-500 mr-2">
                <Filter size={18} />
                <span className="font-medium text-sm">Lọc:</span>
            </div>

            <select
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-slate-50 min-w-[140px] cursor-pointer hover:border-red-200 transition-colors"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
            >
                <option value="all">Tất cả trạng thái</option>
                {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            <select
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-slate-50 min-w-[140px] cursor-pointer hover:border-red-200 transition-colors"
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
            >
                <option value="all">Tất cả mức độ</option>
                {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
            </select>

            {!isPersonalView && (
                <select
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-slate-50 min-w-[160px] cursor-pointer hover:border-red-200 transition-colors"
                    value={filterAssignee}
                    onChange={(e) => setFilterAssignee(e.target.value)}
                >
                    <option value="all">Tất cả nhân viên</option>
                    {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
            )}

            <div className="relative">
                <Tag size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <select
                    className="pl-9 pr-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-slate-50 min-w-[140px] cursor-pointer appearance-none hover:border-red-200 transition-colors"
                    value={filterTag}
                    onChange={(e) => setFilterTag(e.target.value)}
                >
                    <option value="">Tất cả tags</option>
                    {uniqueTags.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                    ))}
                </select>
            </div>

            {/* Sorting Separator */}
            <div className="w-px h-8 bg-slate-200 mx-1 hidden md:block"></div>

            <div className="flex items-center gap-2">
                <ArrowUpDown size={16} className="text-slate-400" />
                <select
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-slate-50 font-medium cursor-pointer"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                >
                    <option value="newest">Mới nhất</option>
                    <option value="dueDate">Hạn chót (Tăng dần)</option>
                    <option value="priority">Độ ưu tiên (Cao nhất)</option>
                    <option value="assignee">Tên nhân viên (A-Z)</option>
                </select>
            </div>
          </div>

          {(filterStatus !== 'all' || filterPriority !== 'all' || filterAssignee !== 'all' || filterTag) && (
            <button
                onClick={() => {
                    setFilterStatus('all');
                    setFilterPriority('all');
                    setFilterAssignee('all');
                    setFilterTag('');
                }}
                className="flex items-center gap-1 text-[#ef4444] text-sm hover:text-red-700 font-medium px-3 py-1.5 rounded hover:bg-red-50 transition-colors"
            >
                <X size={16} />
                Xóa bộ lọc
            </button>
          )}
      </div>

      {/* Task List */}
      {sortedTasks.length === 0 ? (
          <div className="bg-white rounded-xl p-12 border border-slate-100 flex flex-col items-center justify-center text-center">
             <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                 <Filter size={32} className="text-slate-300" />
             </div>
             <h3 className="text-lg font-bold text-slate-700">Không tìm thấy công việc</h3>
             <p className="text-slate-500 mt-1 max-w-sm">
                 Không có công việc nào phù hợp với các bộ lọc bạn đã chọn.
             </p>
          </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
            {sortedTasks.map((task) => {
            const assignee = employees.find(e => e.id === task.assigneeId);
            const isOverdue = new Date(task.dueDate) < new Date() && task.status !== TaskStatus.DONE;
            
            // Logic: Only Assignee or Manager/Admin can update status
            const canUpdate = currentUser.accessRole === Role.ADMIN || 
                                currentUser.accessRole === Role.MANAGER || 
                                currentUser.id === task.assigneeId;
            // Logic: Can edit/delete if you are admin OR you are the assignee in personal view
            const canEdit = currentUser.accessRole === Role.ADMIN || (isPersonalView && currentUser.id === task.assigneeId);

            return (
                <div 
                    key={task.id} 
                    onClick={() => handleOpenTaskDetail(task)}
                    className={`rounded-xl p-5 border shadow-sm hover:shadow-md transition-all group cursor-pointer ${
                        isOverdue 
                        ? 'bg-red-50/60 border-red-200' 
                        : 'bg-white border-slate-100 hover:border-red-200'
                    }`}
                >
                <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                            {task.priority}
                            </span>
                            {isOverdue && (
                            <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-white border border-red-200 px-2 py-0.5 rounded shadow-sm">
                                <AlertCircle size={12} /> Trễ hạn
                            </span>
                            )}
                            {task.rating ? (
                                <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded">
                                    <Star size={10} fill="currentColor" /> {task.rating}/5
                                </span>
                            ) : null}
                        </div>
                        <h3 className="font-bold text-slate-800 text-lg group-hover:text-[#ef4444] transition-colors">{task.title}</h3>
                        
                        {/* Cover Image Thumbnail */}
                        {task.attachments && task.attachments.length > 0 && (
                            <div className="my-2 relative group/image">
                                <img 
                                    src={task.attachments[0]} 
                                    alt="Task Cover" 
                                    className="w-full h-32 object-cover rounded-lg border border-slate-200"
                                />
                                {task.attachments.length > 1 && (
                                    <div className="absolute bottom-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full font-bold">
                                        +{task.attachments.length - 1}
                                    </div>
                                )}
                            </div>
                        )}

                        <p className="text-slate-500 text-sm line-clamp-1 mb-2">{task.description}</p>
                        
                        {/* Tags Display - Fire Theme Tags */}
                        {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {task.tags.map((tag, idx) => (
                                    <span 
                                        key={idx} 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setFilterTag(tag);
                                        }}
                                        className="bg-orange-50 text-orange-700 border border-orange-200 text-[10px] px-2 py-0.5 rounded-full font-bold flex items-center gap-1 shadow-sm cursor-pointer hover:bg-orange-100 hover:border-orange-300 transition-colors"
                                    >
                                        <Tag size={10} className="text-orange-500" /> {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                    {canEdit ? (
                        <div className="flex gap-1">
                            <button 
                                onClick={(e) => openEditModal(e, task)} 
                                className="text-slate-400 hover:text-blue-600 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Sửa"
                            >
                                <Edit2 size={18} />
                            </button>
                            <button 
                                onClick={(e) => handleDeleteTask(e, task.id)} 
                                className="text-slate-400 hover:text-red-600 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Xóa"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ) : (
                        <button className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">
                            <MoreVertical size={20} />
                        </button>
                    )}
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                    <div className="flex justify-between text-xs font-medium text-slate-500 mb-1">
                        <span>Tiến độ</span>
                        <span>{task.progress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div 
                            className={`h-2.5 rounded-full transition-all duration-500 ${getStatusColor(task.status)}`}
                            style={{ width: `${task.progress}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                    {assignee && (
                        <div className="flex items-center gap-2" title={assignee.name}>
                            <img src={assignee.avatar} className="w-6 h-6 rounded-full object-cover" alt="" />
                            <span className="text-sm font-medium text-slate-600">{assignee.name}</span>
                        </div>
                    )}
                    <div className="flex items-center gap-1 text-slate-400 text-xs ml-2">
                        <MessageSquare size={14} />
                        <span>{task.comments?.length || 0}</span>
                    </div>
                    {task.attachments && task.attachments.length > 0 && (
                        <div className="flex items-center gap-1 text-slate-400 text-xs">
                            <ImageIcon size={14} />
                            <span>{task.attachments.length}</span>
                        </div>
                    )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-slate-400">
                        <div className={`flex items-center gap-1 ${isOverdue ? 'text-red-600 font-bold' : ''}`}>
                            <Calendar size={14} />
                            <span>{new Date(task.dueDate).toLocaleDateString('vi-VN')}</span>
                        </div>
                        {task.status !== TaskStatus.DONE && (
                            canUpdate ? (
                                <button 
                                    onClick={(e) => {
                                        e.stopPropagation(); // Prevent modal open
                                        onUpdateStatus(task.id, TaskStatus.DONE);
                                    }}
                                    className="text-emerald-600 hover:bg-emerald-50 px-3 py-1 rounded-md font-medium text-xs flex items-center gap-1 transition-colors"
                                >
                                    <CheckCircle2 size={14} /> Hoàn tất
                                </button>
                            ) : (
                                <span className="text-slate-400 text-xs flex items-center gap-1">
                                    <Lock size={12} /> Read only
                                </span>
                            )
                        )}
                    </div>
                </div>
                </div>
            );
            })}
        </div>
      )}

      {/* Task Form Modal (Add/Edit) */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/50 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl animate-fade-in max-h-[90vh] overflow-y-auto">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                 <h3 className="font-bold text-xl text-slate-800">{modalMode === 'add' ? 'Giao việc mới' : 'Chỉnh sửa công việc'}</h3>
                 <button onClick={() => setIsFormOpen(false)}><X size={24} className="text-slate-400" /></button>
             </div>
             <form onSubmit={handleSubmit} className="p-6 space-y-4">
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Tiêu đề công việc</label>
                     <input 
                        type="text" 
                        required
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                        placeholder="VD: Viết báo cáo tháng"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                     />
                 </div>
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Mô tả chi tiết</label>
                     <textarea 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                        placeholder="Mô tả các yêu cầu..."
                        rows={3}
                        value={newTaskDesc}
                        onChange={(e) => setNewTaskDesc(e.target.value)}
                     />
                 </div>
                 
                 {/* Image Upload */}
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">Đính kèm hình ảnh</label>
                     <div className="flex flex-wrap gap-2 mb-2">
                         {newTaskAttachments.map((img, idx) => (
                             <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-slate-200 group">
                                 <img src={img} alt="Preview" className="w-full h-full object-cover" />
                                 <button 
                                    type="button"
                                    onClick={() => removeAttachment(idx)}
                                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-white"
                                 >
                                     <X size={16} />
                                 </button>
                             </div>
                         ))}
                         <button 
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isUploading}
                            className="w-16 h-16 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-slate-400 hover:text-slate-500 transition-colors disabled:opacity-50"
                         >
                             {isUploading ? <div className="w-5 h-5 border-2 border-slate-400 border-t-slate-600 rounded-full animate-spin"></div> : <Plus size={20} />}
                         </button>
                     </div>
                     <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*" 
                        multiple 
                        onChange={handleFileChange}
                     />
                     <p className="text-[10px] text-slate-400 italic">*Ảnh sẽ được tự động nén để tiết kiệm dung lượng.</p>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Người thực hiện</label>
                        <select 
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-white"
                            value={newTaskAssignee}
                            onChange={(e) => setNewTaskAssignee(e.target.value)}
                            disabled={isPersonalView && modalMode === 'add'} // Auto-set if personal
                        >
                            {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                        </select>
                     </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Mức độ ưu tiên</label>
                        <select 
                             className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444] bg-white"
                             value={newTaskPriority}
                             onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
                        >
                            {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                     </div>
                 </div>
                 
                 {/* Tags Input */}
                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Thẻ (Tags) - Nhấn Enter để thêm</label>
                     <div className="flex flex-wrap items-center gap-2 border border-slate-200 rounded-lg p-2 bg-white focus-within:ring-2 focus-within:ring-[#ef4444] focus-within:border-transparent">
                         {newTaskTags.map((tag, idx) => (
                             <span key={idx} className="bg-orange-50 text-orange-700 text-xs px-2 py-1 rounded-full flex items-center gap-1 font-medium">
                                 #{tag}
                                 <button type="button" onClick={() => removeTag(tag)} className="hover:text-orange-900"><X size={12} /></button>
                             </span>
                         ))}
                         <input 
                            type="text" 
                            className="flex-1 outline-none text-sm min-w-[80px]"
                            placeholder={newTaskTags.length === 0 ? "bug, urgent, feature..." : ""}
                            value={tagInput}
                            onChange={(e) => setTagInput(e.target.value)}
                            onKeyDown={handleTagKeyDown}
                         />
                     </div>
                 </div>

                 <div>
                     <label className="block text-sm font-medium text-slate-700 mb-1">Hạn chót</label>
                     <input 
                        type="date"
                        required 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                        value={newTaskDueDate}
                        onChange={(e) => setNewTaskDueDate(e.target.value)}
                     />
                 </div>
                 <div className="pt-4 flex gap-3">
                     <button type="button" onClick={() => setIsFormOpen(false)} className="flex-1 px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 font-medium">Hủy</button>
                     <button type="submit" className="flex-1 px-4 py-2 text-white bg-gradient-to-r from-red-600 to-orange-600 rounded-lg hover:from-red-700 hover:to-orange-700 font-medium shadow-lg shadow-red-500/25">
                         {modalMode === 'add' ? 'Tạo công việc' : 'Cập nhật'}
                     </button>
                 </div>
             </form>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      {currentSelectedTask && (
          <div className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl animate-fade-in h-[85vh] flex flex-col">
                 
                 {/* Header */}
                 <div className="p-6 border-b border-slate-100 flex justify-between items-start">
                     <div>
                         <div className="flex items-center gap-3 mb-2">
                             <span className={`text-xs font-bold px-2 py-0.5 rounded border ${getPriorityColor(currentSelectedTask.priority)}`}>
                                 {currentSelectedTask.priority}
                             </span>
                             <span className="text-xs text-slate-400 font-mono">#{currentSelectedTask.id}</span>
                         </div>
                         <h3 className="text-2xl font-bold text-slate-800">{currentSelectedTask.title}</h3>
                     </div>
                     <button onClick={() => setSelectedTask(null)} className="text-slate-400 hover:text-slate-600 p-1 hover:bg-slate-100 rounded-full transition-colors">
                         <X size={24} />
                     </button>
                 </div>

                 {/* Body */}
                 <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
                     {/* Left: Info */}
                     <div className="w-full md:w-1/2 p-6 overflow-y-auto border-b md:border-b-0 md:border-r border-slate-100">
                         <div className="space-y-6">
                             <div>
                                 <h4 className="text-sm font-bold text-slate-900 mb-2">Mô tả công việc</h4>
                                 <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line bg-slate-50 p-4 rounded-lg border border-slate-100">
                                     {currentSelectedTask.description || 'Không có mô tả.'}
                                 </p>
                             </div>

                             {/* Image Gallery */}
                             {currentSelectedTask.attachments && currentSelectedTask.attachments.length > 0 && (
                                 <div>
                                     <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                                         <ImageIcon size={16} /> Hình ảnh đính kèm
                                     </h4>
                                     <div className="grid grid-cols-2 gap-2">
                                         {currentSelectedTask.attachments.map((img, idx) => (
                                             <img 
                                                key={idx} 
                                                src={img} 
                                                alt={`Attachment ${idx}`} 
                                                className="w-full h-32 object-cover rounded-lg border border-slate-200 cursor-pointer hover:opacity-90 transition-opacity"
                                                onClick={() => window.open(img, '_blank')}
                                             />
                                         ))}
                                     </div>
                                 </div>
                             )}

                             {/* Tag Editing in Detail */}
                             <div>
                                <h4 className="text-sm font-bold text-slate-900 mb-2">Thẻ phân loại</h4>
                                <div className="flex flex-wrap gap-2 items-center">
                                    {(currentSelectedTask.tags || []).map((tag, idx) => (
                                        <span key={idx} className="bg-orange-50 text-orange-700 text-xs px-2.5 py-1 rounded-full font-bold border border-orange-100 flex items-center gap-1 group">
                                            <Tag size={12} className="text-orange-500" /> {tag}
                                            {canUpdateProgress && (
                                                <button onClick={() => handleDetailTagRemove(tag)} className="ml-1 text-orange-400 hover:text-orange-800"><X size={12} /></button>
                                            )}
                                        </span>
                                    ))}
                                    {canUpdateProgress && (
                                        <input 
                                            type="text" 
                                            placeholder="+ Tag"
                                            className="text-xs border border-slate-200 rounded-full px-3 py-1 outline-none focus:border-[#ef4444] w-20 transition-all focus:w-32"
                                            onKeyDown={handleDetailTagAdd}
                                        />
                                    )}
                                </div>
                             </div>

                             <div className="grid grid-cols-2 gap-4">
                                 <div>
                                     <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Người thực hiện</h4>
                                     <div className="flex items-center gap-2">
                                         {employees.find(e => e.id === currentSelectedTask.assigneeId) && (
                                             <>
                                                 <img src={employees.find(e => e.id === currentSelectedTask.assigneeId)?.avatar} className="w-6 h-6 rounded-full" alt="" />
                                                 <span className="text-sm font-medium text-slate-800">{employees.find(e => e.id === currentSelectedTask.assigneeId)?.name}</span>
                                             </>
                                         )}
                                     </div>
                                 </div>
                                 <div>
                                     <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Hạn chót</h4>
                                     <div className="flex items-center gap-2 text-sm text-slate-800">
                                         <Calendar size={16} className="text-slate-400" />
                                         {new Date(currentSelectedTask.dueDate).toLocaleDateString('vi-VN')}
                                     </div>
                                 </div>
                                 <div>
                                     <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Trạng thái</h4>
                                     <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold text-white ${getStatusColor(currentSelectedTask.status)}`}>
                                         {currentSelectedTask.status}
                                     </span>
                                 </div>
                                 <div>
                                     <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Tiến độ</h4>
                                     <span className="text-sm font-bold text-blue-600">{currentSelectedTask.progress}%</span>
                                 </div>
                             </div>

                             {/* Manual Progress Slider */}
                             {canUpdateProgress && (
                                 <div className="mt-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                    <div className="flex justify-between items-center mb-2">
                                        <h4 className="text-sm font-bold text-slate-900">Cập nhật tiến độ</h4>
                                        <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                                            {currentSelectedTask.progress}%
                                        </span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        value={currentSelectedTask.progress}
                                        onChange={(e) => onUpdateProgress(currentSelectedTask.id, parseInt(e.target.value))}
                                        className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#ef4444]"
                                    />
                                    <div className="flex justify-between text-[10px] text-slate-400 mt-1 px-1">
                                        <span>0% (Todo)</span>
                                        <span>50%</span>
                                        <span>100% (Done)</span>
                                    </div>
                                 </div>
                             )}

                             {/* Customer Rating Section */}
                             <div className="mt-8 pt-6 border-t border-slate-100">
                                 <h4 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                                     <Star size={18} className="text-amber-500" /> 
                                     Đánh giá từ Khách hàng
                                 </h4>
                                 
                                 <div className="bg-amber-50/50 p-4 rounded-xl border border-amber-100">
                                     <div className="flex items-center gap-2 mb-3">
                                         {[1, 2, 3, 4, 5].map((star) => (
                                             <button 
                                                key={star}
                                                type="button"
                                                onClick={() => setRatingInput(star)}
                                                className={`transition-all hover:scale-110 ${ratingInput >= star ? 'text-amber-500' : 'text-slate-300'}`}
                                             >
                                                 <Star size={24} fill="currentColor" />
                                             </button>
                                         ))}
                                         <span className="text-sm font-medium text-amber-700 ml-2">
                                             {ratingInput > 0 ? `${ratingInput}/5 sao` : 'Chưa đánh giá'}
                                         </span>
                                     </div>
                                     <textarea 
                                         className="w-full p-3 text-sm border border-amber-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                                         placeholder="Nhập phản hồi của khách hàng..."
                                         rows={3}
                                         value={feedbackInput}
                                         onChange={(e) => setFeedbackInput(e.target.value)}
                                     />
                                     <button 
                                        onClick={submitRating}
                                        className="mt-3 w-full py-2 bg-amber-500 text-white rounded-lg text-sm font-bold hover:bg-amber-600 transition-colors"
                                     >
                                         Lưu đánh giá
                                     </button>
                                 </div>
                             </div>
                         </div>
                     </div>

                     {/* Right: Comments */}
                     <div className="w-full md:w-1/2 flex flex-col bg-slate-50/50">
                         <div className="p-4 border-b border-slate-100 bg-white">
                             <h4 className="font-bold text-slate-800 flex items-center gap-2">
                                 <MessageSquare size={18} /> Thảo luận ({currentSelectedTask.comments?.length || 0})
                             </h4>
                         </div>
                         
                         <div className="flex-1 overflow-y-auto p-4 space-y-4">
                             {currentSelectedTask.comments && currentSelectedTask.comments.length > 0 ? (
                                 currentSelectedTask.comments.map(comment => (
                                     <div key={comment.id} className="flex gap-3">
                                         <img src={comment.avatar} alt="" className="w-8 h-8 rounded-full border border-white shadow-sm" />
                                         <div className="flex-1">
                                             <div className="flex items-center gap-2 mb-1">
                                                 <span className="text-sm font-bold text-slate-700">{comment.authorName}</span>
                                                 <span className="text-xs text-slate-400">{new Date(comment.timestamp).toLocaleString('vi-VN')}</span>
                                             </div>
                                             <div className="bg-white p-3 rounded-tr-xl rounded-br-xl rounded-bl-xl shadow-sm text-sm text-slate-700 border border-slate-100">
                                                 {comment.content}
                                             </div>
                                         </div>
                                     </div>
                                 ))
                             ) : (
                                 <div className="text-center py-10 text-slate-400 text-sm italic">
                                     Chưa có thảo luận nào. Hãy bắt đầu cuộc trò chuyện.
                                 </div>
                             )}
                         </div>

                         <div className="p-4 bg-white border-t border-slate-100">
                             <form onSubmit={submitComment} className="flex items-center gap-2">
                                 <input 
                                     type="text" 
                                     className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#ef4444] transition-all"
                                     placeholder="Viết bình luận..."
                                     value={commentInput}
                                     onChange={(e) => setCommentInput(e.target.value)}
                                 />
                                 <button 
                                     type="submit" 
                                     disabled={!commentInput.trim()}
                                     className="p-2 bg-[#ef4444] text-white rounded-lg hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20 disabled:opacity-50 disabled:shadow-none"
                                 >
                                     <Send size={18} />
                                 </button>
                             </form>
                         </div>
                     </div>
                 </div>
             </div>
          </div>
      )}
    </div>
  );
};

export default TaskBoard;
