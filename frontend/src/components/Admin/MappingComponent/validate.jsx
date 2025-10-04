import * as Yup from 'yup';
const validate = Yup.object().shape({
    service_id: Yup.object()
        .typeError('Chọn nhóm chức năng')
        .required('Chọn nhóm chức năng'),
    type_id: Yup.object()
        .typeError('Chọn chức năng nhiệm vụ')
        .required('Chọn chức năng nhiệm vụ'),
    category_id: Yup.object()
        .typeError('Chọn loại công việc')
        .required('Chọn loại công việc'),
    name_request: Yup.string()
        .required('Nhập tiêu đề'),
    // request_text: Yup.string()
    //     .required('Nhập mô tả công việc'),
    default_urgency:  Yup.object()
        .typeError('Chọn mức độ ưu tiên')
        .required('Chọn mức độ ưu tiên'),
    // security_level: Yup.object()
    //     .typeError('Mức độ bảo mật')
    //     .required('Mức độ bảo mật'),
    default_impact: Yup.object()
        .typeError('Chọn mức độ quan trọng')
        .required('Chọn mức độ quan trọng'),
    isBudget: Yup.boolean(),
    isAssigned: Yup.boolean(),
    budget_lines: Yup.array()
        .of(
            Yup.object().shape({
                fund_center_id: Yup.mixed().when('isBudget', {
                    is: true,
                    then: Yup.object()
                        .typeError('Chọn đơn vị nhận ngân sách')
                        .required('Chọn đơn vị nhận ngân sách'),
                    otherwise: Yup.object().nullable()
                }),
                commitment_group_id: Yup.mixed().when('isBudget', {
                    is: true,
                    then: Yup.object()
                        .typeError('Chọn nhóm phí')
                        .required('Chọn nhóm phí'),
                    otherwise: Yup.object().nullable()
                }),
                cost_department_id: Yup.mixed()
                    .when('isBudget', {
                        is: true,
                        then: Yup.object()
                            .typeError('Chọn đơn vị chịu chi phí')
                            .required('Chọn đơn vị chịu chi phí'),
                        otherwise: Yup.object().nullable()
                    }),
            })
        ),
    short_name: Yup.mixed()
        .when('isBudget', {
            is: true,
            then: Yup.string()
                .typeError('Nhập nội dung trình ngân sách(50 ký tự, đồng bộ SAP)')
                .required('Nhập nội dung trình ngân sách(50 ký tự, đồng bộ SAP)')
                .max(50, 'Nhập nội dung trình ngân sách(50 ký tự, đồng bộ SAP)'),
            otherwise: Yup.string().nullable()
        }),
    partner_department_id: Yup.mixed()
        .when('isAssigned', {
            is: true,
            then: Yup.object()
                .typeError('Chọn phòng ban chủ trì')
                .required('Chọn phòng ban chủ trì'),
            otherwise: Yup.object().nullable()
        }),
    s_user_id: Yup.mixed()
        .when('isAssigned', {
            is: true,
            then: Yup.object()
                .typeError('Chọn người chủ trì')
                .required('Chọn người chủ trì'),
            otherwise: Yup.object().nullable()
        }),
});


export default validate;