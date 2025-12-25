import { GoogleGenAI } from "@google/genai";
import { Employee, Task, TaskStatus } from "../types";

const apiKey = process.env.API_KEY || '';
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
}

export const generateEmployeeReview = async (
  employee: Employee,
  tasks: Task[]
): Promise<string> => {
  if (!ai) {
    return "Chưa cấu hình API Key. Vui lòng kiểm tra cài đặt.";
  }

  const employeeTasks = tasks.filter(t => t.assigneeId === employee.id);
  const completedCount = employeeTasks.filter(t => t.status === TaskStatus.DONE).length;
  const overdueCount = employeeTasks.filter(t => new Date(t.dueDate) < new Date() && t.status !== TaskStatus.DONE).length;

  const prompt = `
    Bạn là một chuyên gia nhân sự cao cấp tại công ty CAG Pro.
    Hãy viết một đoạn nhận xét ngắn gọn (khoảng 100-150 từ) về nhân viên sau đây để chuẩn bị cho buổi review định kỳ.

    Thông tin nhân viên:
    - Tên: ${employee.name}
    - Vị trí: ${employee.role}
    - Phòng ban: ${employee.department}
    - Điểm hiệu suất hiện tại: ${employee.performanceScore}/100
    - Tỷ lệ hoàn thành KPI: ${employee.kpi}%

    Dữ liệu công việc gần đây:
    - Tổng số task được giao: ${employeeTasks.length}
    - Đã hoàn thành: ${completedCount}
    - Đang trễ hạn: ${overdueCount}

    Yêu cầu:
    - Giọng văn chuyên nghiệp, khích lệ nhưng thẳng thắn.
    - Đưa ra 1 lời khuyên cụ thể để cải thiện.
    - Định dạng kết quả dưới dạng Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Không thể tạo nhận xét lúc này.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Đã xảy ra lỗi khi kết nối với trợ lý AI.";
  }
};
