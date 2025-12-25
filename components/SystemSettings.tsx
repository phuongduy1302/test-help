
import React, { useState, useEffect } from 'react';
import { Download, Upload, Trash2, Save, HardDrive, AlertTriangle, CheckCircle2, Eraser, Calendar, FileCheck, MessageSquare, Clock, Cloud, Wifi, WifiOff, RefreshCw, Server, Database, Info, FileText } from 'lucide-react';
import { storageService } from '../services/storageService';
import { firebaseService } from '../services/firebaseService';
import { mysqlService } from '../services/mysqlService';
import ActivityLogViewer from './ActivityLogViewer';
import { ActivityLog, Employee } from '../types';

interface SystemSettingsProps {
    logs?: ActivityLog[];
    employees?: Employee[];
}

const SystemSettings: React.FC<SystemSettingsProps> = ({ logs = [], employees = [] }) => {
    const [activeTab, setActiveTab] = useState<'connection' | 'data' | 'logs'>('connection');
    const [storageUsage, setStorageUsage] = useState(0);
    const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
    
    // Cleanup State
    const [cleanupDays, setCleanupDays] = useState(30);
    const [cleanupTargets, setCleanupTargets] = useState({
        tasks: true,
        chats: true,
        timesheets: false,
        leaves: false
    });
    const [isCleaning, setIsCleaning] = useState(false);

    // Sync Mode
    const [syncMode, setSyncMode] = useState<'firebase' | 'mysql'>('firebase');

    // Cloud (Firebase) State - Pre-filled with User Credentials
    const [firebaseConfig, setFirebaseConfig] = useState(JSON.stringify({
        "apiKey": "AIzaSyC-Qb6eZ5mI5T7GeRjhuTBp1V2OfQ5ynMg",
        "authDomain": "gen-lang-client-0692268962.firebaseapp.com",
        "projectId": "gen-lang-client-0692268962",
        "storageBucket": "gen-lang-client-0692268962.firebasestorage.app",
        "messagingSenderId": "1065728841044",
        "appId": "1:1065728841044:web:6e49844e3ea594a5bde4c1",
        "measurementId": "G-2XH6SNWD1B"
    }, null, 2));
    
    // Server (MySQL) State
    const [mysqlUrl, setMysqlUrl] = useState('');

    const [isConnected, setIsConnected] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncMsg, setSyncMsg] = useState('');

    useEffect(() => {
        calculateStorage();
        
        // Check MySQL Config
        const sqlConfig = mysqlService.getConfig();
        if (sqlConfig) {
            setSyncMode('mysql');
            setMysqlUrl(sqlConfig);
            setIsConnected(true);
        } else {
            // Check Firebase Config
            const fbConfig = firebaseService.getConfig();
            if (fbConfig) {
                setSyncMode('firebase');
                setFirebaseConfig(JSON.stringify(fbConfig, null, 2));
                setIsConnected(true);
            }
        }
    }, []);

    const calculateStorage = () => {
        let _lsTotal = 0, _xLen, _x;
        for (_x in localStorage) {
            if (!localStorage.hasOwnProperty(_x)) {
                continue;
            }
            _xLen = ((localStorage[_x].length + _x.length) * 2);
            _lsTotal += _xLen;
        }
        setStorageUsage((_lsTotal / 1024).toFixed(2) as any);
    };

    const handleSaveConnection = () => {
        if (syncMode === 'firebase') {
            const res = firebaseService.saveConfig(firebaseConfig);
            if (res.success) {
                // Ensure MySQL is cleared to avoid conflict
                mysqlService.removeConfig();
                setIsConnected(true);
                alert("Đã lưu cấu hình Firebase! Vui lòng nhấn 'Đẩy dữ liệu' để kiểm tra kết nối thực tế.");
            } else {
                alert("Lỗi cấu hình: " + res.error);
            }
        } else {
            if (!mysqlUrl) {
                alert("Vui lòng nhập địa chỉ server.");
                return;
            }
            mysqlService.saveConfig(mysqlUrl);
            // Ensure Firebase is cleared
            firebaseService.removeConfig();
            setIsConnected(true);
            alert("Đã lưu cấu hình Server MySQL!");
        }
    };

    const handleDisconnect = () => {
        if(window.confirm("Ngắt kết nối đồng bộ?")) {
            firebaseService.removeConfig();
            mysqlService.removeConfig();
            setIsConnected(false);
            // Reset to default pre-filled key for easy re-connection
            setFirebaseConfig(JSON.stringify({
                "apiKey": "AIzaSyC-Qb6eZ5mI5T7GeRjhuTBp1V2OfQ5ynMg",
                "authDomain": "gen-lang-client-0692268962.firebaseapp.com",
                "projectId": "gen-lang-client-0692268962",
                "storageBucket": "gen-lang-client-0692268962.firebasestorage.app",
                "messagingSenderId": "1065728841044",
                "appId": "1:1065728841044:web:6e49844e3ea594a5bde4c1",
                "measurementId": "G-2XH6SNWD1B"
            }, null, 2));
            setMysqlUrl('');
        }
    };

    const handleSyncNow = async () => {
        setIsSyncing(true);
        setSyncMsg('Đang kết nối và đẩy dữ liệu...');
        try {
            const data = {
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
            };

            if (syncMode === 'firebase') {
                await firebaseService.uploadData(data);
            } else {
                await mysqlService.uploadData(data);
            }
            
            setSyncMsg('Kết nối thành công! Dữ liệu đã được đồng bộ.');
            setTimeout(() => setSyncMsg(''), 3000);
        } catch (e: any) {
            console.error(e);
            setSyncMsg('Lỗi kết nối: ' + (e.message || e));
            alert('Không thể kết nối tới Firebase. Vui lòng kiểm tra lại đường truyền hoặc cấu hình trong Firebase Console (đảm bảo Firestore đã được tạo ở chế độ Test Mode).');
        } finally {
            setIsSyncing(false);
        }
    };

    const handlePullFromCloud = async () => {
        if(!window.confirm("Hành động này sẽ tải dữ liệu từ Server về và GHI ĐÈ lên dữ liệu hiện tại của máy này. Bạn có chắc không?")) return;
        
        setIsSyncing(true);
        setSyncMsg('Đang tải dữ liệu về...');
        try {
            let data = null;
            if (syncMode === 'firebase') {
                data = await firebaseService.downloadData();
            } else {
                data = await mysqlService.downloadData();
            }

            if (data) {
                if(data.employees) storageService.saveEmployees(data.employees);
                if(data.tasks) storageService.saveTasks(data.tasks);
                if(data.customers) storageService.saveCustomers(data.customers);
                if(data.tickets) storageService.saveTickets(data.tickets);
                if(data.channels) storageService.saveChannels(data.channels);
                if(data.timesheets) storageService.saveTimesheets(data.timesheets);
                if(data.leaveRequests) storageService.saveLeaveRequests(data.leaveRequests);
                if(data.projects) storageService.saveProjects(data.projects);
                if(data.announcement) storageService.saveAnnouncement(data.announcement);
                if(data.logs) storageService.saveLogs(data.logs);
                
                alert("Đã đồng bộ dữ liệu về máy thành công! Trang web sẽ tải lại.");
                window.location.reload();
            } else {
                setSyncMsg('Kết nối thành công nhưng chưa có dữ liệu trên Server.');
            }
        } catch (e: any) {
            setSyncMsg('Lỗi tải về: ' + (e.message || e));
        } finally {
            setIsSyncing(false);
        }
    };

    // ... (Existing backup/cleanup handlers remain same) ...
    const handleExport = (autoDownload = false) => {
        const data: Record<string, any> = {};
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith('CAG_PRO_')) {
                try {
                    data[key] = JSON.parse(localStorage.getItem(key) || 'null');
                } catch (e) {
                    data[key] = localStorage.getItem(key);
                }
            }
        }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const prefix = autoDownload ? 'cag-pro-backup-BEFORE-CLEANUP-' : 'cag-pro-backup-';
        a.download = `${prefix}${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target?.result as string);
                if (typeof data !== 'object') throw new Error("Invalid format");
                Object.keys(data).forEach(key => {
                    if (key.startsWith('CAG_PRO_')) {
                        localStorage.setItem(key, JSON.stringify(data[key]));
                    }
                });
                setImportStatus('success');
                setTimeout(() => window.location.reload(), 1500);
            } catch (err) {
                console.error(err);
                setImportStatus('error');
            }
        };
        reader.readAsText(file);
    };

    const handleReset = () => {
        if (window.confirm("CẢNH BÁO: Xóa toàn bộ dữ liệu?")) storageService.clearAll();
    };

    const handleCleanup = () => {
        if (window.confirm(`Dọn dẹp dữ liệu cũ hơn ${cleanupDays} ngày?`)) {
            setIsCleaning(true);
            handleExport(true);
            setTimeout(() => {
                const targets = Object.keys(cleanupTargets).filter(key => cleanupTargets[key as keyof typeof cleanupTargets]);
                const count = storageService.cleanupData(cleanupDays, targets);
                calculateStorage();
                setIsCleaning(false);
                alert(`Đã xóa ${count} mục.`);
                window.location.reload(); 
            }, 1500);
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fade-in pb-20">
            <div className="flex justify-between items-center mb-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Cài đặt hệ thống & Dữ liệu</h2>
                    <p className="text-slate-500">Quản lý kết nối Server, sao lưu và nhật ký hoạt động.</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('connection')}
                    className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${activeTab === 'connection' ? 'border-[#ef4444] text-[#ef4444]' : 'border-transparent text-slate-500'}`}
                >
                    <Cloud size={18} /> Kết nối & Đồng bộ
                </button>
                <button 
                    onClick={() => setActiveTab('data')}
                    className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${activeTab === 'data' ? 'border-[#ef4444] text-[#ef4444]' : 'border-transparent text-slate-500'}`}
                >
                    <Database size={18} /> Sao lưu & Dọn dẹp
                </button>
                <button 
                    onClick={() => setActiveTab('logs')}
                    className={`px-6 py-3 font-medium text-sm flex items-center gap-2 border-b-2 transition-all ${activeTab === 'logs' ? 'border-[#ef4444] text-[#ef4444]' : 'border-transparent text-slate-500'}`}
                >
                    <FileText size={18} /> Nhật ký hoạt động
                </button>
            </div>

            {activeTab === 'logs' ? (
                <ActivityLogViewer logs={logs} employees={employees} />
            ) : activeTab === 'connection' ? (
                /* Connection Section */
                <div className={`p-6 rounded-xl border shadow-sm transition-all ${isConnected ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <div className={`p-3 rounded-lg ${isConnected ? 'bg-indigo-200 text-indigo-700' : 'bg-slate-100 text-slate-500'}`}>
                                {syncMode === 'firebase' ? <Cloud size={24} /> : <Server size={24} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    Kết nối Máy chủ
                                    {isConnected && <span className="text-[10px] bg-green-50 text-white px-2 py-0.5 rounded-full flex items-center gap-1"><Wifi size={10}/> Connected</span>}
                                </h3>
                                <p className="text-xs text-slate-500">Đồng bộ dữ liệu đa nền tảng.</p>
                            </div>
                        </div>
                        {isConnected && (
                            <button onClick={handleDisconnect} className="text-xs text-red-500 hover:underline">Ngắt kết nối</button>
                        )}
                    </div>

                    {!isConnected ? (
                        <div className="space-y-4">
                            <div className="flex gap-4 mb-4">
                                <button 
                                    onClick={() => setSyncMode('firebase')}
                                    className={`flex-1 py-3 px-4 rounded-lg border font-medium flex items-center justify-center gap-2 transition-all ${syncMode === 'firebase' ? 'bg-orange-50 border-orange-200 text-orange-700 ring-2 ring-orange-500/20' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <Cloud size={18} /> Google Firebase
                                </button>
                                <button 
                                    onClick={() => setSyncMode('mysql')}
                                    className={`flex-1 py-3 px-4 rounded-lg border font-medium flex items-center justify-center gap-2 transition-all ${syncMode === 'mysql' ? 'bg-blue-50 border-blue-200 text-blue-700 ring-2 ring-blue-500/20' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <Database size={18} /> XAMPP MySQL
                                </button>
                            </div>

                            {syncMode === 'firebase' ? (
                                <div className="animate-fade-in">
                                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 mb-4">
                                        <div className="flex items-start gap-3">
                                            <Info className="text-blue-600 mt-0.5" size={18} />
                                            <div className="text-sm text-blue-800">
                                                <p className="font-bold mb-1">Cấu hình Firebase:</p>
                                                <p className="mb-1">Thông tin dự án của bạn đã được điền sẵn. Nhấn nút lưu để kết nối.</p>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-sm font-medium text-slate-700 mb-2">Config JSON (Đã điền sẵn):</p>
                                    <textarea 
                                        className="w-full h-48 p-3 text-xs font-mono border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={firebaseConfig}
                                        onChange={e => setFirebaseConfig(e.target.value)}
                                    />
                                </div>
                            ) : (
                                <div className="animate-fade-in">
                                    <p className="text-sm text-slate-600 mb-2">Địa chỉ API Server (Node.js):</p>
                                    <input 
                                        type="text"
                                        className="w-full p-3 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="http://localhost:3001"
                                        value={mysqlUrl}
                                        onChange={e => setMysqlUrl(e.target.value)}
                                    />
                                    <p className="text-xs text-slate-400 mt-2">
                                        * Chạy lệnh <code>node server/index.js</code> trên máy chủ XAMPP trước.
                                    </p>
                                </div>
                            )}

                            <button 
                                onClick={handleSaveConnection}
                                className="w-full bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                            >
                                <Save size={16} /> Lưu cấu hình & Kết nối
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <button 
                                    onClick={handleSyncNow}
                                    disabled={isSyncing}
                                    className="flex-1 bg-indigo-600 text-white px-4 py-3 rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20 disabled:opacity-70"
                                >
                                    {isSyncing ? <RefreshCw className="animate-spin" size={18} /> : <Upload size={18} />}
                                    Đẩy dữ liệu lên Server
                                </button>
                                <button 
                                    onClick={handlePullFromCloud}
                                    disabled={isSyncing}
                                    className="flex-1 bg-white text-indigo-700 border border-indigo-200 px-4 py-3 rounded-lg text-sm font-bold hover:bg-indigo-50 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Download size={18} /> Tải dữ liệu về
                                </button>
                            </div>
                            {syncMsg && (
                                <div className={`text-center text-sm font-medium py-2 rounded animate-fade-in ${syncMsg.includes('Lỗi') ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-800'}`}>
                                    {syncMsg}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            ) : (
                /* Data & Backup Section */
                <div className="space-y-6">
                    {/* Storage Stats */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    <HardDrive className="text-blue-500" size={20} /> Bộ nhớ đệm (Local Cache)
                                </h3>
                                <p className="text-xs text-slate-500 mt-1 max-w-lg">
                                    Dữ liệu được lưu đệm tại máy để tăng tốc độ. 
                                    Hệ thống <strong className="text-emerald-600">tự động đồng bộ</strong> lên Cloud mỗi 5 giây và bắt buộc đồng bộ trước khi đăng xuất để bảo toàn dữ liệu.
                                </p>
                            </div>
                            {isConnected && (
                                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-lg animate-pulse">
                                    <RefreshCw size={12} className="text-emerald-600 animate-spin" />
                                    <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wide">Auto-Sync On</span>
                                </div>
                            )}
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <div className="flex-1 bg-slate-100 h-4 rounded-full overflow-hidden relative">
                                <div 
                                    className={`h-full rounded-full transition-all duration-1000 ${Number(storageUsage) > 90000 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                                    style={{ width: `${Math.min(100, (Number(storageUsage) / 102400) * 100)}%` }} 
                                ></div>
                            </div>
                            <div className="text-sm font-bold text-slate-700 whitespace-nowrap font-mono">
                                {storageUsage} KB / 100 MB (Max)
                            </div>
                        </div>
                    </div>

                    {/* Backup & Restore UI */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-green-100 text-green-600 rounded-lg"><Download size={24} /></div>
                                <div>
                                    <h3 className="font-bold text-slate-800">Sao lưu File (.json)</h3>
                                    <p className="text-xs text-slate-500">Tải dữ liệu về máy tính</p>
                                </div>
                            </div>
                            <button onClick={() => handleExport(false)} className="mt-auto w-full py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2"><Download size={18} /> Tải bản sao lưu</button>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-blue-100 text-blue-600 rounded-lg"><Upload size={24} /></div>
                                <div>
                                    <h3 className="font-bold text-slate-800">Khôi phục File</h3>
                                    <p className="text-xs text-slate-500">Tải lên file backup từ máy</p>
                                </div>
                            </div>
                            <div className="mt-auto relative">
                                <input type="file" accept=".json" onChange={handleImport} className="hidden" id="restore-file" />
                                <label htmlFor="restore-file" className={`w-full py-2 border-2 border-dashed rounded-lg font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${importStatus === 'success' ? 'border-green-500 text-green-600 bg-green-50' : 'border-blue-300 text-blue-600 hover:bg-blue-50'}`}>
                                    {importStatus === 'success' ? <><CheckCircle2 size={18} /> Thành công!</> : <><Upload size={18} /> Chọn file</>}
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Cleanup */}
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg"><Eraser size={24} /></div>
                            <div><h3 className="font-bold text-slate-800">Dọn dẹp rác</h3><p className="text-xs text-slate-500">Xóa dữ liệu cũ</p></div>
                        </div>
                        <div className="flex items-center gap-2 mb-4">
                            <Calendar size={18} className="text-slate-400" />
                            <input type="number" min="7" max="365" value={cleanupDays} onChange={(e) => setCleanupDays(Number(e.target.value))} className="w-20 px-2 py-1 border rounded text-center font-bold" />
                            <span className="text-sm text-slate-500">ngày giữ lại</span>
                        </div>
                        <button onClick={handleCleanup} disabled={isCleaning} className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg font-bold shadow-sm flex items-center gap-2 disabled:opacity-70">{isCleaning ? 'Đang xử lý...' : 'Dọn dẹp ngay'}</button>
                    </div>

                    <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex justify-between items-center">
                        <div className="flex items-center gap-3"><AlertTriangle className="text-red-600" size={24} /><div><h3 className="font-bold text-red-800">Factory Reset</h3><p className="text-xs text-red-600">Xóa toàn bộ dữ liệu máy này.</p></div></div>
                        <button onClick={handleReset} className="px-4 py-2 bg-white border border-red-200 text-red-600 hover:bg-red-600 hover:text-white rounded-lg font-bold transition-colors">Reset</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SystemSettings;
