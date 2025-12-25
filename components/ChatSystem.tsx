import React, { useState, useRef, useEffect } from 'react';
import { Employee, ChatChannel, Role, ChatMessage, Customer, Announcement } from '../types';
import { Send, Hash, Users, Crown, Plus, Search, MessageSquare, Ticket, MoreVertical, X, Clock, Circle, Check, Megaphone, Edit, Hand, UserPlus, ArrowRightLeft, Star } from 'lucide-react';

interface ChatSystemProps {
  currentUser: Employee;
  channels: ChatChannel[];
  employees: Employee[];
  customers: Customer[];
  onSendMessage: (channelId: string, text: string) => void;
  onCreateChannel: (name: string, type: 'VIP', participantIds: string[], customerId?: string) => void;
  announcement: Announcement;
  onUpdateAnnouncement: (content: string) => void;
  onChannelSelect: (channelId: string) => void;
  onClaimChat: (channelId: string, employeeId: string) => void;
  onAddMember: (channelId: string, memberId: string) => void;
  onTransferChat: (channelId: string, newOwnerId: string) => void;
  onCustomerRate: (channelId: string, rating: number, feedback: string) => void;
}

const ChatSystem: React.FC<ChatSystemProps> = ({ 
  currentUser, 
  channels, 
  employees,
  customers,
  onSendMessage,
  onCreateChannel,
  announcement,
  onUpdateAnnouncement,
  onChannelSelect,
  onClaimChat,
  onAddMember,
  onTransferChat,
  onCustomerRate
}) => {
  const [selectedChannelId, setSelectedChannelId] = useState<string>('global');
  const [messageInput, setMessageInput] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false); // For simulation
  const [showMembers, setShowMembers] = useState(false);
  
  // Announcement Edit State
  const [isEditingAnnouncement, setIsEditingAnnouncement] = useState(false);
  const [announcementText, setAnnouncementText] = useState(announcement.content);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const visibleChannels = channels.filter(channel => {
    if (channel.type === 'GLOBAL') return true;
    if (currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER) return true;
    if (!channel.isClaimed) return true;
    return channel.participants.includes(currentUser.id);
  }).sort((a, b) => {
      const timeA = a.messages.length > 0 ? new Date(a.messages[a.messages.length - 1].timestamp).getTime() : 0;
      const timeB = b.messages.length > 0 ? new Date(b.messages[b.messages.length - 1].timestamp).getTime() : 0;
      return timeB - timeA; // Descending
  });

  const activeChannel = channels.find(c => c.id === selectedChannelId) || channels[0];
  const activeParticipants = activeChannel.type === 'GLOBAL' 
    ? employees 
    : employees.filter(e => activeChannel.participants.includes(e.id));

  const canManageChat = currentUser.accessRole === Role.ADMIN || currentUser.accessRole === Role.MANAGER;
  const isOwner = activeChannel.claimedBy === currentUser.id;
  const isUnclaimed = (activeChannel.type === 'VIP' || activeChannel.type === 'TICKET') && !activeChannel.isClaimed;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeChannel?.messages]);

  useEffect(() => {
      onChannelSelect(selectedChannelId);
  }, []);

  const handleChannelClick = (id: string) => {
      setSelectedChannelId(id);
      onChannelSelect(id);
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (messageInput.trim()) {
      onSendMessage(selectedChannelId, messageInput);
      setMessageInput('');
    }
  };

  const saveAnnouncement = () => {
      onUpdateAnnouncement(announcementText);
      setIsEditingAnnouncement(false);
  }

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'GLOBAL': return <Hash size={18} className="text-slate-400" />;
      case 'TICKET': return <Ticket size={18} className="text-blue-500" />;
      case 'VIP': return <Crown size={18} className="text-amber-500" />;
      default: return <MessageSquare size={18} />;
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      
      {/* Pinned Announcement Bar */}
      {announcement.isActive && (
          <div className="bg-amber-50 border-b border-amber-100 p-3 flex items-start md:items-center gap-3 shrink-0 relative group">
              <div className="bg-amber-100 p-1.5 rounded-full text-amber-600 shrink-0">
                  <Megaphone size={16} />
              </div>
              
              {isEditingAnnouncement ? (
                  <div className="flex-1 flex gap-2">
                      <input 
                        type="text" 
                        className="flex-1 px-3 py-1 text-sm border border-amber-200 rounded focus:outline-none focus:ring-1 focus:ring-amber-500"
                        value={announcementText}
                        onChange={(e) => setAnnouncementText(e.target.value)}
                      />
                      <button onClick={saveAnnouncement} className="px-3 py-1 bg-amber-500 text-white text-xs font-bold rounded hover:bg-amber-600">Lưu</button>
                      <button onClick={() => setIsEditingAnnouncement(false)} className="px-3 py-1 bg-white border border-slate-200 text-xs font-bold rounded hover:bg-slate-50">Hủy</button>
                  </div>
              ) : (
                  <div className="flex-1">
                      <p className="text-sm text-slate-800 font-medium">
                          <span className="font-bold text-amber-700 mr-2">THÔNG BÁO CHUNG:</span>
                          {announcement.content}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                          Cập nhật bởi {announcement.updatedBy} • {new Date(announcement.updatedAt).toLocaleDateString('vi-VN')}
                      </p>
                  </div>
              )}

              {canManageChat && !isEditingAnnouncement && (
                  <button 
                    onClick={() => setIsEditingAnnouncement(true)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:text-amber-600"
                    title="Chỉnh sửa thông báo"
                  >
                      <Edit size={14} />
                  </button>
              )}
          </div>
      )}

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar - Channel List */}
        <div className="w-80 bg-slate-50 border-r border-slate-200 flex flex-col shrink-0">
            <div className="p-4 border-b border-slate-200">
            <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-slate-800 text-lg">Trò chuyện</h2>
                {canManageChat && (
                    <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="p-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-600 transition-colors"
                    title="Tạo nhóm VIP / Khách hàng"
                    >
                        <Plus size={18} />
                    </button>
                )}
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                    type="text" 
                    placeholder="Tìm kiếm..." 
                    className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#ef4444]"
                />
            </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {/* Unclaimed Section First */}
                {visibleChannels.some(c => !c.isClaimed && c.type !== 'GLOBAL') && (
                    <>
                        <div className="text-xs font-bold text-red-500 uppercase tracking-wider px-3 mb-2 mt-2 animate-pulse flex items-center gap-1">
                            <Circle size={8} fill="currentColor" /> Yêu cầu mới (Chưa nhận)
                        </div>
                        {visibleChannels.filter(c => !c.isClaimed && c.type !== 'GLOBAL').map(channel => (
                             <ChannelItem 
                                key={channel.id} 
                                channel={channel} 
                                isActive={selectedChannelId === channel.id} 
                                onClick={() => handleChannelClick(channel.id)} 
                                icon={getChannelIcon(channel.type)}
                                unreadCount={channel.unreadCounts?.[currentUser.id] || 0}
                                isUnclaimed={true}
                            />
                        ))}
                        <div className="my-2 border-t border-slate-200 mx-3"></div>
                    </>
                )}

                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 mt-2">Kênh chung (Nội bộ)</div>
                {visibleChannels.filter(c => c.type === 'GLOBAL').map(channel => (
                    <ChannelItem 
                        key={channel.id} 
                        channel={channel} 
                        isActive={selectedChannelId === channel.id} 
                        onClick={() => handleChannelClick(channel.id)} 
                        icon={getChannelIcon(channel.type)}
                        unreadCount={channel.unreadCounts?.[currentUser.id] || 0}
                    />
                ))}

                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 mt-4">Hỗ trợ khách hàng</div>
                {visibleChannels.filter(c => c.type === 'TICKET' && c.isClaimed).map(channel => (
                    <ChannelItem 
                        key={channel.id} 
                        channel={channel} 
                        isActive={selectedChannelId === channel.id} 
                        onClick={() => handleChannelClick(channel.id)} 
                        icon={getChannelIcon(channel.type)}
                        unreadCount={channel.unreadCounts?.[currentUser.id] || 0}
                    />
                ))}

                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider px-3 mb-2 mt-4">Nhóm VIP & Riêng tư</div>
                {visibleChannels.filter(c => c.type === 'VIP' && c.isClaimed).map(channel => (
                    <ChannelItem 
                        key={channel.id} 
                        channel={channel} 
                        isActive={selectedChannelId === channel.id} 
                        onClick={() => handleChannelClick(channel.id)} 
                        icon={getChannelIcon(channel.type)}
                        unreadCount={channel.unreadCounts?.[currentUser.id] || 0}
                    />
                ))}
            </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col bg-slate-100 min-w-0">
            {/* Unclaimed Alert Banner */}
            {isUnclaimed && (
                <div className="bg-red-50 border-b border-red-100 p-3 flex justify-between items-center shrink-0 animate-fade-in">
                    <div className="flex items-center gap-2 text-red-700">
                        <Hand size={18} />
                        <span className="text-sm font-bold">Yêu cầu này chưa có người xử lý!</span>
                    </div>
                    <button 
                        onClick={() => onClaimChat(activeChannel.id, currentUser.id)}
                        className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-sm transition-colors"
                    >
                        Tiếp nhận ngay
                    </button>
                </div>
            )}

            {/* Chat Header */}
            <div className="bg-white p-4 border-b border-slate-200 flex justify-between items-center shrink-0">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                        {getChannelIcon(activeChannel.type)}
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            {activeChannel.name}
                            {activeChannel.type === 'GLOBAL' && <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded">Nội bộ</span>}
                            {activeChannel.isClaimed && activeChannel.claimedBy && (
                                <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-200 flex items-center gap-1">
                                    <Check size={10} />
                                    {employees.find(e => e.id === activeChannel.claimedBy)?.name}
                                </span>
                            )}
                        </h3>
                        <p className="text-xs text-slate-500">
                            {activeParticipants.length > 0 ? `${activeParticipants.length} thành viên` : 'Toàn bộ công ty'}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Transfer Button */}
                    {activeChannel.type !== 'GLOBAL' && (isOwner || canManageChat) && (
                         <button 
                            onClick={() => setIsTransferModalOpen(true)}
                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-600 transition-colors"
                            title="Chuyển khách hàng"
                         >
                             <ArrowRightLeft size={20} />
                         </button>
                    )}
                    
                    {/* Customer Rating Simulator (Admin Only - Debug Tool) */}
                    {canManageChat && activeChannel.type !== 'GLOBAL' && (
                        <button 
                            onClick={() => setIsRateModalOpen(true)}
                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-500 transition-colors"
                            title="[Admin] Giả lập Khách đánh giá"
                        >
                            <Star size={20} />
                        </button>
                    )}

                    <button 
                        onClick={() => setShowMembers(!showMembers)}
                        className={`p-2 rounded-lg hover:bg-slate-100 transition-colors ${showMembers ? 'bg-slate-100 text-blue-600' : 'text-slate-400'}`}
                        title="Danh sách thành viên"
                    >
                        <Users size={20} />
                    </button>
                    <button className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-lg">
                        <MoreVertical size={20} />
                    </button>
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {activeChannel.messages.map((msg, idx) => {
                    const isMe = msg.senderId === currentUser.id;
                    const isCustomer = msg.senderId === 'customer';
                    const isSystem = msg.isSystem;
                    const isRating = msg.isRating;
                    
                    // Find sender info to check status
                    const senderInfo = employees.find(e => e.id === msg.senderId);
                    const isOnline = senderInfo?.isOnline;

                    if (isSystem) {
                        return (
                            <div key={msg.id} className="flex justify-center my-4">
                                <span className="bg-slate-200 text-slate-600 text-xs px-3 py-1 rounded-full border border-slate-300">
                                    {msg.content}
                                </span>
                            </div>
                        );
                    }

                    if (isRating) {
                        return (
                            <div key={msg.id} className="flex justify-center my-4 w-full">
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 shadow-sm max-w-sm text-center">
                                    <div className="flex justify-center gap-1 mb-2 text-amber-500">
                                        {Array.from({length: msg.ratingValue || 5}).map((_, i) => (
                                            <Star key={i} size={20} fill="currentColor" />
                                        ))}
                                    </div>
                                    <p className="font-bold text-amber-800 text-sm mb-1">Khách hàng đã đánh giá</p>
                                    <p className="text-amber-700 text-sm italic">"{msg.content}"</p>
                                    <p className="text-[10px] text-amber-400 mt-2">
                                        {new Date(msg.timestamp).toLocaleString('vi-VN')}
                                    </p>
                                </div>
                            </div>
                        )
                    }

                    return (
                        <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                            {!isMe && (
                                <div className="relative">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden ${isCustomer ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200'}`}>
                                        {msg.avatar ? <img src={msg.avatar} alt="" className="w-full h-full object-cover"/> : msg.senderName.charAt(0)}
                                    </div>
                                    {/* Online indicator on Avatar */}
                                    {isOnline && !isCustomer && (
                                        <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-slate-100 rounded-full"></div>
                                    )}
                                </div>
                            )}
                            <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                                <div className="flex items-baseline gap-2 mb-1">
                                    <span className="text-xs font-bold text-slate-600">{isMe ? 'Bạn' : msg.senderName}</span>
                                    <span className="text-[10px] text-slate-400">{new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                </div>
                                <div className={`px-4 py-2 rounded-2xl text-sm ${
                                    isMe ? 'bg-[#ef4444] text-white rounded-tr-none shadow-md shadow-red-500/20' : 
                                    isCustomer ? 'bg-white border border-indigo-100 text-indigo-900 rounded-tl-none shadow-sm' :
                                    'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                                }`}>
                                    {msg.content}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200 shrink-0">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                    <input 
                        type="text" 
                        className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#ef4444] transition-all"
                        placeholder={isUnclaimed ? "Nhập tin nhắn để tiếp nhận yêu cầu..." : "Nhập tin nhắn..."}
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                    />
                    <button 
                        type="submit" 
                        className="p-3 bg-[#ef4444] text-white rounded-xl hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                        disabled={!messageInput.trim()}
                    >
                        <Send size={20} />
                    </button>
                </form>
            </div>
        </div>

        {/* Members Sidebar (Right) */}
        {showMembers && (
            <div className="w-64 bg-white border-l border-slate-200 flex flex-col animate-fade-in shrink-0">
                <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-800 text-sm">Thành viên ({activeParticipants.length})</h3>
                    <div className="flex items-center gap-1">
                        {canManageChat && activeChannel.type !== 'GLOBAL' && (
                            <button 
                                onClick={() => setIsAddMemberModalOpen(true)} 
                                className="text-blue-600 hover:text-blue-800 p-1 hover:bg-blue-50 rounded"
                                title="Thêm nhân viên vào nhóm"
                            >
                                <UserPlus size={18} />
                            </button>
                        )}
                        <button onClick={() => setShowMembers(false)} className="text-slate-400 hover:text-slate-600 p-1">
                            <X size={18} />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2">
                    {activeParticipants.sort((a,b) => (b.isOnline ? 1 : 0) - (a.isOnline ? 1 : 0)).map(emp => (
                        <div key={emp.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="relative">
                                <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-slate-100" />
                                <div className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${emp.isOnline ? 'bg-green-500' : 'bg-slate-300'}`}></div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center">
                                    <p className="text-sm font-medium text-slate-800 truncate">{emp.name}</p>
                                    {emp.currentAttendance && (
                                        <Clock size={12} className="text-blue-500" title="Đang làm việc" />
                                    )}
                                </div>
                                <p className="text-xs text-slate-500 truncate">{emp.role}</p>
                            </div>
                        </div>
                    ))}
                    
                    {activeChannel.customerId && customers.find(c => c.id === activeChannel.customerId) && (
                        <>
                            <div className="my-2 border-t border-slate-100"></div>
                            <div className="px-2 py-1 text-xs font-bold text-slate-400 uppercase">Khách hàng</div>
                            <div className="flex items-center gap-3 p-2 rounded-lg bg-indigo-50/50">
                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">KH</div>
                                <div>
                                    <p className="text-sm font-medium text-slate-800">
                                        {customers.find(c => c.id === activeChannel.customerId)?.name}
                                    </p>
                                    <p className="text-xs text-slate-500">Khách hàng</p>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        )}

        {/* Create Group Modal */}
        {isCreateModalOpen && (
            <CreateGroupModal 
                onClose={() => setIsCreateModalOpen(false)} 
                customers={customers}
                employees={employees}
                onCreate={onCreateChannel}
                currentUser={currentUser}
                channels={channels}
            />
        )}

        {/* Add Member Modal */}
        {isAddMemberModalOpen && (
            <AddMemberModal 
                onClose={() => setIsAddMemberModalOpen(false)}
                employees={employees}
                channel={activeChannel}
                onAdd={onAddMember}
            />
        )}

        {/* Transfer Chat Modal */}
        {isTransferModalOpen && (
            <TransferModal 
                onClose={() => setIsTransferModalOpen(false)}
                employees={employees}
                channel={activeChannel}
                currentUser={currentUser}
                onTransfer={onTransferChat}
            />
        )}

        {/* Simulate Rating Modal */}
        {isRateModalOpen && (
            <SimulateRatingModal 
                onClose={() => setIsRateModalOpen(false)}
                channel={activeChannel}
                onRate={onCustomerRate}
            />
        )}
      </div>
    </div>
  );
};

const ChannelItem = ({ channel, isActive, onClick, icon, unreadCount, isUnclaimed }: any) => (
    <div 
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors border-l-4 ${
            isActive 
            ? 'bg-white shadow-sm border-l-[#ef4444] border-y border-r border-slate-200' 
            : 'hover:bg-slate-100 border-l-transparent'
        }`}
    >
        <div className={`p-2 rounded-lg relative ${isActive ? 'bg-slate-100' : 'bg-white'}`}>
            {icon}
            {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shadow-sm ring-1 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                </span>
            )}
            {isUnclaimed && (
                <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
            )}
        </div>
        <div className="flex-1 overflow-hidden">
            <div className="flex justify-between items-center">
                <h4 className={`text-sm font-medium truncate ${isActive ? 'text-slate-900' : 'text-slate-600'} ${unreadCount > 0 ? 'font-bold' : ''}`}>
                    {channel.name}
                </h4>
                {channel.messages.length > 0 && (
                    <span className="text-[10px] text-slate-400">
                         {new Date(channel.messages[channel.messages.length - 1].timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                )}
            </div>
            <p className={`text-xs truncate ${unreadCount > 0 ? 'text-slate-800 font-semibold' : 'text-slate-400'}`}>
                {channel.messages[channel.messages.length - 1]?.content || 'Chưa có tin nhắn'}
            </p>
        </div>
    </div>
);

const CreateGroupModal = ({ onClose, customers, employees, onCreate, currentUser, channels }: any) => {
    const [groupName, setGroupName] = useState('');
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [selectedEmployees, setSelectedEmployees] = useState<string[]>([currentUser.id]); // Auto-select creator
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState('');

    const filteredEmployees = employees.filter((emp: Employee) => 
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        emp.role.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Rule: Each customer only has 1 group
        if (selectedCustomer) {
            const existingChannel = channels.find((c: ChatChannel) => c.customerId === selectedCustomer);
            if (existingChannel) {
                setError(`Khách hàng này đã có nhóm chat: "${existingChannel.name}". Mỗi khách hàng chỉ được tạo 1 nhóm.`);
                return;
            }
        }

        // Auto name for customer group if not provided
        let finalName = groupName;
        if (selectedCustomer && !finalName) {
            const cust = customers.find((c: Customer) => c.id === selectedCustomer);
            finalName = `Hỗ trợ: ${cust?.name}`;
        }

        if (!finalName) {
            setError("Vui lòng nhập tên nhóm.");
            return;
        }

        onCreate(finalName, 'VIP', selectedEmployees, selectedCustomer);
        onClose();
    };

    const toggleEmployee = (id: string) => {
        if (selectedEmployees.includes(id)) {
            setSelectedEmployees(prev => prev.filter(e => e !== id));
        } else {
            setSelectedEmployees(prev => [...prev, id]);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-[70] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl animate-fade-in">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-xl text-slate-800">Tạo nhóm Chat / Hỗ trợ</h3>
                    <button onClick={onClose}><X size={24} className="text-slate-400" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Khách hàng (Tùy chọn)</label>
                        <select 
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] bg-white"
                            value={selectedCustomer}
                            onChange={(e) => setSelectedCustomer(e.target.value)}
                        >
                            <option value="">-- Không chọn khách hàng (Nhóm nội bộ VIP) --</option>
                            {customers.map((c: Customer) => (
                                <option key={c.id} value={c.id}>{c.name}</option>
                            ))}
                        </select>
                        <p className="text-xs text-slate-500 mt-1">Mỗi khách hàng chỉ được tạo duy nhất 1 nhóm hỗ trợ.</p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Tên nhóm</label>
                        <input 
                            type="text" 
                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#ef4444] focus:outline-none"
                            placeholder={selectedCustomer ? "Để trống để tự động đặt tên" : "VD: Ban Giám Đốc"}
                            value={groupName}
                            onChange={(e) => setGroupName(e.target.value)}
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Thành viên ({selectedEmployees.length})</label>
                        
                        <div className="relative mb-2">
                             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                             <input 
                                type="text"
                                className="w-full pl-9 pr-3 py-1.5 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-[#ef4444]"
                                placeholder="Tìm nhân viên..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                             />
                        </div>

                        <div className="max-h-48 overflow-y-auto border rounded-lg p-2 space-y-1 bg-slate-50/50">
                            {filteredEmployees.map((emp: Employee) => (
                                <div 
                                    key={emp.id} 
                                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-colors ${selectedEmployees.includes(emp.id) ? 'bg-blue-50 border border-blue-100' : 'hover:bg-slate-100 border border-transparent'}`}
                                    onClick={() => toggleEmployee(emp.id)}
                                >
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedEmployees.includes(emp.id) ? 'bg-blue-500 border-blue-500 text-white' : 'border-slate-300 bg-white'}`}>
                                        {selectedEmployees.includes(emp.id) && <Check size={12} strokeWidth={3} />}
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <span className={`text-sm font-medium ${selectedEmployees.includes(emp.id) ? 'text-blue-700' : 'text-slate-700'}`}>{emp.name}</span>
                                            {emp.id === currentUser.id && <span className="text-[10px] bg-slate-200 px-1 rounded text-slate-600">Bạn</span>}
                                        </div>
                                        <div className="text-xs text-slate-500">{emp.role}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <button 
                        type="submit" 
                        className="w-full py-3 bg-[#ef4444] text-white rounded-xl font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20"
                    >
                        Tạo nhóm chat
                    </button>
                </form>
            </div>
        </div>
    );
};

const AddMemberModal = ({ onClose, employees, channel, onAdd }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    // Filter employees NOT already in the channel
    const availableEmployees = employees.filter((emp: Employee) => 
        !channel.participants.includes(emp.id) &&
        (emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         emp.role.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleAdd = (empId: string) => {
        onAdd(channel.id, empId);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">Thêm thành viên</h3>
                    <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
                </div>
                <div className="p-4">
                    <div className="relative mb-3">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                         <input 
                            type="text"
                            className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-[#ef4444]"
                            placeholder="Tìm nhân viên..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                         />
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-1">
                        {availableEmployees.length === 0 ? (
                            <div className="text-center text-slate-400 text-xs py-4">Không tìm thấy nhân viên phù hợp.</div>
                        ) : (
                            availableEmployees.map((emp: Employee) => (
                                <button 
                                    key={emp.id}
                                    onClick={() => handleAdd(emp.id)}
                                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 text-left transition-colors"
                                >
                                    <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
                                    <div>
                                        <p className="text-sm font-medium text-slate-800">{emp.name}</p>
                                        <p className="text-[10px] text-slate-500">{emp.role}</p>
                                    </div>
                                    <Plus size={16} className="ml-auto text-blue-500" />
                                </button>
                            ))
                        )}
                    </div>
                </div>
             </div>
        </div>
    )
}

const TransferModal = ({ onClose, employees, channel, currentUser, onTransfer }: any) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    // Potential candidates (excluding current user)
    const availableEmployees = employees.filter((emp: Employee) => 
        emp.id !== currentUser.id &&
        (emp.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         emp.role.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const handleTransfer = (empId: string) => {
        onTransfer(channel.id, empId);
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">Chuyển khách hàng</h3>
                    <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
                </div>
                <div className="p-4">
                    <p className="text-sm text-slate-600 mb-3">Chọn nhân viên để bàn giao quyền quản lý chat với khách hàng này.</p>
                    <div className="relative mb-3">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                         <input 
                            type="text"
                            className="w-full pl-9 pr-3 py-2 text-sm border rounded-lg focus:outline-none focus:ring-1 focus:ring-[#ef4444]"
                            placeholder="Tìm nhân viên..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                         />
                    </div>
                    <div className="max-h-60 overflow-y-auto space-y-1">
                        {availableEmployees.map((emp: Employee) => (
                            <button 
                                key={emp.id}
                                onClick={() => handleTransfer(emp.id)}
                                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 text-left transition-colors"
                            >
                                <img src={emp.avatar} alt="" className="w-8 h-8 rounded-full border border-slate-200" />
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{emp.name}</p>
                                    <p className="text-[10px] text-slate-500">{emp.role}</p>
                                </div>
                                <ArrowRightLeft size={16} className="ml-auto text-orange-500" />
                            </button>
                        ))}
                    </div>
                </div>
             </div>
        </div>
    )
}

const SimulateRatingModal = ({ onClose, channel, onRate }: any) => {
    const [rating, setRating] = useState(5);
    const [feedback, setFeedback] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onRate(channel.id, rating, feedback);
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center p-4 backdrop-blur-sm">
             <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-fade-in">
                 <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="font-bold text-lg text-slate-800">Giả lập Đánh giá</h3>
                    <button onClick={onClose}><X size={20} className="text-slate-400" /></button>
                </div>
                <form onSubmit={handleSubmit} className="p-4">
                    <p className="text-sm text-slate-600 mb-4 bg-amber-50 p-2 rounded border border-amber-100">
                        Chức năng dành cho Admin/Debug: Giả lập việc khách hàng gửi đánh giá trong nhóm chat.
                    </p>
                    
                    <div className="flex justify-center gap-2 mb-4">
                        {[1,2,3,4,5].map(r => (
                            <button 
                                key={r} type="button" 
                                onClick={() => setRating(r)}
                                className={`transition-all ${rating >= r ? 'text-amber-500' : 'text-slate-300'}`}
                            >
                                <Star size={32} fill="currentColor" />
                            </button>
                        ))}
                    </div>

                    <div className="mb-4">
                        <label className="block text-sm font-medium text-slate-700 mb-1">Nội dung đánh giá</label>
                        <textarea 
                            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                            rows={3}
                            placeholder="Nhân viên hỗ trợ rất nhiệt tình..."
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="w-full py-2 bg-amber-500 text-white rounded-lg font-bold hover:bg-amber-600">
                        Gửi đánh giá
                    </button>
                </form>
             </div>
        </div>
    )
}

export default ChatSystem;