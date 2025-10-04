import * as Yup from 'yup';
const validate = Yup.object().shape({
    typeCheck: Yup.boolean(),
    comment: Yup.mixed().when('typeCheck', {
        is: true,
        then: Yup.string()
            .typeError('Nhập nội dung đánh giá')
            .required('Nhập nội dung đánh giá'),
    }),
    comment_attitude: Yup.string()
        .typeError('Nhập nội dung đánh giá')
        .required('Nhập nội dung đánh giá'),
    // average_progress_rate: Yup.number()
    //     .typeError('Đánh giá tiến độ công việc')
    //     .integer()
    //     .min(1, 'Đánh giá tiến độ công việc')
    //     .max(5, 'Đánh giá tiến độ công việc'),

    quality_of_work: Yup.mixed().when('typeCheck', {
        is: true,
        then: Yup.number()
            .typeError('Đánh giá chất lương công việc')
            .integer()
            .min(1, 'Đánh giá chất lương công việc')
            .max(5, 'Đánh giá chất lương công việc'),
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