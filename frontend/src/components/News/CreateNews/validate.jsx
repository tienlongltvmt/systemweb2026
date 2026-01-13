import * as Yup from 'yup';
const validate = Yup.object().shape({
    kind_of_news: Yup.object()
        .typeError('Trường bắt buộc')
        .required('Trường bắt buộc'),
    name: Yup.string().required('Nhập tiêu đề')
        .typeError('Nhập tiêu đề')
        .required('Nhập tiêu đề'),
    summary: Yup.string().required('Nhập nội dung')
        .typeError('Nhập nội dung'),
    content_preview: Yup.string().required('Nhập nội dung')
        .typeError('Nhập nội dung')
        .required('Nhập nội dung'),
    isNotRequireAvatar:Yup.boolean(),
    avatar: Yup.mixed()
    .when('isNotRequireAvatar', {
        is: false,
        then: Yup.string()
        .typeError('Vui lòng chọn hình ảnh')
        .required('Vui lòng chọn hình ảnh')
    }),
    video_link: Yup.string()
        .when('video_news', {
            is: true,
            then: Yup.string()
                .required('Vui lòng nhập link video')
                .matches(
                    /^(https?:\/\/[^\s]+)$/i,
                    'Vui lòng nhập đúng định dạng link'
                ),
            otherwise: Yup.string()
        }),
}); 

export default validate;
