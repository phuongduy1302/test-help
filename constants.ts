
import { Employee, Task, TaskStatus, Priority, Role, Customer, Ticket, ChatChannel, TimesheetEntry, LeaveRequest, Project } from './types';

export const MOCK_EMPLOYEES: Employee[] = [
  {
    id: 'admin01',
    username: 'admin',
    password: 'Cag789', // Updated password
    accessRole: Role.ADMIN,
    name: 'Administrator',
    role: 'Giám đốc Điều hành',
    department: 'Ban Giám Đốc',
    avatar: 'https://ui-avatars.com/api/?name=Admin&background=ef4444&color=fff',
    email: 'admin@cagpro.vn',
    phone: '0900000000',
    performanceScore: 100,
    completedTasks: 5,
    kpi: 100,
    isOnline: true,
    messageCount: 150,
    chatViewCount: 320,
    avgResponseTime: 5,
    responseCount: 50
  },
  {
    id: 'os1',
    username: 'os',
    password: '123',
    accessRole: Role.OPERATOR,
    name: 'Lê Thu Thủy',
    role: 'Trưởng nhóm Vận hành',
    department: 'OS Online',
    avatar: 'https://ui-avatars.com/api/?name=Thu+Thuy&background=8b5cf6&color=fff',
    email: 'thuy.le@cagpro.vn',
    phone: '0912345678',
    performanceScore: 92,
    completedTasks: 120,
    kpi: 95,
    messageCount: 89,
    chatViewCount: 210,
    avgResponseTime: 2,
    responseCount: 120
  },
  {
    id: 'dev1',
    username: 'dev',
    password: '123',
    accessRole: Role.DEV,
    name: 'Nguyễn Văn An',
    role: 'Senior Developer',
    department: 'Kỹ thuật',
    avatar: 'https://ui-avatars.com/api/?name=Van+An&background=3b82f6&color=fff',
    email: 'an.nguyen@cagpro.vn',
    phone: '0901234567',
    performanceScore: 88,
    completedTasks: 45,
    kpi: 92,
    messageCount: 30,
    chatViewCount: 150,
    avgResponseTime: 15,
    responseCount: 10
  },
  {
    id: 'sale1',
    username: 'sale',
    password: '123',
    accessRole: Role.SALES,
    name: 'Trần Thị Mai',
    role: 'Sales Executive',
    department: 'Kinh doanh',
    avatar: 'https://ui-avatars.com/api/?name=Tran+Mai&background=f59e0b&color=fff',
    email: 'mai.tran@cagpro.vn',
    phone: '0909876543',
    performanceScore: 95,
    completedTasks: 32,
    kpi: 98,
    messageCount: 240,
    chatViewCount: 500,
    avgResponseTime: 3,
    responseCount: 200
  },
  {
    id: 'support1',
    username: 'support',
    password: '123',
    accessRole: Role.SUPPORT,
    name: 'Phạm Hùng',
    role: 'IT Support',
    department: 'Hỗ trợ kỹ thuật',
    avatar: 'https://ui-avatars.com/api/?name=Pham+Hung&background=10b981&color=fff',
    email: 'hung.pham@cagpro.vn',
    phone: '0933445566',
    performanceScore: 82,
    completedTasks: 28,
    kpi: 90,
    messageCount: 120,
    chatViewCount: 280,
    avgResponseTime: 4,
    responseCount: 80
  },
  {
    id: 'tech1',
    username: 'viet',
    password: '123',
    accessRole: Role.SUPPORT,
    name: 'Nguyễn Việt',
    role: 'Kỹ thuật viên',
    department: 'Thi công',
    avatar: 'https://ui-avatars.com/api/?name=Nguyen+Viet&background=64748b&color=fff',
    email: 'viet.nguyen@cagpro.vn',
    phone: '0977888999',
    performanceScore: 85,
    completedTasks: 50,
    kpi: 88
  },
  {
    id: 'tech2',
    username: 'loc',
    password: '123',
    accessRole: Role.SUPPORT,
    name: 'Trần Lộc',
    role: 'Kỹ thuật viên',
    department: 'Thi công',
    avatar: 'https://ui-avatars.com/api/?name=Tran+Loc&background=64748b&color=fff',
    email: 'loc.tran@cagpro.vn',
    phone: '0966555444',
    performanceScore: 89,
    completedTasks: 60,
    kpi: 92
  }
];

