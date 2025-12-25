
export enum TaskStatus {
  TODO = 'Todo',
  IN_PROGRESS = 'In Progress',
  REVIEW = 'Review',
  DONE = 'Done'
}

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  URGENT = 'Urgent'
}

export enum Role {
  ADMIN = 'Admin',       // Full access
  SALES = 'Sales',       // CRM, Sales Pipeline
  DEV = 'Developer',     // Bugs, Features
  SUPPORT = 'IT Support',// Customer Issues
  OPERATOR = 'OS Online',// Dispatcher, Triage
  MANAGER = 'Manager'    // Team Lead / Manager
}

export interface AttendanceSession {
  checkInTime: Date;
  checkOutTime?: Date;
  durationMinutes?: number;
  location?: {
    latitude: number;
    longitude: number;
    addressName: string; // e.g., "Văn phòng" or "Site A"
    isOffice: boolean;
    distanceFromTarget?: number; // Meters
    isLocationWarning?: boolean; // True if outside allowed radius
  };
}

export interface Employee {
  id: string;
  username: string;
  password?: string;
  accessRole: Role;
  name: string;
  role: string; // Job Title
  department: string;
  avatar: string;
  email: string;
  phone: string;
  performanceScore: number;
  completedTasks: number;
  kpi: number;
  currentAttendance?: AttendanceSession; // Track current session
  isOnline?: boolean;
  isActive?: boolean; // New field: Account status (Active/Inactive)
  customPermissions?: string[]; // Granular permissions
  // KPI Tracking for Chat
  messageCount?: number; // Total messages sent
  chatViewCount?: number; // Frequency of checking chats
  avgResponseTime?: number; // In minutes
  responseCount?: number; // Number of times responded to customer
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  status: 'Lead' | 'Contacted' | 'Negotiating' | 'Closed';
  assignedTo: string; // Employee ID (Sales)
  lastContact: string;
}

export interface Ticket {
  id: string;
  subject: string;
  customerName: string;
  description: string;
  status: 'Open' | 'Assigned' | 'In Progress' | 'Resolved';
  assignedTo?: string; // Employee ID (Dev/Support)
  priority: Priority;
  createdAt: string;
  type: 'Bug' | 'Support' | 'Feature';
}

export interface TaskComment {
  id: string;
  authorId: string;
  authorName: string;
  avatar: string;
  content: string;
  timestamp: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  status: TaskStatus;
  priority: Priority;
  progress: number;
  dueDate: string;
  createdAt: string;
  updatedAt?: string; // Track last update time for Check-out validation
  relatedTicketId?: string; // Link task to a support ticket
  comments?: TaskComment[];
  rating?: number; // 1-5 Stars from Customer
  customerFeedback?: string; // Text feedback from Customer
  tags?: string[]; // Classification tags (e.g., bug, feature)
  attachments?: string[]; // Base64 image strings
}

export interface ChatMessage {
  id: string;
  senderId: string; // Employee ID or 'customer' or 'system'
  senderName: string;
  avatar?: string;
  content: string;
  timestamp: string;
  isSystem?: boolean;
  // Rating Feature
  isRating?: boolean;
  ratingValue?: number; // 1-5
}

export interface ChatChannel {
  id: string;
  name: string;
  type: 'GLOBAL' | 'TICKET' | 'VIP' | 'PROJECT'; // Added PROJECT
  participants: string[]; // List of Employee IDs allowed to see this
  relatedTicketId?: string;
  customerId?: string; // Link to customer if VIP/Ticket
  projectId?: string; // Link to project
  messages: ChatMessage[];
  // Map of EmployeeID -> Number of unread messages
  unreadCounts?: Record<string, number>; 
  // Claim Logic
  isClaimed?: boolean;
  claimedBy?: string; // Employee ID
  claimedAt?: string; // ISO Date
}

export interface NavItem {
  id: string;
  label: string;
  icon: any;
  allowedRoles?: Role[];
}

export interface LocationData {
    latitude: number;
    longitude: number;
    addressName: string;
    isOffice: boolean;
    distanceFromTarget?: number;
    isLocationWarning?: boolean;
}

export interface TimesheetEntry {
  id: string;
  employeeId: string;
  date: string; // YYYY-MM-DD
  checkIn: string; // ISO String
  checkOut?: string; // ISO String
  totalHours?: number;
  regularHours?: number; // 08:00-12:00 & 13:00-17:00
  overtimeHours?: number; // > 17:00
  status: 'Present' | 'Late' | 'Absent';
  location?: LocationData;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: 'Sick' | 'Vacation' | 'Personal' | 'Other';
  startDate: string;
  endDate: string;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  signature: string; // Base64 data URL
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  isRead: boolean;
  linkTo?: string; // e.g., 'tasks', 'chat'
}

export interface Announcement {
  content: string;
  updatedBy: string;
  updatedAt: string;
  isActive: boolean;
}

// --- Project Management Types ---
export type ProjectType = 'Construction' | 'Support' | 'Software';

export interface ProjectItem {
    id: string;
    name: string; // e.g., "Kéo dây mạng", "Lắp Server"
    assigneeId?: string; // Employee ID
    isCompleted: boolean;
    notes?: string;
}

export interface Project {
    id: string;
    name: string; // e.g., "Thi công Cyber Star Q9"
    customerId: string; // Link to Customer
    type: ProjectType;
    status: 'Planning' | 'In Progress' | 'Completed' | 'On Hold';
    items: ProjectItem[]; // Checklist
    location?: string; // Address text
    coordinates?: { lat: number; lng: number }; // GPS for Check-in validation
    startDate: string;
    endDate?: string;
    managerId: string; // Who is in charge
}

export interface ActivityLog {
    id: string;
    action: 'LOGIN' | 'LOGOUT' | 'CREATE_CHAT' | 'CLAIM_CHAT' | 'CHECK_IN' | 'CHECK_OUT';
    description: string;
    employeeId: string;
    employeeName: string;
    timestamp: string;
}
