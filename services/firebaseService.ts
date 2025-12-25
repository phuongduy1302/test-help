
import { initializeApp } from 'firebase/app';
import { 
    getFirestore, 
    collection, 
    doc, 
    setDoc, 
    updateDoc, 
    deleteDoc, 
    onSnapshot, 
    query, 
    getDocs,
    getDoc,
    limit,
    orderBy
} from 'firebase/firestore';

const FIREBASE_CONFIG_KEY = 'CAG_PRO_FIREBASE_CONFIG';

// CẤU HÌNH MỚI NHẤT
const DEFAULT_CONFIG = {
  "apiKey": "AIzaSyC-Qb6eZ5mI5T7GeRjhuTBp1V2OfQ5ynMg",
  "authDomain": "gen-lang-client-0692268962.firebaseapp.com",
  "projectId": "gen-lang-client-0692268962",
  "storageBucket": "gen-lang-client-0692268962.firebasestorage.app",
  "messagingSenderId": "1065728841044",
  "appId": "1:1065728841044:web:6e49844e3ea594a5bde4c1",
  "measurementId": "G-2XH6SNWD1B"
};

let db: any = null;

// Generic helper for Collection Operations
const createCollectionService = (collectionName: string) => ({
    add: async (id: string, data: any) => {
        if (!db) return;
        try {
            await setDoc(doc(db, collectionName, id), data);
            console.log(`✅ Cloud: Saved to ${collectionName}/${id}`);
        } catch (e) {
            console.error(`Error adding to ${collectionName}:`, e);
        }
    },
    update: async (id: string, data: any) => {
        if (!db) return;
        try {
            await updateDoc(doc(db, collectionName, id), data);
            console.log(`✅ Cloud: Updated ${collectionName}/${id}`);
        } catch (e) {
            console.error(`Error updating ${collectionName}:`, e);
        }
    },
    delete: async (id: string) => {
        if (!db) return;
        try {
            await deleteDoc(doc(db, collectionName, id));
            console.log(`✅ Cloud: Deleted ${collectionName}/${id}`);
        } catch (e) {
            console.error(`Error deleting from ${collectionName}:`, e);
        }
    },
    listen: (callback: (data: any[]) => void) => {
        if (!db) return () => {};
        const q = query(collection(db, collectionName));
        return onSnapshot(q, (snapshot) => {
            const items: any[] = [];
            snapshot.forEach((doc) => {
                items.push({ ...doc.data(), id: doc.id });
            });
            callback(items);
        }, (error) => {
            if (error.code !== 'not-found') {
                console.warn(`Listener for ${collectionName} failed:`, error.code);
            }
        });
    }
});

