export const dataItem = {
      code: "", // required, unique
      department_id: null, // id phòng ban, required
      description: "", // required
      director_id: null, // id giám đốc, required
      estimate_end_date:null ,
      estimate_start_date: null,
      fund_amount_total: null, // nullable
      actual_fund_amount_total: null, // nullable
      manager_id: null, // id quản lý, required
      milestones: [
        {
          deadline: null, // nullable
          name: null, // nullable
          target: null, // nullable
        },
      ],
      name: "", // required
      parent_id: null, // id mã dự án cha, nullable
      partner_id: null, // id chủ thầu, nullable
      project_employees: [
        {   user_id: null, // id nhân viên, "employee_role": null // id vai trò nhân viên},
            employee_role: null,
            department_id:null,
            email:""
        },
      ],
      project_level: "", // id cấp dự án, required
      project_type_id: null, // id chức năng nhiệm vụ, required
      service_id: null, // id nhóm chức năng, required
  };