// Danh sách đơn vị cho dropdown tìm kiếm
export const departmentOptions = [
  { value: 1, label: 'Bộ phận Hạ tầng CNTT' },
  { value: 2, label: 'Bộ phận Phát triển ứng dụng' },
  { value: 3, label: 'Bộ phận Vận hành' },
  { value: 4, label: 'Bộ phận An ninh mạng' },
  { value: 5, label: 'Bộ phận Dữ liệu & Phân tích' },
  { value: 6, label: 'Bộ phận DevOps' },
  { value: 7, label: 'Bộ phận QA/QC' },
];

// Danh sách cá nhân cho dropdown tìm kiếm
export const personalOptions = [
  { value: 1, label: 'Nguyễn Văn A' },
  { value: 2, label: 'Trần Thị B' },
  { value: 3, label: 'Lê Văn C' },
  { value: 4, label: 'Phạm Thị D' },
  { value: 5, label: 'Hoàng Văn E' },
  { value: 6, label: 'Trần Thị Tú Lan' },
  { value: 7, label: 'Nguyễn Thị Phương' },
  { value: 8, label: 'Phương Anh' },
];

export const divisionEvaluationData = {
  reportTitle: "Đánh giá chỉ tiêu khối Công nghệ",
  evaluationInfo: {
    period: "Tháng 9",
    phase: "Đánh giá lần 1",
    currentEvaluationRound: 3, // MỚI: Cập nhật lên vòng 3
    totalAssignedQuota: "100%",
    totalActualQuota: "98%"
  },
  
  // Mảng chứa các đơn vị cấp cao nhất (Bộ phận)
  departments: [
    {
      id: "dept_infra",
      name: "Bộ phận Hạ tầng CNTT",
      type: "department",
      
      // 1. KPI trực tiếp của bộ phận
      directItems: [
        {
          id: "dept_kpi_1",
          kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
          weight: 10,
          targetValue: "0 lần",
          value: 2,
          unit: "lần",
          progress: 100,
          systemValue: 2,
          actualValue: 2,
          completionRate: 0,
          phase1Score: 92, 
          phase2Score: 95, // MỚI: Dữ liệu ĐG Lần 2
          evaluatedValue: 2,
          evaluatedNote: "Cần rà soát lại quy trình firewall"
        },
        {
          id: "dept_kpi_2",
          kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
          weight: 20,
          targetValue: "< 0.5%",
          value: 3,
          unit: "%",
          progress: 100,
          systemValue: 0.2,
          actualValue: 0.2,
          completionRate: 100,
          phase1Score: 100, 
          phase2Score: 100, // MỚI: Dữ liệu ĐG Lần 2
          evaluatedValue: 0.2,
          evaluatedNote: "Hệ thống ổn định"
        },
        {
          id: "dept_kpi_3",
          kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
          weight: 20,
          targetValue: "100%",
          value: 100,
          unit: "%",
          progress: 100,
          systemValue: 98,
          actualValue: 98,
          completionRate: 98,
          phase1Score: 88, 
          phase2Score: 90, // MỚI: Dữ liệu ĐG Lần 2
          evaluatedValue: 98,
          evaluatedNote: "Chậm 1 module do chờ phía đối tác"
        }
      ],

      // 2. Danh sách nhân viên thuộc bộ phận
      members: [
        {
          id: "emp_1",
          name: "Trần Thị Tú Lan",
          type: "employee",
          totalAssignedQuota: 100,
          totalActualQuota: 96,
          hasReportLink: true,
          
          groups: [
            {
              id: "g_emp1_1",
              groupName: "Chỉ tiêu Chuyên môn (80%)",
              items: [
                {
                  id: "emp1_kpi_1",
                  kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
                  weight: 10,
                  targetValue: "0 lần",
                  value: 0,
                  unit: "lần",
                  progress: 100,
                  systemValue: 0,
                  actualValue: 0,
                  completionRate: 100,
                  phase1Score: 88, 
                  phase2Score: 90, // MỚI
                  evaluatedValue: 0,
                  evaluatedNote: "Đảm bảo tốt"
                },
                {
                  id: "emp1_kpi_2",
                  kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
                  weight: 55,
                  targetValue: "< 1%",
                  value: 0.5,
                  unit: "%",
                  progress: 100,
                  systemValue: 0.5,
                  actualValue: 0.5,
                  completionRate: 100,
                  phase1Score: 88, 
                  phase2Score: 92, // MỚI
                  evaluatedValue: 0.5,
                  evaluatedNote: ""
                },
                {
                  id: "emp1_kpi_3",
                  kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
                  weight: 25,
                  targetValue: "100%",
                  value: 100,
                  unit: "%",
                  progress: 90,
                  systemValue: 90,
                  actualValue: 90,
                  completionRate: 90,
                  phase1Score: 88, 
                  phase2Score: 85, // MỚI
                  evaluatedValue: 90,
                  evaluatedNote: "Cần đẩy nhanh tiến độ hơn"
                },
                {
                  id: "emp1_kpi_4",
                  kpiName: "Tỷ lệ các CRs được hoàn thành đúng tiến độ",
                  weight: 10,
                  targetValue: "100%",
                  value: 100,
                  unit: "%",
                  progress: 100,
                  systemValue: 100,
                  actualValue: 100,
                  completionRate: 100,
                  phase1Score: 88, 
                  phase2Score: 95, // MỚI
                  evaluatedValue: 100,
                  evaluatedNote: "Xuất sắc"
                }
              ]
            },
            {
              id: "g_emp1_2",
              groupName: "Chỉ tiêu Cá nhân (20%)",
              items: [
                {
                  id: "emp1_kpi_5",
                  kpiName: "Thời hạn nộp báo cáo muộn",
                  weight: 6,
                  targetValue: "0 lần",
                  value: 0,
                  unit: "lần",
                  progress: 100,
                  systemValue: 0,
                  actualValue: 0,
                  completionRate: 100,
                  phase1Score: 5, 
                  phase2Score: 6, // MỚI
                  evaluatedValue: 0,
                  evaluatedNote: "Nộp đúng hạn"
                },
                {
                  id: "emp1_kpi_6",
                  kpiName: "Số lần đi muộn/về sớm",
                  weight: 7,
                  targetValue: "0 lần",
                  value: 0,
                  unit: "lần",
                  progress: 100,
                  systemValue: 1,
                  actualValue: 1,
                  completionRate: 80,
                  phase1Score: 6, 
                  phase2Score: 6, // MỚI
                  evaluatedValue: 1,
                  evaluatedNote: "Đi muộn 1 lần ngày 05/09"
                },
                {
                  id: "emp1_kpi_7",
                  kpiName: "Ý thức hợp tác và phối hợp với các phòng ban/ đồng nghiệp",
                  weight: 2,
                  targetValue: "10 điểm",
                  value: 10,
                  unit: "điểm",
                  progress: 100,
                  systemValue: 10,
                  actualValue: 9,
                  completionRate: 90,
                  phase1Score: 2, 
                  phase2Score: 2, // MỚI
                  evaluatedValue: 9,
                  evaluatedNote: "Hòa đồng, hỗ trợ tốt"
                },
                {
                  id: "emp1_kpi_8",
                  kpiName: "Thời gian làm việc",
                  weight: 5,
                  targetValue: "22 công",
                  value: 22,
                  unit: "công",
                  progress: 100,
                  systemValue: 22,
                  actualValue: 22,
                  completionRate: 100,
                  phase1Score: 4, 
                  phase2Score: 5, // MỚI
                  evaluatedValue: 22,
                  evaluatedNote: "Đủ công"
                }
              ]
            }
          ]
        },
        {
          id: "emp_2",
          name: "Nguyễn Thị Phương",
          type: "employee",
          totalAssignedQuota: 100,
          totalActualQuota: 98,
          hasReportLink: true,
          groups: [] 
        },
        {
          id: "emp_3",
          name: "Phương Anh",
          type: "employee",
          totalAssignedQuota: 100,
          totalActualQuota: 98,
          hasReportLink: true,
          groups: [] 
        }
      ]
    },
    {
      id: "dept_app",
      name: "Bộ phận Phát triển ứng dụng",
      type: "department",
      
      directItems: [
          {
          id: "dept_app_kpi_1",
          kpiName: "Tỷ lệ Uptime ứng dụng Mobile App KH",
          weight: 40,
          targetValue: "99.9%",
          value: 99.9,
          unit: "%",
          progress: 100,
          systemValue: 99.95,
          actualValue: 99.95,
          completionRate: 100,
          phase1Score: 40,
          phase2Score: 40, // MỚI
          evaluatedValue: 99.95,
          evaluatedNote: "Hệ thống ổn định cao"
        },
        {
          id: "dept_app_kpi_2",
          kpiName: "Số lượng Bug Critical trên môi trường Production",
          weight: 30,
          targetValue: "0 lỗi",
          value: 0,
          unit: "lỗi",
          progress: 100,
          systemValue: 1,
          actualValue: 1,
          completionRate: 80,
          phase1Score: 25, 
          phase2Score: 28, // MỚI
          evaluatedValue: 1,
          evaluatedNote: "Phát sinh 1 lỗi thanh toán ngày 12/9"
        },
        {
          id: "dept_app_kpi_3",
          kpiName: "Tỷ lệ hoàn thành Golive đúng hạn",
          weight: 30,
          targetValue: "100%",
          value: 100,
          unit: "%",
          progress: 95,
          systemValue: 100,
          actualValue: 100,
          completionRate: 100,
          phase1Score: 30, 
          phase2Score: 25, // MỚI
          evaluatedValue: 100,
          evaluatedNote: ""
        }
      ],
      
      members: [
        {
          id: "emp_app_1",
          name: "Lê Văn A",
          type: "employee",
          totalAssignedQuota: 100,
          totalActualQuota: 95,
          hasReportLink: true,
          groups: [
              {
              id: "g_emp_app_1",
              groupName: "Chỉ tiêu Chuyên môn (80%)",
              items: [
                {
                  id: "app_kpi_1",
                  kpiName: "Tỷ lệ Unit Test Coverage",
                  weight: 30,
                  targetValue: "> 80%",
                  value: 80,
                  unit: "%",
                  progress: 100,
                  systemValue: 85,
                  actualValue: 85,
                  completionRate: 100,
                  phase1Score: 30, 
                  phase2Score: 30, // MỚI
                  evaluatedValue: 85,
                  evaluatedNote: "Code chất lượng tốt"
                },
                {
                  id: "app_kpi_2",
                  kpiName: "Số task trễ hạn trong Sprint",
                  weight: 50,
                  targetValue: "0 task",
                  value: 0,
                  unit: "task",
                  progress: 90,
                  systemValue: 1,
                  actualValue: 1,
                  completionRate: 90,
                  phase1Score: 45, 
                  phase2Score: 48, // MỚI
                  evaluatedValue: 1,
                  evaluatedNote: "Trễ 1 task do waiting API"
                }
              ]
            },
            {
              id: "g_emp_app_2",
              groupName: "Chỉ tiêu Cá nhân (20%)",
              items: [
                {
                  id: "app_kpi_3",
                  kpiName: "Thời gian làm việc",
                  weight: 20,
                  targetValue: "22 công",
                  value: 22,
                  unit: "công",
                  progress: 100,
                  systemValue: 22,
                  actualValue: 22,
                  completionRate: 100,
                  phase1Score: 20, 
                  phase2Score: 20, // MỚI
                  evaluatedValue: 22,
                  evaluatedNote: ""
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

export const kpiReviewTableData = {
	"total_assign_standard": 100, // Tổng định mức giao
	"total_actual_standard": 90, // Tổng định mức thực tế
	"assessment_rounds": [
		{
			"id": 1,
			"name": "Lần 1", // Label hiển thị ở table Báo cáo
			"description": "Đánh giá của cấp trên", // Mô tả
			"status": "assessed", // Trạng thái đánh giá: assessed: đã đánh giá ; to_assessment: chờ đánh giá ; pending: chờ đến lượt đánh giá
			"user_ids": [1, 2, 3], // Người dùng có quyền đánh giá
			"user_id": 1 // Người đánh giá
		},
		{
			"id": 2,
			"name": "Lần 2",
			"status": "to_assessment",
			"description": "Đánh giá của GĐ Khối",
			"user_ids": [1, 2, 3],
			"user_id": 0
		},
		{
			"id": 3,
			"name": "Lần 3",
			"status": "pending",
			"description": "Đánh giá của chủ tịch",
			"user_ids": [1, 2, 3],
			"user_id": 0
		}
	],
	"report_data": [
		{
			"department_id": {
				"id": 1,
				"name": "Phòng Ứng dụng",
				"code": "abc"
			},
			"report_id": 1, // ID báo cáo
			"assign_standard": 100, // Định mức giao
			"actual_standard": 100, // Định mức thực tế
			"kpi_data": {
				"professional": [
					{
						"kpi_id": {
							"id": 1,
							"name": "kpi 1",
							"code": "kpi1",
							"uom": {
								"id": 1,
								"name": "uom1"
							}
						},
						"assign_ratio": 100, // Trọng số
						"target_amount": 100, // Chỉ tiêu
						"assign_amount": 100, // Gía trị
						"progress": 0, // Tiến độ CV
						"system_amount": 0, // GT hệ thống
						"actual_amount": 0, // GT thực hiện
						"completion_rate": 50, // % hoàn thành
						"assessment_ids": [
							{
								"assessment_record_id": 1, // ID bản ghi đánh giá
								"assessment_round_id": 1, // ID lần đánh giá
								"assessment_value": 90, // Gía trị đánh giá
								"note": "Nội dung đánh giá lần 1" // Nội dung đánh giá
							},
							{
								"assessment_record_id": 2,
								"assessment_round_id": 2,
								"assessment_value": 0,
								"note": "Nội dung đánh giá lần 2"
							},
							{
								"assessment_record_id": 3, 
								"assessment_round_id": 3,
								"assessment_value": 0, 
								"note": "Nội dung đánh giá lần 3" 
							}
						]
					}
				],
				"personal": [],
				"management": [
					{
						"kpi_id": {
							"id": 1,
							"name": "kpi 1",
							"code": "kpi1",
							"uom": {
								"id": 1,
								"name": "uom1"
							}
						},
						"assign_ratio": 100, // Trọng số
						"target_amount": 100, // Chỉ tiêu
						"assign_amount": 100, // Gía trị
						"progress": 0, // Tiến độ CV
						"system_amount": 0, // GT hệ thống
						"actual_amount": 0, // GT thực hiện
						"completion_rate": 50, // % hoàn thành
						"assessment_ids": [
							{
								"assessment_record_id": 1, // ID bản ghi đánh giá
								"assessment_round_id": 1, // ID lần đánh giá
								"assessment_value": 90, // Gía trị đánh giá
								"note": "Nội dung đánh giá lần 1" // Nội dung đánh giá
							},
							{
								"assessment_record_id": 2,
								"assessment_round_id": 2,
								"assessment_value": 0,
								"note": "Nội dung đánh giá lần 2"
							},
							{
								"assessment_record_id": 3, 
								"assessment_round_id": 3,
								"assessment_value": 0, 
								"note": "Nội dung đánh giá lần 3" 
							}
						]
					}
				]
			},
			"employee_data": [ // Nhân Viên
				{
					"employee_id": {
						"id": 1,
						"name": "Nhân viên 1",
						"code": "001"
					},
					"report_id": 2, // ID báo cáo
					"assign_standard": 100, // Định mức giao
					"actual_standard": 100, // Định mức thực tế
					"kpi_data": {
						"professional": [
							{
								"kpi_id": {
									"id": 1,
									"name": "kpi 1",
									"code": "kpi1",
									"uom": {
										"id": 1,
										"name": "uom1"
									}
								},
								"assign_ratio": 100, // Trọng số
								"target_amount": 100, // Chỉ tiêu
								"assign_amount": 100, // Gía trị
								"progress": 0, // Tiến độ CV
								"system_amount": 0, // GT hệ thống
								"actual_amount": 0, // GT thực hiện
								"completion_rate": 50, // % hoàn thành
								"assessment_ids": [
									{
										"assessment_record_id": 1, // ID bản ghi đánh giá
										"assessment_round_id": 1, // ID lần đánh giá
										"assessment_value": 90, // Gía trị đánh giá
										"note": "Nội dung đánh giá lần 1" // Nội dung đánh giá
									},
									{
										"assessment_record_id": 2,
										"assessment_round_id": 2,
										"assessment_value": 0,
										"note": "Nội dung đánh giá lần 2"
									},
									{
										"assessment_record_id": 3, 
										"assessment_round_id": 3,
										"assessment_value": 0, 
										"note": "Nội dung đánh giá lần 3" 
									}
								]
							}
						],
						"personal": [],
						"management": [
							{
								"kpi_id": {
									"id": 1,
									"name": "kpi 1",
									"code": "kpi1",
									"uom": {
										"id": 1,
										"name": "uom1"
									}
								},
								"assign_ratio": 100, // Trọng số
								"target_amount": 100, // Chỉ tiêu
								"assign_amount": 100, // Gía trị
								"progress": 0, // Tiến độ CV
								"system_amount": 0, // GT hệ thống
								"actual_amount": 0, // GT thực hiện
								"completion_rate": 50, // % hoàn thành
								"assessment_ids": [
									{
										"assessment_record_id": 1, // ID bản ghi đánh giá
										"assessment_round_id": 1, // ID lần đánh giá
										"assessment_value": 90, // Gía trị đánh giá
										"note": "Nội dung đánh giá lần 1" // Nội dung đánh giá
									},
									{
										"assessment_record_id": 2,
										"assessment_round_id": 2,
										"assessment_value": 0,
										"note": "Nội dung đánh giá lần 2"
									},
									{
										"assessment_record_id": 3, 
										"assessment_round_id": 3,
										"assessment_value": 0, 
										"note": "Nội dung đánh giá lần 3" 
									}
								]
							}
						]
					}
				}
			]
		}
	]
}
;

export const kpiPopupDetailData = {
  columns: [
    { key: "kpiName", label: "Chỉ tiêu", isFixed: true, width: "30%" },
    { key: "total", label: "% Hoàn thành", align: "center", isBold: true, width: "10%" },
    { key: "emp_1", label: "Nguyễn Lan Anh", align: "center" },
    { key: "emp_2", label: "Trần Tuấn Minh", align: "center" },
    { key: "emp_3", label: "Nguyễn Ngọc Ánh", align: "center" },
    { key: "emp_4", label: "Phạm Hồng Thái", align: "center" },
    { key: "emp_5", label: "Lê Nguyễn Trà Vinh", align: "center" }
  ],

  rows: [
    {
      id: "row_1",
      kpiName: "Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ",
      total: 95,
      emp_1: 95,
      emp_2: 90,
      emp_3: 91,
      emp_4: 120,
      emp_5: 31,
    },
    {
      id: "row_2",
      kpiName: "Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ",
      total: 95,
      emp_1: 95,
      emp_2: 90,
      emp_3: 91,
      emp_4: 120,
      emp_5: 31,
    },
    {
      id: "row_3",
      kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH",
      total: 95,
      emp_1: 95,
      emp_2: 90,
      emp_3: 91,
      emp_4: 120,
      emp_5: 31,
    },
    {
      id: "row_4",
      kpiName: "Tỷ lệ các CRs được hoàn thành đúng tiến độ",
      total: 95,
      emp_1: 95,
      emp_2: 90,
      emp_3: 91,
      emp_4: 120,
      emp_5: 31,
    },
    {
      id: "row_5",
      kpiName: "Tỷ lệ hoàn thành các hạng mục dự án CNNT theo timeline KH", // (Lặp lại như trong ảnh)
      total: 95,
      emp_1: 95,
      emp_2: 90,
      emp_3: 91,
      emp_4: 120,
      emp_5: 31,
    }
  ]
};