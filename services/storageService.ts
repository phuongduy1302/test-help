
import { Employee, Task, Customer, Ticket, ChatChannel, TimesheetEntry, LeaveRequest, Project, Announcement, TaskStatus, ActivityLog } from '../types';
import { MOCK_EMPLOYEES, MOCK_TASKS, MOCK_CUSTOMERS, MOCK_TICKETS, MOCK_CHANNELS, MOCK_TIMESHEETS, MOCK_LEAVE_REQUESTS, MOCK_PROJECTS } from '../constants';

const KEYS = {
    EMPLOYEES: 'CAG_PRO_EMPLOYEES',
    TASKS: 'CAG_PRO_TASKS',
    CUSTOMERS: 'CAG_PRO_CUSTOMERS',
    TICKETS: 'CAG_PRO_TICKETS',
    CHANNELS: 'CAG_PRO_CHANNELS',
    TIMESHEETS: 'CAG_PRO_TIMESHEETS',
    LEAVE_REQUESTS: 'CAG_PRO_LEAVE_REQUESTS',
    PROJECTS: 'CAG_PRO_PROJECTS',
    ANNOUNCEMENT: 'CAG_PRO_ANNOUNCEMENT',
    LOGS: 'CAG_PRO_ACTIVITY_LOGS'
};

// Helper to load or seed data
function loadOrSeed<T>(key: string, seedData: T): T {
    const stored = localStorage.getItem(key);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error(`Error parsing ${key}`, e);
            return seedData;
        }
    }
    // Initial Seed
    localStorage.setItem(key, JSON.stringify(seedData));
    return seedData;
}

function save<T>(key: string, data: T) {
    localStorage.setItem(key, JSON.stringify(data));
}

export const storageService = {
    getEmployees: () => {
        const emps = loadOrSeed<Employee[]>(KEYS.EMPLOYEES, MOCK_EMPLOYEES);
        // FORCE UPDATE: Ensure Admin always has the correct password and all users have isActive
        return emps.map(e => {
            if (e.id === 'admin01' && e.username === 'admin') {
                return { ...e, password: 'Cag789', isActive: e.isActive ?? true };
            }
            return { ...e, isActive: e.isActive ?? true };
        });
    },
    saveEmployees: (data: Employee[]) => save(KEYS.EMPLOYEES, data),

    getTasks: () => loadOrSeed<Task[]>(KEYS.TASKS, MOCK_TASKS),
    saveTasks: (data: Task[]) => save(KEYS.TASKS, data),

    getCustomers: () => loadOrSeed<Customer[]>(KEYS.CUSTOMERS, MOCK_CUSTOMERS),
    saveCustomers: (data: Customer[]) => save(KEYS.CUSTOMERS, data),

    getTickets: () => loadOrSeed<Ticket[]>(KEYS.TICKETS, MOCK_TICKETS),
    saveTickets: (data: Ticket[]) => save(KEYS.TICKETS, data),

    getChannels: () => loadOrSeed<ChatChannel[]>(KEYS.CHANNELS, MOCK_CHANNELS),
    saveChannels: (data: ChatChannel[]) => save(KEYS.CHANNELS, data),

    getTimesheets: () => loadOrSeed<TimesheetEntry[]>(KEYS.TIMESHEETS, MOCK_TIMESHEETS),
    saveTimesheets: (data: TimesheetEntry[]) => save(KEYS.TIMESHEETS, data),

    getLeaveRequests: () => loadOrSeed<LeaveRequest[]>(KEYS.LEAVE_REQUESTS, MOCK_LEAVE_REQUESTS),
    saveLeaveRequests: (data: LeaveRequest[]) => save(KEYS.LEAVE_REQUESTS, data),

    getProjects: () => loadOrSeed<Project[]>(KEYS.PROJECTS, MOCK_PROJECTS),
    saveProjects: (data: Project[]) => save(KEYS.PROJECTS, data),

    getAnnouncement: () => loadOrSeed<Announcement>(KEYS.ANNOUNCEMENT, {
        content: "Chào mừng đến với hệ thống CAG Pro. Vui lòng cập nhật tiến độ công việc trước 17:00 hàng ngày.",
        updatedBy: "Admin",
        updatedAt: new Date().toISOString(),
        isActive: true
    }),
    saveAnnouncement: (data: Announcement) => save(KEYS.ANNOUNCEMENT, data),

    getLogs: () => loadOrSeed<ActivityLog[]>(KEYS.LOGS, []),
    saveLogs: (data: ActivityLog[]) => save(KEYS.LOGS, data),
    
    // Clear all data (Factory Reset)
    clearAll: () => {
        localStorage.clear();
        window.location.reload();
    },

    // Data Cleanup / Pruning Feature
    cleanupData: (daysToKeep: number, categories: string[]) => {
        const thresholdDate = new Date();
        thresholdDate.setDate(thresholdDate.getDate() - daysToKeep);
        const thresholdISO = thresholdDate.toISOString();
        let deletedCount = 0;

        // 1. Cleanup Tasks (Only Completed tasks older than threshold)
        if (categories.includes('tasks')) {
            const currentTasks = loadOrSeed<Task[]>(KEYS.TASKS, []);
            const newTasks = currentTasks.filter(t => {
                // Keep if NOT Done OR (Done but newer than threshold)
                const isOld = t.dueDate < thresholdISO || (t.updatedAt && t.updatedAt < thresholdISO);
                if (t.status === TaskStatus.DONE && isOld) {
                    deletedCount++;
                    return false;
                }
                return true;
            });
            save(KEYS.TASKS, newTasks);
        }

        // 2. Cleanup Chat Messages (Keep channels, remove old messages)
        if (categories.includes('chats')) {
            const currentChannels = loadOrSeed<ChatChannel[]>(KEYS.CHANNELS, []);
            const newChannels = currentChannels.map(c => {
                const newMessages = c.messages.filter(m => {
                    if (m.timestamp < thresholdISO) {
                        deletedCount++;
                        return false;
                    }
                    return true;
                });
                return { ...c, messages: newMessages };
            });
            save(KEYS.CHANNELS, newChannels);
        }

        // 3. Cleanup Timesheets
        if (categories.includes('timesheets')) {
            const currentTimesheets = loadOrSeed<TimesheetEntry[]>(KEYS.TIMESHEETS, []);
            const newTimesheets = currentTimesheets.filter(t => {
                // Note: t.date is YYYY-MM-DD
                const entryDate = new Date(t.date).toISOString();
                if (entryDate < thresholdISO) {
                    deletedCount++;
                    return false;
                }
                return true;
            });
            save(KEYS.TIMESHEETS, newTimesheets);
        }

        // 4. Cleanup Leave Requests (Only Approved/Rejected ones)
        if (categories.includes('leaves')) {
            const currentLeaves = loadOrSeed<LeaveRequest[]>(KEYS.LEAVE_REQUESTS, []);
            const newLeaves = currentLeaves.filter(l => {
                if ((l.status === 'Approved' || l.status === 'Rejected') && l.endDate < thresholdISO) {
                    deletedCount++;
                    return false;
                }
                return true;
            });
            save(KEYS.LEAVE_REQUESTS, newLeaves);
        }

        return deletedCount;
    }
};
