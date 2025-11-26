export const evaluationResultData = {
  reportTitle: "Kết quả đánh giá kỳ 1 tháng 9",
  evaluationDate: "29/11/2025",
  evaluationPeriod: "Tuần 1 - tháng 9",
  employeeName: "Hoàng Thị Phương Thuý", // Lấy từ góc phải trên
  totalAssignedQuota: 100, // Tổng định mức giao
  totalActualQuota: 98,    // Tổng định mức thực tế
  groups: [
    {
      id: "g1",
      groupName: "Chỉ tiêu Chuyên môn (80%)",
      totalWeight: 80,
      items: [
        {
          id: "kpi_1",
          kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
          weight: 10,
          targetValue: "90%",
          value: 200,
          unit: "tỷ",
          progress: 100,
          systemValue: 180,
          actualValue: 160,
          completionRate: 90,
          // Các cột đánh giá mới
          evalRound1: 92,
          evalRound2: 92,
          approved: 92,
          hasTooltip: true, // Cờ đánh dấu có tooltip như trong ảnh
          tooltipContent: "Đồng ý với mức chỉ tiêu này",
          explanation: ""
        },
        {
          id: "kpi_2",
          kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
          weight: 20,
          targetValue: "98%",
          value: 3,
          unit: "%",
          progress: 100,
          systemValue: 2,
          actualValue: 2,
          completionRate: 100,
          evalRound1: 100,
          evalRound2: 100,
          approved: 100,
          explanation: ""
        },
        {
          id: "kpi_3",
          kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
          weight: 20,
          targetValue: "98%",
          value: 0,
          unit: "lần",
          progress: 40,
          systemValue: 98,
          actualValue: 0,
          completionRate: 98,
          evalRound1: 95,
          evalRound2: 95,
          approved: 95,
          explanation: ""
        }
      ]
    },
    {
      id: "g2",
      groupName: "Chỉ tiêu cá nhân (20%)",
      totalWeight: 20,
      items: [
        {
          id: "kpi_4",
          kpiName: "Số lần đi muộn về sớm",
          weight: 6,
          targetValue: null, // Trống trên UI
          value: null,       // Trống trên UI
          unit: "lần",
          progress: null,    // Trống trên UI
          systemValue: null, // Trống trên UI
          actualValue: 6,
          completionRate: 6,
          evalRound1: 5,
          evalRound2: 5,
          approved: 5,
          explanation: ""
        },
        {
          id: "kpi_5",
          kpiName: "Ý thức xây dựng",
          weight: 6,
          targetValue: null,
          value: null,
          unit: "lần",
          progress: null,
          systemValue: null,
          actualValue: 6,
          completionRate: 6,
          evalRound1: 5,
          evalRound2: 5,
          approved: 5,
          explanation: ""
        }
      ]
    }
  ]
};