export const MOCK_CUSTOMERS: Customer[] = [
  {
    id: 'cust1',
    name: 'Cyber Gaming Star',
    company: 'Công ty TNHH Star Gaming',
    email: 'contact@stargaming.vn',
    phone: '0988777666',
    status: 'Negotiating',
    assignedTo: 'sale1',
    lastContact: '2023-10-25'
  },
  {
    id: 'cust2',
    name: 'Net Cỏ 24h',
    company: 'Hộ Kinh Doanh Net Cỏ',
    email: 'chuquan@netco.vn',
    phone: '0911222333',
    status: 'Closed',
    assignedTo: 'sale1',
    lastContact: '2023-10-20'
  },
  {
    id: 'cust3',
    name: 'Arena E-Sport Center',
    company: 'Arena Group',
    email: 'manager@arena.vn',
    phone: '0944555666',
    status: 'Lead',
    assignedTo: 'sale1',
    lastContact: '2023-10-26'
  }
];

export const MOCK_TICKETS: Ticket[] = [
  {
    id: 'tk1',
    subject: 'Lỗi không đăng nhập được CSM',
    customerName: 'Cyber Gaming Star',
    description: 'Máy trạm báo lỗi kết nối server khi khởi động.',
    status: 'Open',
    priority: Priority.URGENT,
    createdAt: new Date().toISOString(),
    type: 'Support'
  },
  {
    id: 'tk2',
    subject: 'Cập nhật tính năng nạp tiền Momo',
    customerName: 'Arena E-Sport Center',
    description: 'Khách hàng yêu cầu tích hợp cổng thanh toán mới.',
    status: 'Assigned',
    assignedTo: 'dev1',
    priority: Priority.HIGH,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    type: 'Feature'
  },
  {
    id: 'tk3',
    subject: 'Máy chủ boot chậm',
    customerName: 'Net Cỏ 24h',
    description: 'Thời gian boot > 3 phút.',
    status: 'Resolved',
    assignedTo: 'support1',
    priority: Priority.MEDIUM,
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    type: 'Support'
  }
];

export const MOCK_TASKS: Task[] = [
  {
    id: 'task1',
    title: 'Fix lỗi CSM Boot',
    description: 'Xử lý ticket #TK1 cho Cyber Gaming Star',
    assigneeId: 'support1',
    status: TaskStatus.IN_PROGRESS,
    priority: Priority.URGENT,
    progress: 65,
    dueDate: new Date(Date.now() + 86400000).toISOString(),
    createdAt: new Date().toISOString(),
    relatedTicketId: 'tk1',
    tags: ['bug', 'client-request', 'urgent'],
    comments: [
      {
        id: 'c1',
        authorId: 'admin01',
        authorName: 'Administrator',
        avatar: 'https://ui-avatars.com/api/?name=Admin&background=ef4444&color=fff',
        content: 'Ưu tiên xử lý ca này trước 12h nhé Hùng.',
        timestamp: new Date(Date.now() - 7200000).toISOString()
      },
      {
        id: 'c2',
        authorId: 'support1',
        authorName: 'Phạm Hùng',
        avatar: 'https://ui-avatars.com/api/?name=Pham+Hung&background=10b981&color=fff',
        content: 'Dạ em đang remote Ultraviewer check rồi ạ.',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      }
    ]
  },
  {
    id: 'task2',
    title: 'Dev Module Momo Payment',
    description: 'Phát triển API kết nối ví Momo theo tài liệu version 2.0',
    assigneeId: 'dev1',
    status: TaskStatus.TODO,
    priority: Priority.HIGH,
    progress: 0,
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    createdAt: new Date().toISOString(),
    relatedTicketId: 'tk2',
    tags: ['feature', 'backend', 'payment'],
    comments: []
  },
  {
    id: 'task3',
    title: 'Gọi lại Arena E-Sport',
    description: 'Chốt hợp đồng bảo trì năm 2024',
    assigneeId: 'sale1',
    status: TaskStatus.DONE,
    priority: Priority.HIGH,
    progress: 100,
    dueDate: new Date(Date.now() - 86400000).toISOString(),
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    comments: [],
    rating: 5,
    customerFeedback: 'Nhân viên tư vấn nhiệt tình, chuyên nghiệp.',
    tags: ['sales', 'contract']
  }
];

