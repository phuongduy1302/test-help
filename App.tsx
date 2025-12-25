
import React, { useState, useEffect, useRef } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import EmployeeList from './components/EmployeeList';
import TaskBoard from './components/TaskBoard';
import CRM from './components/CRM';
import SupportCenter from './components/SupportCenter';
import Login from './components/Login';
import ChatSystem from './components/ChatSystem';
import Timekeeping from './components/Timekeeping';
import KPIDashboard from './components/KPIDashboard';
import ProjectManagement from './components/ProjectManagement';
import UserProfile from './components/UserProfile';
import SystemSettings from './components/SystemSettings';
import { storageService } from './services/storageService';
import { firebaseService } from './services/firebaseService';
import { Employee, Task, TaskStatus, Customer, Ticket, Role, ChatChannel, ChatMessage, TaskComment, TimesheetEntry, LeaveRequest, Notification, Announcement, Project, ProjectItem, ActivityLog } from './types';
import { Fingerprint, Bell, Check, X, Info, CloudUpload, Zap, Database, Cloud, CloudOff, RefreshCw, ShieldCheck, Wifi } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // State initialization (Lazy load from LocalStorage first for speed)
  const [employees, setEmployees] = useState<Employee[]>(() => storageService.getEmployees());
  const [tasks, setTasks] = useState<Task[]>(() => storageService.getTasks());
  const [customers, setCustomers] = useState<Customer[]>(() => storageService.getCustomers());
  const [tickets, setTickets] = useState<Ticket[]>(() => storageService.getTickets());
  const [chatChannels, setChatChannels] = useState<ChatChannel[]>(() => storageService.getChannels());
  const [timesheets, setTimesheets] = useState<TimesheetEntry[]>(() => storageService.getTimesheets());
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => storageService.getLeaveRequests());
  const [projects, setProjects] = useState<Project[]>(() => storageService.getProjects());
  const [announcement, setAnnouncement] = useState<Announcement>(() => storageService.getAnnouncement());
  const [logs, setLogs] = useState<ActivityLog[]>(() => storageService.getLogs());
  
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showUserProfile, setShowUserProfile] = useState(false);
  
  // System State
  const [isDbConnected, setIsDbConnected] = useState(false);
  const [dbLoading, setDbLoading] = useState(true);
  const [syncState, setSyncState] = useState<'synced' | 'syncing' | 'offline'>('offline');

  // --- Security Helper: Force Admin Password ---
  // Ensures that even if Cloud DB has old password, the app enforces the new one locally
  const enforceAdminSecurity = (emps: Employee[]): Employee[] => {
      return emps.map(e => {
          if (e.id === 'admin01' || e.username === 'admin') {
              return { ...e, password: 'Cag789', isActive: true };
          }
          return e;
      });
  };

  // --- Notification Logic ---
  const addNotification = (title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info', linkTo?: string) => {
      const newNotif: Notification = {
          id: `notif-${Date.now()}`,
          title,
          message,
          type,
          timestamp: new Date().toISOString(),
          isRead: false,
          linkTo
      };
      setNotifications(prev => [newNotif, ...prev]);
  };

  // --- 1. ROBUST INITIALIZATION & SYNC ---
  useEffect(() => {
      let isMounted = true;
      const unsubs: (() => void)[] = [];

      const initSystem = async () => {
          console.log("🔌 Auto-Connecting to Server...");
          setSyncState('syncing');
          let cloudAvailable = true;
          
          try {
              const db = firebaseService.initialize();
              
              if (db) {
                  try {
                      // Attempt to fetch data from cloud. If this fails with "not-found", 
                      // it implies the project exists but DB doesn't.
                      // If it succeeds but empty, it means DB exists but no data.
                      
                      // Step 1: Check connectivity/existence
                      const hasCloudData = await firebaseService.checkCloudHasData();
                      
                      if (hasCloudData) {
                          // Step 2: Download fresh data from Cloud (F5 Persistence Logic)
                          console.log("☁️ Cloud data found. Downloading to sync...");
                          const cloudData = await firebaseService.downloadData();
                          
                          if (cloudData && isMounted) {
                              // CRITICAL: Update State AND LocalStorage immediately
                              // This ensures that what we see is what is on the cloud
                              
                              if(cloudData.employees?.length) { 
                                  const secureEmps = enforceAdminSecurity(cloudData.employees);
                                  setEmployees(secureEmps); 
                                  storageService.saveEmployees(secureEmps); 
                              }
                              if(cloudData.tasks?.length) { setTasks(cloudData.tasks); storageService.saveTasks(cloudData.tasks); }
                              if(cloudData.customers?.length) { setCustomers(cloudData.customers); storageService.saveCustomers(cloudData.customers); }
                              if(cloudData.tickets?.length) { setTickets(cloudData.tickets); storageService.saveTickets(cloudData.tickets); }
                              if(cloudData.channels?.length) { setChatChannels(cloudData.channels); storageService.saveChannels(cloudData.channels); }
                              if(cloudData.timesheets?.length) { setTimesheets(cloudData.timesheets); storageService.saveTimesheets(cloudData.timesheets); }
                              if(cloudData.leaveRequests?.length) { setLeaveRequests(cloudData.leaveRequests); storageService.saveLeaveRequests(cloudData.leaveRequests); }
                              if(cloudData.projects?.length) { setProjects(cloudData.projects); storageService.saveProjects(cloudData.projects); }
                              if(cloudData.announcement) { setAnnouncement(cloudData.announcement); storageService.saveAnnouncement(cloudData.announcement); }
                              if(cloudData.logs?.length) { setLogs(cloudData.logs); storageService.saveLogs(cloudData.logs); }

                              addNotification('Đồng bộ Cloud', 'Đã tải dữ liệu mới nhất từ Server.', 'success');
                          }
                      } else {
                          // Step 3: Cloud is empty (fresh DB), upload local data to init it
                          console.log("⚠️ Cloud empty. Uploading Local Data...");
                          const localData = {
                              employees: storageService.getEmployees(), // storageService already enforces password
                              tasks: storageService.getTasks(),
                              customers: storageService.getCustomers(),
                              tickets: storageService.getTickets(),
                              channels: storageService.getChannels(),
                              timesheets: storageService.getTimesheets(),
                              leaveRequests: storageService.getLeaveRequests(),
                              projects: storageService.getProjects(),
                              announcement: storageService.getAnnouncement(),
                              logs: storageService.getLogs()
                          };
                          
                          // Check if we actually have local data to upload
                          if (Object.values(localData).some(arr => Array.isArray(arr) && arr.length > 0)) {
                              await firebaseService.uploadData(localData);
                              if(isMounted) addNotification('Khởi tạo Cloud', 'Dữ liệu đã được đẩy lên Server lần đầu.', 'success');
                          }
                      }
                      
                      if(isMounted) setIsDbConnected(true);

                  } catch (syncErr: any) {
                      console.error("Sync Failure:", syncErr);
                      if (syncErr.message === "DB_NOT_FOUND" || syncErr.message === "DB_TIMEOUT") {
                          cloudAvailable = false;
                          if(isMounted) {
                              setIsDbConnected(false);
                              setSyncState('offline');
                              if (syncErr.message === "DB_NOT_FOUND") {
                                  addNotification('Chế độ Offline', 'Database chưa được kích hoạt. Ứng dụng sẽ chạy trên dữ liệu máy (Local).', 'warning');
                              } else {
                                  addNotification('Chế độ Offline', 'Kết nối Cloud quá hạn (Timeout).', 'warning');
                              }
                          }
                      } else {
                          if(isMounted) addNotification('Lỗi Đồng bộ', 'Không thể đồng bộ dữ liệu. Đang dùng dữ liệu máy.', 'warning');
                      }
                  }

                  // --- Setup Real-time Listeners (ONLY IF CLOUD IS AVAILABLE) ---
                  if(isMounted && cloudAvailable) {
                      // These listeners ensure that if someone else changes data, we get it instantly
                      unsubs.push(firebaseService.employees.listen((data) => { 
                          if(data.length > 0) {
                              const secureEmps = enforceAdminSecurity(data);
                              setEmployees(secureEmps); 
                          }
                          setSyncState('synced'); 
                      }));
                      unsubs.push(firebaseService.tasks.listen((data) => { if(data.length > 0) setTasks(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.customers.listen((data) => { if(data.length > 0) setCustomers(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.tickets.listen((data) => { if(data.length > 0) setTickets(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.channels.listen((data) => { if(data.length > 0) setChatChannels(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.timesheets.listen((data) => { if(data.length > 0) setTimesheets(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.leaveRequests.listen((data) => { if(data.length > 0) setLeaveRequests(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.projects.listen((data) => { if(data.length > 0) setProjects(data); setSyncState('synced'); }));
                      unsubs.push(firebaseService.announcement.listen((data) => { if(data) setAnnouncement(data as Announcement); setSyncState('synced'); }));
                      unsubs.push(firebaseService.activityLogs.listen((data) => { if(data.length > 0) setLogs(data); setSyncState('synced'); }));
                  }
              } else {
                  console.log("No Cloud DB Configured - Running in Local Mode");
                  if(isMounted) {
                      setSyncState('offline');
                      addNotification('Chế độ Offline', 'Không thể kết nối máy chủ. Dữ liệu sẽ lưu tạm trên máy.', 'warning');
                  }
              }
          } catch (e) {
              console.error("Initialization Error:", e);
              if(isMounted) {
                  setSyncState('offline');
                  addNotification('Lỗi Hệ Thống', 'Đã xảy ra lỗi khi khởi động. Đang chạy chế độ an toàn.', 'error');
              }
          } finally {
              if(isMounted) setDbLoading(false);
          }
      };

      initSystem();

      const timeoutId = setTimeout(() => {
          if (dbLoading) {
              console.warn("Loading timed out. Forcing app start.");
              setDbLoading(false);
              setSyncState('offline');
          }
      }, 7000);

      return () => {
          isMounted = false;
          clearTimeout(timeoutId);
          unsubs.forEach(unsub => unsub());
      }
  }, []);

  // 2. CRITICAL: Auto-Save Changes to LocalStorage (Persistence Layer / Cache)
  // This runs whenever state changes (either from UI interaction or Cloud Listener)
  useEffect(() => { if(employees.length > 0) storageService.saveEmployees(employees); }, [employees]);
  useEffect(() => { if(tasks.length > 0) storageService.saveTasks(tasks); }, [tasks]);
  useEffect(() => { if(customers.length > 0) storageService.saveCustomers(customers); }, [customers]);
  useEffect(() => { if(tickets.length > 0) storageService.saveTickets(tickets); }, [tickets]);
  useEffect(() => { if(chatChannels.length > 0) storageService.saveChannels(chatChannels); }, [chatChannels]);
  useEffect(() => { if(timesheets.length > 0) storageService.saveTimesheets(timesheets); }, [timesheets]);
  useEffect(() => { if(leaveRequests.length > 0) storageService.saveLeaveRequests(leaveRequests); }, [leaveRequests]);
  useEffect(() => { if(projects.length > 0) storageService.saveProjects(projects); }, [projects]);
  useEffect(() => { if(announcement) storageService.saveAnnouncement(announcement); }, [announcement]);
  useEffect(() => { if(logs.length > 0) storageService.saveLogs(logs); }, [logs]);

  // Timer & Check-in State
  const [sessionDuration, setSessionDuration] = useState<string>('00:00:00');
  const [isCheckingIn, setIsCheckingIn] = useState(false); 
  const [selectedLocationId, setSelectedLocationId] = useState<string>('office'); 

  const OFFICE_COORDS = { lat: 10.803015, lng: 106.715321 }; 
  const LOCATION_TOLERANCE_METERS = 300; 

  // --- Helper: Log Activity ---
  const logActivity = (action: ActivityLog['action'], description: string, user?: Employee) => {
      const actor = user || currentUser;
      if (!actor) return;

      const newLog: ActivityLog = {
          id: `log-${Date.now()}`,
          action,
          description,
          employeeId: actor.id,
          employeeName: actor.name,
          timestamp: new Date().toISOString()
      };

      if (isDbConnected) {
          setSyncState('syncing');
          firebaseService.activityLogs.add(newLog.id, newLog);
      }
      else setLogs(prev => [newLog, ...prev]);
  };

  // --- Helper: Cloud Saver Wrapper ---
  // Wraps async DB calls to update UI Sync State
  const saveToCloud = (action: () => Promise<void>) => {
      if (!isDbConnected) return;
      setSyncState('syncing');
      action().then(() => {
          // 'synced' will be set by the listener
      }).catch(err => {
          console.error("Cloud Error", err);
          setSyncState('offline');
          addNotification('Lỗi Lưu Cloud', 'Không thể lưu thay đổi lên server.', 'error');
      });
  }

  // --- Manual Sync Handler ---
  const handleForceSync = async () => {
      if (!isDbConnected) {
          alert("Chưa kết nối đến máy chủ.");
          return;
      }
      setSyncState('syncing');
      addNotification('Đồng bộ thủ công', 'Đang đẩy dữ liệu lên Cloud...', 'info');
      try {
          await firebaseService.uploadData({
              employees: storageService.getEmployees(),
              tasks: storageService.getTasks(),
              customers: storageService.getCustomers(),
              tickets: storageService.getTickets(),
              channels: storageService.getChannels(),
              timesheets: storageService.getTimesheets(),
              leaveRequests: storageService.getLeaveRequests(),
              projects: storageService.getProjects(),
              announcement: storageService.getAnnouncement(),
              logs: storageService.getLogs()
          });
          setSyncState('synced');
          addNotification('Thành công', 'Dữ liệu đã được đồng bộ.', 'success');
      } catch (e) {
          setSyncState('offline');
          addNotification('Thất bại', 'Lỗi đồng bộ dữ liệu.', 'error');
      }
  };

  const markAllRead = () => {
      setNotifications(prev => prev.map(n => ({...n, isRead: true})));
  };

  // --- Attendance Timer ---
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (currentUser && currentUser.currentAttendance) {
      interval = setInterval(() => {
        const start = new Date(currentUser.currentAttendance!.checkInTime);
        const now = new Date();
        const diff = now.getTime() - start.getTime();
        
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        setSessionDuration(
            `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      }, 1000);
    } else {
        setSessionDuration('00:00:00');
    }
    return () => clearInterval(interval);
  }, [currentUser]);

  const getDistanceFromLatLonInM = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      var R = 6371; 
      var dLat = deg2rad(lat2-lat1);  
      var dLon = deg2rad(lon2-lon1); 
      var a = 
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
        Math.sin(dLon/2) * Math.sin(dLon/2)
        ; 
      var c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
      var d = R * c; 
      return d * 1000; 
  }

  const deg2rad = (deg: number) => {
      return deg * (Math.PI/180)
  }

  // --- Event Handlers (CRUD operations direct to DB) ---

  const handleLogin = (user: Employee) => {
    let freshUser = employees.find(e => e.id === user.id);
    
    // Emergency Recovery: If the user passed in via login (Backdoor) doesn't exist in state, inject it.
    if (!freshUser && user.id === 'admin01') {
        console.warn("⚠️ Injecting Emergency Admin into State");
        freshUser = user;
        const newEmployees = [user, ...employees];
        setEmployees(newEmployees);
        storageService.saveEmployees(newEmployees); // Persist immediately
        // Also try to push to cloud if connected
        if(isDbConnected) {
            firebaseService.employees.add(user.id, user);
        }
    }

    if (!freshUser) {
        alert("Dữ liệu người dùng không đồng bộ. Vui lòng thử lại.");
        return;
    }
    
    if (freshUser.isActive === false) {
        alert("Tài khoản của bạn đã bị khóa. Vui lòng liên hệ Admin.");
        return;
    }

    const loggedInUser = { ...freshUser, isOnline: true };
    setCurrentUser(loggedInUser);
    logActivity('LOGIN', `Đã đăng nhập vào hệ thống`, loggedInUser);
    
    if(isDbConnected) firebaseService.employees.update(user.id, { isOnline: true });

    if (user.accessRole === Role.SALES) setActiveTab('crm');
    else if (user.accessRole === Role.SUPPORT || user.accessRole === Role.OPERATOR) setActiveTab('support');
    else setActiveTab('dashboard');
  };

  const handleLogout = async () => {
    if (currentUser && currentUser.currentAttendance) {
        await handleCheckOut(); 
    }
    if (currentUser && isDbConnected) {
        await handleForceSync();
        firebaseService.employees.update(currentUser.id, { isOnline: false });
    }
    
    logActivity('LOGOUT', `Đã đăng xuất`);
    
    setCurrentUser(null);
    setSessionDuration('00:00:00');
  };

  const handleUpdateSelf = (updatedUser: Employee) => {
      setCurrentUser(updatedUser);
      if(isDbConnected) saveToCloud(() => firebaseService.employees.update(updatedUser.id, updatedUser));
      else setEmployees(prev => prev.map(e => e.id === updatedUser.id ? updatedUser : e));
  };

  const handleCheckIn = () => {
      if (!currentUser) return;
      setIsCheckingIn(true);

      let targetCoords = OFFICE_COORDS;
      let locationName = 'Văn phòng (Vi Tính An Phát)';
      let isOffice = true;

      if (selectedLocationId !== 'office') {
          const project = projects.find(p => p.id === selectedLocationId);
          if (project && project.coordinates) {
              targetCoords = project.coordinates;
              locationName = `Dự án: ${project.name}`;
              isOffice = false;
          } else {
              locationName = `Dự án: ${project?.name} (Chưa có tọa độ)`;
              isOffice = false;
          }
      }

      if (!navigator.geolocation) {
          alert('Trình duyệt không hỗ trợ định vị.');
          setIsCheckingIn(false);
          return;
      }

      navigator.geolocation.getCurrentPosition(
          (position) => {
              const { latitude, longitude } = position.coords;
              const distance = getDistanceFromLatLonInM(latitude, longitude, targetCoords.lat, targetCoords.lng);
              const isLocationValid = distance <= LOCATION_TOLERANCE_METERS;
              const isLocationWarning = !isLocationValid && selectedLocationId !== 'office' && !!(projects.find(p => p.id === selectedLocationId)?.coordinates);

              const now = new Date();
              
              const updatedUser = {
                  ...currentUser,
                  currentAttendance: { 
                      checkInTime: now,
                      location: {
                          latitude,
                          longitude,
                          addressName: locationName,
                          isOffice,
                          distanceFromTarget: Math.round(distance),
                          isLocationWarning
                      }
                  }
              };
              
              setCurrentUser(updatedUser);
              if(isDbConnected) saveToCloud(() => firebaseService.employees.update(currentUser.id, updatedUser));
              else setEmployees(prev => prev.map(e => e.id === currentUser.id ? updatedUser : e));

              const isLate = now.getHours() > 8 || (now.getHours() === 8 && now.getMinutes() > 15);

              const newEntry: TimesheetEntry = {
                  id: `ts-${Date.now()}`,
                  employeeId: currentUser.id,
                  date: now.toISOString().split('T')[0],
                  checkIn: now.toISOString(),
                  status: isLate ? 'Late' : 'Present',
                  location: {
                      latitude,
                      longitude,
                      addressName: locationName,
                      isOffice,
                      distanceFromTarget: Math.round(distance),
                      isLocationWarning
                  }
              };
              
              if(isDbConnected) saveToCloud(() => firebaseService.timesheets.add(newEntry.id, newEntry));
              else setTimesheets(prev => [...prev, newEntry]); // Fallback
              
              logActivity('CHECK_IN', `Check-in tại ${locationName} (${isLate ? 'Muộn' : 'Đúng giờ'})`);

              if (isLocationWarning) addNotification('Cảnh báo vị trí!', `Bạn đang cách địa điểm ${locationName} ${Math.round(distance)}m.`, 'warning');
              else addNotification('Chấm công thành công', `Check-in tại: ${locationName}`, 'success');
              
              setIsCheckingIn(false);
          },
          (error) => {
              alert('Không thể lấy vị trí. Vui lòng cho phép truy cập GPS.');
              setIsCheckingIn(false);
          }
      );
  };

  const handleCheckOut = async () => {
      if (!currentUser || !currentUser.currentAttendance) return;
      
      const now = new Date();
      const checkInTime = new Date(currentUser.currentAttendance.checkInTime);

      const diffMs = now.getTime() - checkInTime.getTime();
      const totalHours = diffMs / (1000 * 60 * 60);

      const todayStr = checkInTime.toISOString().split('T')[0];
      const todaySheet = timesheets.find(t => t.employeeId === currentUser.id && t.date === todayStr && !t.checkOut);

      if (todaySheet) {
          const updatedSheet = { 
              ...todaySheet, 
              checkOut: now.toISOString(), 
              totalHours: parseFloat(totalHours.toFixed(2)),
              regularHours: Math.min(8, parseFloat(totalHours.toFixed(2))), // Simple calc
              overtimeHours: Math.max(0, parseFloat(totalHours.toFixed(2)) - 8)
          };
          if(isDbConnected) saveToCloud(() => firebaseService.timesheets.update(todaySheet.id, updatedSheet));
          else setTimesheets(prev => prev.map(t => t.id === todaySheet.id ? updatedSheet : t));
      }

      const updatedUser = { ...currentUser, currentAttendance: undefined };
      setCurrentUser(updatedUser);
      if(isDbConnected) saveToCloud(() => firebaseService.employees.update(currentUser.id, updatedUser));
      else setEmployees(prev => prev.map(e => e.id === currentUser.id ? updatedUser : e));
      
      logActivity('CHECK_OUT', `Check-out. Tổng giờ: ${totalHours.toFixed(2)}h`);

      setSessionDuration('00:00:00');
      addNotification('Check-out thành công', `Kết thúc ca làm việc.`, 'info');
  };

  // --- CRUD Wrappers ---
  const handleAddProject = (newProject: Project) => {
      if(isDbConnected) saveToCloud(() => firebaseService.projects.add(newProject.id, newProject));
      else setProjects(prev => [newProject, ...prev]);
      addNotification('Dự án mới', `Đã tạo dự án: ${newProject.name}`, 'success');
  };

  const handleUpdateProject = (projectId: string, updates: Partial<Project>) => {
      if(isDbConnected) saveToCloud(() => firebaseService.projects.update(projectId, updates));
      else setProjects(prev => prev.map(p => p.id === projectId ? { ...p, ...updates } : p));
  };

  const handleUpdateProjectItem = (projectId: string, itemId: string, updates: Partial<ProjectItem>) => {
      const project = projects.find(p => p.id === projectId);
      if (project) {
          const updatedItems = project.items.map(i => i.id === itemId ? { ...i, ...updates } : i);
          if(isDbConnected) saveToCloud(() => firebaseService.projects.update(projectId, { items: updatedItems }));
          else setProjects(prev => prev.map(p => p.id === projectId ? { ...p, items: updatedItems } : p));
      }
  };

  const handleCreateProjectChat = (projectId: string, project: Project) => {
      const existing = chatChannels.find(c => c.projectId === projectId);
      if (existing) return; 

      const participantIds = new Set<string>();
      if (project.managerId) participantIds.add(project.managerId);
      if (currentUser?.id) participantIds.add(currentUser.id);
      
      const newChannel: ChatChannel = {
          id: `chat-${projectId}`,
          name: `Thảo luận: ${project.name}`,
          type: 'PROJECT',
          participants: Array.from(participantIds),
          projectId: projectId,
          messages: [],
          unreadCounts: {}
      };
      
      if(isDbConnected) saveToCloud(() => firebaseService.channels.add(newChannel.id, newChannel));
      else setChatChannels(prev => [...prev, newChannel]);
      logActivity('CREATE_CHAT', `Tạo nhóm chat dự án: ${project.name}`);
  };

  const handleCreateLeaveRequest = (request: LeaveRequest) => {
      if(isDbConnected) saveToCloud(() => firebaseService.leaveRequests.add(request.id, request));
      else setLeaveRequests(prev => [request, ...prev]);
      addNotification('Đã gửi đơn', 'Đơn xin nghỉ phép của bạn đang chờ duyệt.', 'info');
  };

  const handleAddTask = (newTask: Task) => {
    const taskWithTimestamp = { ...newTask, updatedAt: new Date().toISOString() };
    if(isDbConnected) saveToCloud(() => firebaseService.tasks.add(newTask.id, taskWithTimestamp));
    else setTasks(prev => [taskWithTimestamp, ...prev]);
    addNotification('Đã giao việc', `Công việc "${newTask.title}" đã được tạo.`, 'success', 'tasks');
  };

  const handleAddEmployee = (newEmp: Employee) => {
      const empWithStatus = { ...newEmp, isActive: true };
      if(isDbConnected) saveToCloud(() => firebaseService.employees.add(newEmp.id, empWithStatus));
      else setEmployees(prev => [...prev, empWithStatus]);
  }

  const handleUpdateEmployee = (updatedEmp: Employee) => {
      if(isDbConnected) saveToCloud(() => firebaseService.employees.update(updatedEmp.id, updatedEmp));
      else setEmployees(prev => prev.map(e => e.id === updatedEmp.id ? updatedEmp : e));
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if(task) {
        let progress = task.progress;
        if (status === TaskStatus.DONE) progress = 100;
        else if (status === TaskStatus.TODO) progress = 0;
        else if (status === TaskStatus.IN_PROGRESS && progress === 0) progress = 10;
        
        if(isDbConnected) saveToCloud(() => firebaseService.tasks.update(taskId, { status, progress, updatedAt: new Date().toISOString() }));
        else setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status, progress } : t));
    }
  };

  const handleUpdateTaskProgress = (taskId: string, progress: number) => {
      if(isDbConnected) saveToCloud(() => firebaseService.tasks.update(taskId, { progress, updatedAt: new Date().toISOString() }));
      else setTasks(prev => prev.map(t => t.id === taskId ? { ...t, progress } : t));
  };

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
      if(isDbConnected) saveToCloud(() => firebaseService.tasks.update(taskId, { ...updates, updatedAt: new Date().toISOString() }));
      else setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
      addNotification('Cập nhật', 'Công việc đã được chỉnh sửa.', 'success');
  };

  const handleDeleteTask = (taskId: string) => {
      if(isDbConnected) saveToCloud(() => firebaseService.tasks.delete(taskId));
      else setTasks(prev => prev.filter(t => t.id !== taskId));
      addNotification('Đã xóa', 'Công việc đã được xóa khỏi hệ thống.', 'info');
  };

  const handleTaskComment = (taskId: string, content: string) => {
      if (!currentUser) return;
      const newComment: TaskComment = {
          id: `c-${Date.now()}`,
          authorId: currentUser.id,
          authorName: currentUser.name,
          avatar: currentUser.avatar,
          content: content,
          timestamp: new Date().toISOString()
      };

      const task = tasks.find(t => t.id === taskId);
      if(task) {
          const updatedComments = [...(task.comments || []), newComment];
          if(isDbConnected) saveToCloud(() => firebaseService.tasks.update(taskId, { comments: updatedComments, updatedAt: new Date().toISOString() }));
          else setTasks(prev => prev.map(t => t.id === taskId ? { ...t, comments: updatedComments } : t));
      }
  };

  const handleTaskRating = (taskId: string, rating: number, feedback: string) => {
      if(isDbConnected) saveToCloud(() => firebaseService.tasks.update(taskId, { rating, customerFeedback: feedback, updatedAt: new Date().toISOString() }));
      else setTasks(prev => prev.map(t => t.id === taskId ? { ...t, rating, customerFeedback: feedback } : t));
  };

  const handleUpdateEmployeeScore = (empId: string, newScore: number) => {
      if(isDbConnected) saveToCloud(() => firebaseService.employees.update(empId, { performanceScore: newScore }));
      else setEmployees(prev => prev.map(e => e.id === empId ? { ...e, performanceScore: newScore } : e));
  };

  const handleAssignTicket = (ticketId: string, empId: string) => {
      if(isDbConnected) saveToCloud(() => firebaseService.tickets.update(ticketId, { assignedTo: empId, status: 'Assigned' }));
      else setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, assignedTo: empId, status: 'Assigned' } : t));
      
      const ticket = tickets.find(t => t.id === ticketId);
      if (ticket) {
          addNotification('Phân công Ticket', `Ticket #${ticket.id} đã được giao.`, 'info');
          handleAddTask({
              id: `task-auto-${Date.now()}`,
              title: `Xử lý: ${ticket.subject}`,
              description: `Tự động tạo từ ticket #${ticket.id}`,
              assigneeId: empId,
              status: TaskStatus.TODO,
              priority: ticket.priority,
              progress: 0,
              dueDate: new Date(Date.now() + 86400000).toISOString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              relatedTicketId: ticket.id,
              comments: []
          });
      }
  };

  const claimChatChannel = (channelId: string, employeeId: string) => {
      if(isDbConnected) saveToCloud(() => firebaseService.channels.update(channelId, { isClaimed: true, claimedBy: employeeId, claimedAt: new Date().toISOString() }));
      else setChatChannels(prev => prev.map(c => c.id === channelId ? { ...c, isClaimed: true, claimedBy: employeeId } : c));
      
      const channel = chatChannels.find(c => c.id === channelId);
      logActivity('CLAIM_CHAT', `Tiếp nhận khách hàng từ nhóm: ${channel?.name}`);
  };

  const handleAddMemberToChannel = (channelId: string, memberId: string) => {
      const channel = chatChannels.find(c => c.id === channelId);
      if(channel && !channel.participants.includes(memberId)) {
          const newParticipants = [...channel.participants, memberId];
          if(isDbConnected) saveToCloud(() => firebaseService.channels.update(channelId, { participants: newParticipants }));
          else setChatChannels(prev => prev.map(c => c.id === channelId ? { ...c, participants: newParticipants } : c));
      }
  };

  const handleTransferChat = (channelId: string, newOwnerId: string) => {
      const channel = chatChannels.find(c => c.id === channelId);
      if(channel) {
          const newParticipants = Array.from(new Set([...channel.participants, newOwnerId]));
          if(isDbConnected) saveToCloud(() => firebaseService.channels.update(channelId, { claimedBy: newOwnerId, participants: newParticipants }));
          else setChatChannels(prev => prev.map(c => c.id === channelId ? { ...c, claimedBy: newOwnerId, participants: newParticipants } : c));
          addNotification('Chuyển khách hàng', `Đã chuyển cho nhân viên mới.`, 'info');
      }
  };

  const handleSendMessage = (channelId: string, text: string) => {
      if (!currentUser) return;
      const newMessage: ChatMessage = {
          id: `msg-${Date.now()}`,
          senderId: currentUser.id,
          senderName: currentUser.name,
          avatar: currentUser.avatar,
          content: text,
          timestamp: new Date().toISOString()
      };
      
      const channel = chatChannels.find(c => c.id === channelId);
      if(channel) {
          const newMessages = [...channel.messages, newMessage];
          if(isDbConnected) saveToCloud(() => firebaseService.channels.update(channelId, { messages: newMessages }));
          else setChatChannels(prev => prev.map(c => c.id === channelId ? { ...c, messages: newMessages } : c));
      }
  };

  const handleCustomerRate = (channelId: string, rating: number, feedback: string) => {
      const newMessage: ChatMessage = {
          id: `msg-rate-${Date.now()}`,
          senderId: 'customer',
          senderName: 'Khách hàng',
          content: feedback,
          timestamp: new Date().toISOString(),
          isRating: true,
          ratingValue: rating
      };
      
      const channel = chatChannels.find(c => c.id === channelId);
      if(channel) {
          const newMessages = [...channel.messages, newMessage];
          if(isDbConnected) saveToCloud(() => firebaseService.channels.update(channelId, { messages: newMessages }));
          else setChatChannels(prev => prev.map(c => c.id === channelId ? { ...c, messages: newMessages } : c));
      }
  };

  const handleCreateVipChannel = (name: string, type: 'VIP', participantIds: string[], customerId?: string) => {
      const newChannel: ChatChannel = {
          id: `chat-vip-${Date.now()}`,
          name: name,
          type: type,
          participants: participantIds,
          customerId: customerId,
          messages: [],
          unreadCounts: {},
          isClaimed: false, 
          claimedBy: currentUser?.id,
          claimedAt: new Date().toISOString()
      };
      if(isDbConnected) saveToCloud(() => firebaseService.channels.add(newChannel.id, newChannel));
      else setChatChannels(prev => [...prev, newChannel]);
      addNotification('Nhóm chat mới', `Đã tạo nhóm hỗ trợ: ${name}`, 'success');
      logActivity('CREATE_CHAT', `Tạo nhóm chat VIP: ${name}`);
  };

  const handleUpdateAnnouncement = (content: string) => {
      const newAnn: Announcement = { content, updatedBy: currentUser?.name || 'Admin', updatedAt: new Date().toISOString(), isActive: true };
      if(isDbConnected) saveToCloud(() => firebaseService.announcement.update(newAnn));
      else setAnnouncement(newAnn);
      addNotification('Thông báo chung', 'Nội dung thông báo ghim đã được cập nhật.', 'info');
  };

  // --- Rendering ---

  const renderContent = () => {
    if (!currentUser) return null;

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard employees={employees} tasks={tasks} />;
      case 'employees':
        return (
            <EmployeeList 
                employees={employees} 
                tasks={tasks} 
                leaveRequests={leaveRequests}
                currentUser={currentUser} 
                onUpdateScore={handleUpdateEmployeeScore}
                onAddEmployee={handleAddEmployee}
                onUpdateEmployee={handleUpdateEmployee}
            />
        );
      case 'tasks':
        return (
            <TaskBoard 
                tasks={tasks} 
                employees={employees} 
                currentUser={currentUser} 
                onAddTask={handleAddTask} 
                onUpdateStatus={handleUpdateTaskStatus} 
                onUpdateProgress={handleUpdateTaskProgress}
                onAddComment={handleTaskComment}
                onRateTask={handleTaskRating}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
            />
        );
      case 'my-tasks':
        const myTasks = tasks.filter(t => t.assigneeId === currentUser.id);
        return (
            <div className="h-full flex flex-col">
                <div className="mb-4 p-4 bg-blue-50 border border-blue-100 rounded-lg text-blue-700 text-sm font-medium flex items-center gap-2">
                    <span className="font-bold">Công việc của tôi:</span> Danh sách các công việc bạn được giao hoặc tự tạo.
                </div>
                <TaskBoard 
                    tasks={myTasks} 
                    employees={employees} 
                    currentUser={currentUser} 
                    onAddTask={handleAddTask} 
                    onUpdateStatus={handleUpdateTaskStatus}
                    onUpdateProgress={handleUpdateTaskProgress}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                    onAddComment={handleTaskComment}
                    onRateTask={handleTaskRating}
                    isPersonalView={true}
                />
            </div>
        );
      case 'chat':
          return (
              <ChatSystem 
                currentUser={currentUser}
                channels={chatChannels}
                employees={employees}
                customers={customers}
                onSendMessage={handleSendMessage}
                onCreateChannel={handleCreateVipChannel}
                announcement={announcement}
                onUpdateAnnouncement={handleUpdateAnnouncement}
                onChannelSelect={() => {}}
                onClaimChat={claimChatChannel}
                onAddMember={handleAddMemberToChannel}
                onTransferChat={handleTransferChat}
                onCustomerRate={handleCustomerRate}
              />
          );
      case 'timekeeping':
         return (
             <Timekeeping 
                 currentUser={currentUser}
                 timesheets={timesheets}
                 leaveRequests={leaveRequests}
                 employees={employees}
                 onCreateLeaveRequest={handleCreateLeaveRequest}
             />
         );
      case 'projects':
         return (
             <ProjectManagement 
                 projects={projects}
                 employees={employees}
                 customers={customers}
                 currentUser={currentUser}
                 onAddProject={handleAddProject}
                 onUpdateProject={handleUpdateProject}
                 onUpdateProjectItem={handleUpdateProjectItem}
                 chatChannels={chatChannels}
                 onSendMessage={handleSendMessage}
                 onCreateProjectChat={handleCreateProjectChat}
                 onAddMemberToChat={handleAddMemberToChannel}
             />
         );
      case 'reports':
          return <KPIDashboard employees={employees} tasks={tasks} currentUser={currentUser} />;
      case 'crm':
          return <CRM customers={customers} />;
      case 'support':
          return <SupportCenter tickets={tickets} employees={employees} currentUser={currentUser} onAssignTicket={handleAssignTicket} />;
      case 'settings':
          // Only pass logs if admin
          return <SystemSettings logs={currentUser.accessRole === Role.ADMIN ? logs : []} employees={employees} />;
      default:
        return <Dashboard employees={employees} tasks={tasks} />;
    }
  };

  if (!currentUser) {
      return (
        <>
            {dbLoading ? (
                <div className="h-screen w-full flex items-center justify-center bg-slate-50">
                    <div className="flex flex-col items-center">
                        <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-slate-500 font-medium">Đang kết nối Server & Đồng bộ...</p>
                        <p className="text-xs text-slate-400 mt-2">Hệ thống sẽ tự động chuyển sang Offline nếu kết nối thất bại.</p>
                        
                        {/* Manual Override Button */}
                        <button 
                            onClick={() => { setDbLoading(false); setSyncState('offline'); }}
                            className="mt-6 text-sm text-blue-500 hover:underline"
                        >
                            Bỏ qua và dùng Offline
                        </button>
                    </div>
                </div>
            ) : (
                <Login onLogin={handleLogin} employees={employees} />
            )}
        </>
      );
  }

  return (
    <div className="flex bg-slate-50 min-h-screen font-sans text-slate-900">
      <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          userRole={currentUser.accessRole} 
          onLogout={handleLogout}
          onOpenProfile={() => setShowUserProfile(true)}
      />
      
      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
                {/* Enhanced Cloud Sync Indicator */}
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg shadow-sm border text-xs font-medium transition-all ${
                    syncState === 'synced' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' :
                    syncState === 'syncing' ? 'bg-blue-50 border-blue-100 text-blue-700' :
                    'bg-slate-100 border-slate-200 text-slate-500'
                }`}>
                    {syncState === 'synced' && <Cloud size={14} />}
                    {syncState === 'syncing' && <RefreshCw size={14} className="animate-spin" />}
                    {syncState === 'offline' && <CloudOff size={14} />}
                    
                    <span className="font-bold">
                        {syncState === 'synced' ? 'Cloud Synced' : 
                         syncState === 'syncing' ? 'Đang đồng bộ...' : 'Local Mode'}
                    </span>
                </div>
                {/* Manual Sync Button */}
                <button 
                    onClick={handleForceSync}
                    className="p-1.5 hover:bg-slate-200 rounded-full text-slate-500 transition-colors"
                    title="Đồng bộ thủ công"
                >
                    <RefreshCw size={14} />
                </button>
                {/* Safety Badge */}
                <div className="hidden md:flex items-center gap-1 text-[10px] bg-green-50 text-green-700 px-2 py-1 rounded border border-green-200" title="Dữ liệu được bảo vệ an toàn">
                    <ShieldCheck size={12} /> Protected
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                {currentUser.currentAttendance ? (
                    <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
                        <div className="flex flex-col items-end">
                            <span className="text-xs text-slate-500 font-medium">Phiên làm việc</span>
                            <span className="text-sm font-bold text-slate-800 font-mono">{sessionDuration}</span>
                        </div>
                        <button 
                            onClick={handleCheckOut}
                            className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors"
                        >
                            Check-out
                        </button>
                    </div>
                ) : (
                    <div className="flex items-center gap-2">
                        <select 
                            className="text-sm border border-slate-200 rounded-lg px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-blue-500 max-w-[200px]"
                            value={selectedLocationId}
                            onChange={(e) => setSelectedLocationId(e.target.value)}
                        >
                            <option value="office">🏢 Văn phòng</option>
                            {projects.filter(p => p.status === 'In Progress').map(p => (
                                <option key={p.id} value={p.id}>🏗️ {p.name}</option>
                            ))}
                        </select>
                        <button 
                            onClick={handleCheckIn}
                            disabled={isCheckingIn}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-lg shadow-emerald-500/20 transition-colors flex items-center gap-2"
                        >
                            <Fingerprint size={16} />
                            {isCheckingIn ? 'Checking...' : 'Check-in'}
                        </button>
                    </div>
                )}

                <div className="relative">
                    <button 
                        onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                        className="p-2 bg-white rounded-full hover:bg-slate-50 text-slate-500 hover:text-slate-700 relative transition-colors"
                    >
                        <Bell size={20} />
                        {notifications.some(n => !n.isRead) && (
                            <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                        )}
                    </button>

                    {showNotifDropdown && (
                        <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-xl border border-slate-100 z-50 animate-fade-in origin-top-right overflow-hidden">
                            <div className="p-3 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                                <h4 className="text-sm font-bold text-slate-700">Thông báo</h4>
                                <button onClick={markAllRead} className="text-xs text-blue-600 hover:underline">Đã đọc tất cả</button>
                            </div>
                            <div className="max-h-80 overflow-y-auto">
                                {notifications.length === 0 ? (
                                    <div className="p-8 text-center text-slate-400 text-xs">Không có thông báo mới</div>
                                ) : (
                                    notifications.map(notif => (
                                        <div key={notif.id} className={`p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors ${!notif.isRead ? 'bg-blue-50/30' : ''}`}>
                                            <div className="flex gap-3">
                                                <div className={`mt-1 p-1.5 rounded-full h-fit ${
                                                    notif.type === 'success' ? 'bg-green-100 text-green-600' :
                                                    notif.type === 'warning' ? 'bg-amber-100 text-amber-600' :
                                                    notif.type === 'error' ? 'bg-red-100 text-red-600' :
                                                    'bg-blue-100 text-blue-600'
                                                }`}>
                                                    {notif.type === 'success' ? <Check size={12} /> :
                                                     notif.type === 'warning' ? <Info size={12} /> :
                                                     notif.type === 'error' ? <X size={12} /> :
                                                     <Bell size={12} />}
                                                </div>
                                                <div className="flex-1">
                                                    <p className="text-sm font-bold text-slate-800 mb-0.5">{notif.title}</p>
                                                    <p className="text-xs text-slate-500 mb-1">{notif.message}</p>
                                                    <span className="text-[10px] text-slate-400">{new Date(notif.timestamp).toLocaleTimeString()}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                <div 
                    className="flex items-center gap-3 cursor-pointer hover:bg-white p-1.5 pr-3 rounded-full transition-colors border border-transparent hover:border-slate-100"
                    onClick={() => setShowUserProfile(true)}
                >
                    <img src={currentUser.avatar} alt={currentUser.name} className="w-9 h-9 rounded-full object-cover border border-slate-200" />
                    <div className="text-left hidden md:block">
                        <p className="text-sm font-bold text-slate-800 leading-tight">{currentUser.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium">{currentUser.role}</p>
                    </div>
                </div>
            </div>
        </header>

        {renderContent()}
      </main>

      {showUserProfile && (
          <UserProfile 
            user={currentUser} 
            onSave={handleUpdateSelf} 
            onClose={() => setShowUserProfile(false)} 
          />
      )}
    </div>
  );
};

export default App;
