export const departmentReportData = {
  reportTitle: "Báo cáo công việc Bp Hạ tầng",
  // Dropdown chọn nhân viên (đang hiển thị text placeholder)
  selectedEmployee: null, 
  totalAssignedQuota: 100, // Tổng định mức giao (100%)
  totalActualQuota: 98,    // Tổng định mức thực tế (98%)
  groups: [
    {
      id: "g1",
      groupName: "Chỉ tiêu chuyên môn (75%)",
      totalWeight: 75,
      items: [
        {
          id: "kpi_1",
          kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
          measurementMethod: "Code", // Cột cách đo lường (trống)
          weight: 10,
          targetValue: "100%",
          value: 20,
          unit: "lần",
          progress: 66.67,
          systemValue: 120,
          actualValue: 120,
          completionRate: 90,
          explanation: "Cần rà soát lại quy trình bảo mật"
        },
        {
          id: "kpi_2",
          kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
          measurementMethod: "",
          weight: 55,
          targetValue: "100%",
          value: 20,
          unit: "lần",
          progress: 66.67,
          systemValue: 0,
          actualValue: 0,
          completionRate: 80,
          explanation: "Hệ thống hoạt động ổn định"
        },
        {
          id: "kpi_3",
          kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
          measurementMethod: "",
          weight: 25,
          targetValue: "100%",
          value: 0,
          unit: "người",
          progress: 80,
          systemValue: 0,
          actualValue: 80,
          completionRate: 80,
          explanation: "Chậm tiến độ do chờ phê duyệt"
        },
        {
          id: "kpi_4",
          kpiName: "Tỷ lệ các CRs được hoàn thành đúng tiến độ",
          measurementMethod: "",
          weight: 10,
          targetValue: "100%",
          value: 0,
          unit: "lần",
          progress: 80,
          systemValue: 0,
          actualValue: 80,
          completionRate: 80,
          explanation: "Hoàn thành đúng tiến độ"
        }
      ]
    },
    {
      id: "g2",
      groupName: "Chỉ tiêu Cá nhân (25%)",
      totalWeight: 25,
      items: [
        {
          id: "kpi_5",
          kpiName: "LẬP VÀ PHÊ DUYỆT KẾ HOẠCH CÔNG VIỆC",
          measurementMethod: "",
          weight: 5,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 5,
          completionRate: 5,
          explanation: "Đã hoàn thành đúng thời hạn"
        },
        {
          id: "kpi_6",
          kpiName: "TRIỂN KHAI CÔNG VIỆC",
          measurementMethod: "",
          weight: 6,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 6,
          completionRate: 6,
          explanation: "Triển khai theo đúng kế hoạch"
        },
        {
          id: "kpi_7",
          kpiName: "QUẢN LÝ CÔNG VIỆC",
          measurementMethod: "",
          weight: 7,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 7,
          completionRate: 7,
          explanation: "Quản lý hiệu quả"
        },
        {
          id: "kpi_8",
          kpiName: "ĐÁNH GIÁ THỰC HIỆN CÔNG VIỆC",
          measurementMethod: "",
          weight: 2,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 2,
          completionRate: 2,
          explanation: "Đánh giá chi tiết và chính xác"
        },
        {
          id: "kpi_9",
          kpiName: "BÁO CÁO CÔNG VIỆC",
          measurementMethod: "",
          weight: 5,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 5,
          completionRate: 5,
          explanation: "Báo cáo đầy đủ, kịp thời"
        }
      ]
    }
  ]
};