import * as Yup from 'yup';
const validate = Yup.object().shape({
  service_id: Yup.object()
    .typeError('Chọn nhóm chức năng')
    .required('Chọn nhóm chức năng'),
  type_id: Yup.object().typeError('Chọn chức năng nhiệm vụ').required('Chọn chức năng nhiệm vụ'),
  category_id: Yup.object()
    .typeError('Chọn loại công việc')
    .required('Chọn loại công việc'),
  // partner_department_id: Yup.object()
  //   .typeError('Chọn phòng ban chủ trì')
  //   .required('Chọn  phòng ban chủ trì'),
  is_fund:Yup.boolean(),
  short_name: Yup.mixed()
        .when('is_fund', {
            is: true,
            then:   Yup.string()
            .max(50, 'Nhập nội dung trình (50 ký tự, đồng bộ SAP)'),
            otherwise:  Yup.string().nullable(true),
  }),
  name_request: Yup.string()
      .typeError('Nhập tiêu đề')
      .required('Nhập tiêu đề')
      .max(100, 'Nhập tiêu đề (100 ký tự)')
  ,
  request_text: Yup.string().required('Nhập mô tả công việc').max(8000, 'Nhập mô tả công việc nhỏ hơn 8000 kí tự'),
  fund_reason_id: Yup.mixed()
  .when('is_fund', {
      is: true,
      then:Yup.object()
      .nullable(true),
  }),
  // default_urgency:  Yup.object()
  //     .typeError('Chọn mức độ ưu tiên')
  //     .required('Chọn mức độ ưu tiên'),
  // // security_level: Yup.object()
  // //     .typeError('Mức độ bảo mật')
  // //     .required('Mức độ bảo mật'),
  // default_impact: Yup.object()
  //     .typeError('Chọn mức độ quan trọng')
  //     .required('Chọn mức độ quan trọng'),
  // is_fund: Yup.boolean(),
  // isAssigned: Yup.boolean(),
    isAdvance:Yup.boolean(),
    budget_lines:Yup.mixed()
    .when('is_fund',{
        is: true,
        then: Yup.array()
        .of(
            Yup.object().shape({
                fund_center_id: Yup.mixed().when('is_fund', {
                    is: true,
                    then: Yup.object()
                    .nullable(true)
                }),
                commitment_group_id: Yup.mixed().when('is_fund', {
                    is: true,
                    then: Yup.object()
                    .nullable(true)
                }),
                budget_amount : Yup.mixed()
                .when('is_fund', {
                    is: true,
                    then: Yup.number()  
                   .nullable(true).transform((_, val) => val === Number(val) ? val : null)
                }),
            })
        ),  
        otherwise:  Yup.array().nullable(),
    })
    .when('isAdvance',{
        is:true,
        then: Yup.array()
        .of(
            Yup.object().shape({
                advance_amount :Yup.number()
                    .required('Điền giá trị tạm ứng')
                    .typeError('Điền giá trị tạm ứng')
                    .test('manual','Điền giá trị phải nhỏ hơn giá trị ngân sách',(value,detail)=>{
                      const { parent } = detail
                      const total = parent?.budget_amount - parent?.advance_amount  > 0 ? true : false
                         return total 
                    
                }),
            }),
        ),  
        otherwise:  Yup.array().nullable(),
    }),
    frequency: Yup.mixed()
        .when('isFrequency', {
            is:true,
            then: Yup.object()
                .typeError('Chọn tần suất')
                .required('Chọn tần suất'),
            // otherwise: Yup.object().nullable()
        }),
    end_date: Yup.mixed()
        .when('isFrequency', {
            is:true,
            then: Yup.string()
                .typeError('Chọn ngày hết hiệu lực')
                .required('Chọn ngày hết hiệu lực'),
            otherwise: Yup.string().nullable()
        }),
    start_date: Yup.mixed()
        .when('isFrequency', {
            is:true,
            then: Yup.string()
                .typeError('Chọn ngày bắt đầu có hiệu lực')
                .required('Chọn ngày bắt đầu có hiệu lực'),
            otherwise: Yup.string().nullable()
        })
    ,
    isNotWorkflow:Yup.boolean(),
    department_id:Yup.mixed()
    .when('isNotWorkflow',{
            is:true,
            then:Yup.object()
            .typeError('Chọn đơn vị tiếp nhận')
            .required('Chọn đơn vị tiếp nhận'),
            otherwise:  Yup.object().nullable(true),
    }),
    user_id:Yup.mixed()
    .when('isNotWorkflow',{
            is:true,
            then:Yup.object()
            .typeError('Chọn người tiếp nhận')
            .required('Chọn người tiếp nhận'),
            otherwise:  Yup.object().nullable(true),
    }),
    deadline_date:Yup.mixed()
    .when('isNotWorkflow',{
            is:true,
            then:Yup.string()
            .typeError('Nhập Deadline')
            .required('Nhập Deadline'),
    }),
});

export default validate;
