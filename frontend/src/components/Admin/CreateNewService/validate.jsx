import moment from 'moment';
import * as Yup from 'yup';
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_])[A-Za-z\d!"#$%&'()\-\^\\@\[;:\],./=~|`{\-*}<>?_]{8,24}$/;

const validate = Yup.object().shape({
    service_id: Yup.object().typeError('chon_nhom_chuc_nang_nhiem_vu').required('chon_nhom_chuc_nang_nhiem_vu'),
    type_id: Yup.object().typeError('chon_chu_de').required('chon_chu_de'),
    category_id: Yup.object().typeError('chon_loai_cong_viec').required('chon_loai_cong_viec'),
    user_id: Yup.object().typeError('chon_nguoi_thuc_hien').required('chon_nguoi_thuc_hien'),
    isShowPasswordDocument: Yup.boolean(),
    password_document: Yup.string().when('isShowPasswordDocument', {
            is: true,
            then: (schema) =>
                schema
                    .required('nhap_mat_khau_mo_tai_lieu')
                    .matches(
                        passwordRegex,
                        'Mật khẩu phải 8–24 ký tự, gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt hợp lệ.'
                    ),
            otherwise: (schema) => schema.notRequired(),
        }),
    // Yup.mixed()
    //     .when('isProject', {
    //         is: false,
    //         then: Yup.object()
    //             .typeError('Chọn người thực hiện')
    //             .required('Chọn người thực hiện'),
    //         otherwise:  Yup.object().nullable(true),
    // }),
    date_assigned: Yup.string()
        .typeError('chon_deadline_yeu_cau')
        .required('chon_deadline_yeu_cau')
        .test(
            'is-valid-date',
            'Sai định dạng deadline, định dạng đúng là DD/MM/YYYY HH:mm',
            (value) => moment(value, 'DD/MM/YYYY HH:mm', true).isValid()
        ),
    name_request: Yup.string()
        .required('nhap_tieu_de')
        .typeError('nhap_tieu_de')
        .required('nhap_tieu_de')
        .max(150, 'nhap_tieu_de (150 ký tự)'),
    expect_work_result: Yup.string()
        .required('Nhập kết quả cần đạt được')
        .max(100, 'Kết quả cần đạt được không được vượt quá 100 ký tự'),
    request_text_validate: Yup.string()
        .required('Nhập mô tả công việc')
        .max(35000, 'Nhập mô tả công việc nhỏ hơn 35000 kí tự'),
    assign_department_id: Yup.object()
        .typeError('chon_don_vi_thuc_hien')
        .required('chon_don_vi_thuc_hien'),
    isProject: Yup.boolean(),
    project_id: Yup.mixed().when('isProject', {
        is: true,
        then: Yup.object().typeError('chon_du_an').required('chon_du_an'),
        otherwise: Yup.object().nullable(true),
    }),
    isAssigned: Yup.boolean(),
    isUnitCode: Yup.boolean(),
    unit_code_id: Yup.mixed().when('isUnitCode', {
        is: true,
        then: Yup.object().typeError('chon_ma_co_so').required('chon_ma_co_so'),
        otherwise: Yup.object().nullable(),
    }),
    attributes: Yup.array().of(
        Yup.object().shape({
            isFund: Yup.boolean(),
            attribute_value_id: Yup.object()
                .when(['isFund'], {
                    is: false,
                    then: Yup.object()
                        .typeError('chon_gia_tri_thuoc_tinh')
                        .required('chon_gia_tri_thuoc_tinh'),
                })
                .typeError('chon_gia_tri_thuoc_tinh'),
        })
    ),
    isShowReasonUrgency: Yup.boolean(),
    urgency_reason: Yup.mixed().when('isShowReasonUrgency', {
        is: true,
        then: Yup.string().typeError('nhap_li_do_khan').required('nhap_li_do_khan'),
    }),
});

export default validate;
