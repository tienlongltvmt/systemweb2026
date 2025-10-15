import * as Yup from 'yup';
const validate = Yup.object().shape({
    typeCheck: Yup.boolean(),
    comment_attitude: Yup.string().required('Nhập nội dung đánh giá')
        .max(500, 'Nhập nội dung đánh giá (500 ký tự)'),
    comment: Yup.mixed().when('typeCheck', {
        is: true,
        then: Yup.string()
            .typeError('Nhập nội dung đánh giá')
            .required('Nhập nội dung đánh giá')
            .max(500, 'Nhập nội dung đánh giá (500 ký tự)'),
    }),
    quality_of_work: Yup.mixed().when('typeCheck', {
        is: true,
        then: Yup.number()
            .typeError('Đánh giá chất lượng công việc')
            .integer()
            .min(1, 'Đánh giá chất lượng công việc')
            .max(5, 'Đánh giá chất lượng công việc'),
    }),
    personal_attitude: Yup.number()
        .typeError('Đánh giá thái độ nhân sự')
        .integer()
        .min(1, 'Đánh giá thái độ nhân sự')
        .max(5, 'Đánh giá thái độ nhân sự'),

    request_deparment: Yup.array()
        .of(Yup.string())
        .when('isDepartmentReview', {
            is: true,
            then: (schema) => schema.min(1, 'Chọn phòng ban').required('Chọn phòng ban'),
            otherwise: (schema) => schema.notRequired(),
        }),
}); 

export default validate;