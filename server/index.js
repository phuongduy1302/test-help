
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3001; // Port cho API Backend

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Tăng limit để chứa nhiều dữ liệu

// Kết nối MySQL XAMPP
const db = mysql.createConnection({
    host: 'localhost', // Hoặc IP máy Win 10 nếu chạy từ máy khác
    user: 'root',      // User mặc định XAMPP
    password: '',      // Password mặc định XAMPP thường để trống
    database: 'cag_pro_db'
});

db.connect(err => {
    if (err) {
        console.error('Lỗi kết nối MySQL:', err);
        return;
    }
    console.log('Đã kết nối thành công với MySQL XAMPP');
});

// API: Lấy dữ liệu
app.get('/api/data', (req, res) => {
    const sql = "SELECT data FROM app_store WHERE id = 'main_store'";
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.json({});
        
        try {
            const jsonData = JSON.parse(results[0].data);
            res.json(jsonData);
        } catch (e) {
            res.json({});
        }
    });
});

// API: Lưu dữ liệu
app.post('/api/data', (req, res) => {
    const dataStr = JSON.stringify(req.body);
    const sql = "UPDATE app_store SET data = ? WHERE id = 'main_store'";
    
    db.query(sql, [dataStr], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true, message: "Đã lưu vào MySQL" });
    });
});

app.listen(PORT, () => {
    console.log(`Server API đang chạy tại http://localhost:${PORT}`);
    console.log(`Hãy nhập địa chỉ này vào phần Cài đặt của App React`);
});
