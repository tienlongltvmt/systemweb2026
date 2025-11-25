// mockKpiData.js

export const kpiReportData = {
  employeeName: "Nguyễn Thị Dịu 1220",
  reportTitle: "Báo cáo công việc cá nhân",
  totalAssignedQuota: 100,
  totalActualQuota: 109,
  groups: [
    {
      id: "g1",
      groupName: "Chỉ tiêu chuyên môn (80%)",
      totalWeight: 80,
      items: [
        {
          id: "kpi_1",
          kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
          weight: 10,
          targetValue: "90%",
          value: 3,
          unit: "lần",
          progress: 66.67,
          systemValue: 120,
          actualValue: 120,
          completionRate: 90,
          explanation: ""
        },
        {
          id: "kpi_2",
          kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
          weight: 55,
          targetValue: "95%",
          value: 3,
          unit: "%",
          progress: 66.67,
          systemValue: 0,
          actualValue: 0,
          completionRate: 80,
          explanation: ""
        },
        {
          id: "kpi_3",
          kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
          weight: 25,
          targetValue: "98%",
          value: 0,
          unit: "%",
          progress: 80,
          systemValue: 0,
          actualValue: 80,
          completionRate: 80,
          explanation: ""
        },
        {
          id: "kpi_4",
          kpiName: "Tỷ lệ các CRs được hoàn thành đúng tiến độ",
          weight: 10,
          targetValue: "100%",
          value: 0,
          unit: "%",
          progress: 80,
          systemValue: 0,
          actualValue: 80,
          completionRate: 80,
          explanation: ""
        }
      ]
    },
    {
      id: "g2",
      groupName: "Chỉ tiêu Cá nhân (10%)",
      totalWeight: 10,
      items: [
        {
          id: "kpi_5",
          kpiName: "Thời hạn nộp báo cáo muộn",
          weight: 1,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 6,
          completionRate: 6,
          explanation: ""
        },
        {
          id: "kpi_6",
          kpiName: "Thời hạn nộp báo cáo muộn",
          weight: 2,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 7,
          completionRate: 7,
          explanation: ""
        },
        {
          id: "kpi_7",
          kpiName: "Ý thức hợp tác và phối hợp với các phòng ban/ đồng nghiệp,...",
          weight: 2,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 2,
          completionRate: 2,
          explanation: ""
        },
        {
          id: "kpi_8",
          kpiName: "Thời gian làm việc",
          weight: 5,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 5,
          completionRate: 5,
          explanation: ""
        }
      ]
    },
    {
      id: "g3",
      groupName: "Chỉ tiêu Quản lý (10%)",
      totalWeight: 10,
      items: [
        {
          id: "kpi_9",
          kpiName: "LẬP VÀ PHÊ DUYỆT KẾ HOẠCH CÔNG VIỆC",
          weight: 1,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 5,
          completionRate: 5,
          explanation: ""
        },
        {
          id: "kpi_10",
          kpiName: "TRIỂN KHAI CÔNG VIỆC",
          weight: 1,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 6,
          completionRate: 6,
          explanation: ""
        },
        {
          id: "kpi_11",
          kpiName: "QUẢN LÝ CÔNG VIỆC",
          weight: 2,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 7,
          completionRate: 7,
          explanation: ""
        },
        {
          id: "kpi_12",
          kpiName: "ĐÁNH GIÁ THỰC HIỆN CÔNG VIỆC",
          weight: 1,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 2,
          completionRate: 2,
          explanation: ""
        },
        {
          id: "kpi_13",
          kpiName: "BÁO CÁO CÔNG VIỆC",
          weight: 5,
          targetValue: null,
          value: null,
          unit: null,
          progress: null,
          systemValue: null,
          actualValue: 5,
          completionRate: 5,
          explanation: ""
        }
      ]
    }
  ]
};