export const MOCK_CHANNELS: ChatChannel[] = [
  {
    id: 'global',
    name: 'CAG Pro - Thảo luận chung',
    type: 'GLOBAL',
    participants: [], // Everyone
    messages: [
      {
        id: 'msg1',
        senderId: 'admin01',
        senderName: 'Administrator',
        avatar: 'https://ui-avatars.com/api/?name=Admin&background=ef4444&color=fff',
        content: 'Chào mừng mọi người đến với hệ thống quản lý mới!',
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 'msg2',
        senderId: 'sale1',
        senderName: 'Trần Thị Mai',
        avatar: 'https://ui-avatars.com/api/?name=Tran+Mai&background=f59e0b&color=fff',
        content: 'Hệ thống nhìn chuyên nghiệp quá sếp ơi!',
        timestamp: new Date(Date.now() - 86000000).toISOString()
      }
    ],
    unreadCounts: {
        'admin01': 0,
        'sale1': 0
    }
  },
  {
    id: 'chat-tk1',
    name: 'Hỗ trợ: Cyber Gaming Star',
    type: 'TICKET',
    participants: ['support1', 'admin01'],
    relatedTicketId: 'tk1',
    customerId: 'cust1',
    messages: [
      {
        id: 'msg-tk1-1',
        senderId: 'customer',
        senderName: 'Khách hàng (Cyber Star)',
        content: 'Máy trạm số 5 bị lỗi màn hình xanh khi bật CSM.',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'msg-tk1-2',
        senderId: 'support1',
        senderName: 'Phạm Hùng',
        avatar: 'https://ui-avatars.com/api/?name=Pham+Hung&background=10b981&color=fff',
        content: 'Em đã nhận thông tin. Anh cho em xin Ultraviewer máy tính tiền để check log nhé.',
        timestamp: new Date(Date.now() - 3500000).toISOString()
      }
    ],
    unreadCounts: {
        'support1': 0,
        'admin01': 1
    }
  },
  {
    id: 'chat-proj-001',
    name: 'Thảo luận: Cyber Star Q9',
    type: 'PROJECT',
    participants: ['os1', 'tech1', 'tech2', 'support1', 'admin01'],
    projectId: 'proj-001',
    messages: [
        {
            id: 'msg-p1',
            senderId: 'os1',
            senderName: 'Lê Thu Thủy',
            avatar: 'https://ui-avatars.com/api/?name=Thu+Thuy&background=8b5cf6&color=fff',
            content: 'Chào các bạn, dự án này cần đẩy nhanh tiến độ phần đi dây mạng nhé.',
            timestamp: new Date(Date.now() - 100000000).toISOString()
        },
        {
            id: 'msg-p2',
            senderId: 'tech1',
            senderName: 'Nguyễn Việt',
            avatar: 'https://ui-avatars.com/api/?name=Nguyen+Viet&background=64748b&color=fff',
            content: 'Dạ em đang phối hợp với bên điện lực để đi nẹp trước ạ.',
            timestamp: new Date(Date.now() - 90000000).toISOString()
        }
    ],
    unreadCounts: {}
  }
];

export const MOCK_TIMESHEETS: TimesheetEntry[] = [
  {
    id: 'ts1',
    employeeId: 'admin01',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    checkIn: new Date(Date.now() - 86400000 - 32400000).toISOString(), // 8:00 AM yesterday
    checkOut: new Date(Date.now() - 86400000 - 3600000).toISOString(), // 5:00 PM yesterday
    totalHours: 9,
    status: 'Present',
    location: {
        latitude: 10.803,
        longitude: 106.715,
        addressName: 'Văn phòng (Vi Tính An Phát)',
        isOffice: true,
        isLocationWarning: false
    }
  }
];

export const MOCK_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'lr1',
    employeeId: 'admin01',
    type: 'Sick',
    startDate: new Date(Date.now() - 172800000).toISOString(),
    endDate: new Date(Date.now() - 172800000).toISOString(),
    reason: 'Sốt cao, đau họng',
    status: 'Approved',
    signature: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', // Placeholder
    createdAt: new Date(Date.now() - 200000000).toISOString()
  }
];

export const MOCK_PROJECTS: Project[] = [
    {
        id: 'proj-001',
        name: 'Lắp đặt Full Cyber Star Quận 9',
        customerId: 'cust1',
        type: 'Construction',
        status: 'In Progress',
        startDate: new Date(Date.now() - 172800000).toISOString(),
        managerId: 'os1',
        location: 'Q9, TP HCM',
        coordinates: { lat: 10.845, lng: 106.780 }, // Example coordinates in Q9
        items: [
            { id: 'pi-1', name: 'Bảng hiệu', assigneeId: 'tech1', isCompleted: true },
            { id: 'pi-2', name: 'Kéo dây mạng', assigneeId: 'tech2', isCompleted: true },
            { id: 'pi-3', name: 'Bấm đầu mạng', assigneeId: 'tech2', isCompleted: false },
            { id: 'pi-4', name: 'Lắp điện & Bàn', assigneeId: 'tech1', isCompleted: true },
            { id: 'pi-5', name: 'Lắp máy trạm (50 PC)', assigneeId: '', isCompleted: false },
            { id: 'pi-6', name: 'Cấu hình Server Bootrom', assigneeId: 'support1', isCompleted: false },
            { id: 'pi-7', name: 'Lắp ghế', assigneeId: '', isCompleted: false },
            { id: 'pi-8', name: 'Cài đặt phần mềm tính tiền', assigneeId: 'support1', isCompleted: false },
            { id: 'pi-9', name: 'Bàn giao & Nghiệm thu', assigneeId: 'os1', isCompleted: false },
        ]
    }
];