export const firebaseService = {
    saveConfig: (configStr: string) => {
        try {
            const config = JSON.parse(configStr);
            localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
            return { success: true };
        } catch (e) {
            return { success: false, error: 'JSON không hợp lệ' };
        }
    },

    getConfig: () => {
        const stored = localStorage.getItem(FIREBASE_CONFIG_KEY);
        return stored ? JSON.parse(stored) : DEFAULT_CONFIG;
    },

    removeConfig: () => {
        localStorage.removeItem(FIREBASE_CONFIG_KEY);
        db = null;
        window.location.reload();
    },

    initialize: () => {
        if (db) return db;
        const config = firebaseService.getConfig();
        if (!config) return null;
        
        try {
            const app = initializeApp(config);
            db = getFirestore(app);
            console.log("🔥 Firebase Database Initialized with Project ID:", config.projectId);
            return db;
        } catch (error) {
            console.error("Firebase Init Error:", error);
            return null;
        }
    },

    // Kiểm tra kết nối và sự tồn tại của Database
    checkCloudHasData: async () => {
        if (!db) return false;
        try {
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error("TIMEOUT")), 5000)
            );

            // Thử đọc 1 collection bất kỳ để xem DB có tồn tại không
            const q = query(collection(db, 'employees'), limit(1));
            const snapshotPromise = getDocs(q);
            
            const snapshot: any = await Promise.race([snapshotPromise, timeoutPromise]);
            return !snapshot.empty;
        } catch (e: any) {
            // Robust check for various not-found error shapes
            const isNotFound = 
                e.code === 'not-found' || 
                e.message?.includes('not-found') || 
                e.message?.includes('does not exist') ||
                e.toString().includes('not-found');

            if (isNotFound) {
                console.error("CRITICAL: Cloud Database does not exist. Switching to Local Mode.");
                throw new Error("DB_NOT_FOUND"); 
            }
            if (e.message === "TIMEOUT") {
                throw new Error("DB_TIMEOUT");
            }
            return false;
        }
    },

    uploadData: async (allData: any) => {
        if (!db) throw new Error("Firebase not initialized");
        
        console.log("🚀 Starting Cloud Hydration...");
        const promises: Promise<void>[] = [];

        const uploadCollection = (colName: string, items: any[]) => {
            if (!items || items.length === 0) return;
            items.forEach(item => {
                if (item.id) {
                    promises.push(setDoc(doc(db, colName, item.id), item));
                }
            });
        };

        uploadCollection('employees', allData.employees);
        uploadCollection('tasks', allData.tasks);
        uploadCollection('customers', allData.customers);
        uploadCollection('tickets', allData.tickets);
        uploadCollection('channels', allData.channels);
        uploadCollection('timesheets', allData.timesheets);
        uploadCollection('leave_requests', allData.leaveRequests);
        uploadCollection('projects', allData.projects);
        uploadCollection('activity_logs', allData.logs);

        if (allData.announcement) {
            promises.push(setDoc(doc(db, 'settings', 'announcement'), allData.announcement));
        }

        await Promise.all(promises);
        console.log("✅ Cloud Hydration Complete!");
    },

    employees: createCollectionService('employees'),
    tasks: createCollectionService('tasks'),
    customers: createCollectionService('customers'),
    tickets: createCollectionService('tickets'),
    channels: createCollectionService('channels'),
    timesheets: createCollectionService('timesheets'),
    leaveRequests: createCollectionService('leave_requests'),
    projects: createCollectionService('projects'),
    
    activityLogs: {
        add: async (id: string, data: any) => {
            if (!db) return;
            try { await setDoc(doc(db, 'activity_logs', id), data); } catch(e) {}
        },
        listen: (callback: (data: any[]) => void) => {
            if (!db) return () => {};
            const q = query(collection(db, 'activity_logs'), orderBy('timestamp', 'desc'), limit(100));
            return onSnapshot(q, (snapshot) => {
                const items: any[] = [];
                snapshot.forEach((doc) => items.push({ ...doc.data(), id: doc.id }));
                callback(items);
            }, () => {});
        }
    },
    
    announcement: {
        update: async (data: any) => {
            if (!db) return;
            await setDoc(doc(db, 'settings', 'announcement'), data);
        },
        listen: (callback: (data: any) => void) => {
            if (!db) return () => {};
            return onSnapshot(doc(db, 'settings', 'announcement'), (doc) => {
                if (doc.exists()) callback(doc.data());
            }, () => {});
        }
    },

    downloadData: async () => {
        if (!db) throw new Error("Firebase not initialized");
        try {
            const fetchData = async (col: string) => {
                const s = await getDocs(collection(db, col));
                return s.docs.map(d => ({ ...d.data(), id: d.id }));
            };
            
            let announcementData = null;
            try {
                const annDoc = await getDoc(doc(db, 'settings', 'announcement'));
                if (annDoc.exists()) announcementData = annDoc.data();
            } catch(e) {}

            const [emps, tasks, custs, ticks, chans, times, leaves, projs, logs] = await Promise.all([
                fetchData('employees'), 
                fetchData('tasks'), 
                fetchData('customers'),
                fetchData('tickets'), 
                fetchData('channels'), 
                fetchData('timesheets'),
                fetchData('leave_requests'), 
                fetchData('projects'), 
                fetchData('activity_logs')
            ]);

            return {
                employees: emps,
                tasks: tasks,
                customers: custs,
                tickets: ticks,
                channels: chans,
                timesheets: times,
                leaveRequests: leaves,
                projects: projs,
                logs: logs,
                announcement: announcementData
            };
        } catch (e) {
            console.error("Download Error:", e);
            throw e;
        }
    }
};
