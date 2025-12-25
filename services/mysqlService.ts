
// Service này gọi vào API Node.js (server/index.js)
// API Node.js sẽ gọi vào MySQL XAMPP

const MYSQL_CONFIG_KEY = 'CAG_PRO_MYSQL_CONFIG';

export interface AppData {
    employees: any[];
    tasks: any[];
    customers: any[];
    tickets: any[];
    channels: any[];
    timesheets: any[];
    leaveRequests: any[];
    projects: any[];
    announcement: any;
    lastUpdated?: string;
    updatedBy?: string;
}

export const mysqlService = {
    saveConfig: (apiUrl: string) => {
        // apiUrl ví dụ: http://localhost:3001 hoặc http://192.168.1.10:3001
        // Xóa dấu / ở cuối nếu có
        const cleanUrl = apiUrl.replace(/\/$/, "");
        localStorage.setItem(MYSQL_CONFIG_KEY, cleanUrl);
    },

    getConfig: () => {
        return localStorage.getItem(MYSQL_CONFIG_KEY);
    },

    removeConfig: () => {
        localStorage.removeItem(MYSQL_CONFIG_KEY);
    },

    // Upload Data to MySQL Server
    uploadData: async (data: AppData) => {
        const apiUrl = mysqlService.getConfig();
        if (!apiUrl) throw new Error("Chưa cấu hình Server MySQL");

        try {
            const payload = {
                ...data,
                lastUpdated: new Date().toISOString()
            };

            const response = await fetch(`${apiUrl}/api/data`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.statusText}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error("MySQL Upload Error:", error);
            throw error;
        }
    },

    // Download Data from MySQL Server
    downloadData: async (): Promise<AppData | null> => {
        const apiUrl = mysqlService.getConfig();
        if (!apiUrl) return null;

        try {
            // Check health/connection first roughly by fetch
            const response = await fetch(`${apiUrl}/api/data`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json' }
            });

            if (!response.ok) {
                throw new Error("Không thể kết nối đến Server");
            }

            const data = await response.json();
            // Check if object is empty
            if (Object.keys(data).length === 0) return null;
            
            return data as AppData;
        } catch (error) {
            console.error("MySQL Download Error:", error);
            throw error;
        }
    },

    // REAL-TIME SIMULATION (POLLING)
    subscribeToData: (callback: (data: AppData) => void) => {
        const apiUrl = mysqlService.getConfig();
        if (!apiUrl) return () => {};

        let lastKnownTime = 0;

        // Poll every 3 seconds
        const intervalId = setInterval(async () => {
            try {
                const data = await mysqlService.downloadData();
                if (data && data.lastUpdated) {
                    const serverTime = new Date(data.lastUpdated).getTime();
                    // Only update if server data is newer than what we last saw from server
                    // Note: This is a basic check. In a real app, we need more robust diffing.
                    if (serverTime > lastKnownTime) {
                        lastKnownTime = serverTime;
                        console.log("MySQL Polling: New data found");
                        callback(data);
                    }
                }
            } catch (e) {
                // Silent fail on polling errors
            }
        }, 3000);

        // Return cleanup function
        return () => clearInterval(intervalId);
    }
};
