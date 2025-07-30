import * as Yup from 'yup';
const validate = Yup.object().shape({
    kind_of_news: Yup.object()
        .typeError('Chọn nhóm tin')
        .required('Chọn nhóm tin'),
    name: Yup.string().required('Nhập tiêu đề')
        .typeError('Nhập tiêu đề')
        .required('Nhập tiêu đề')
        .max(100, 'Nhập tiêu đề (100 ký tự)'),
    summary: Yup.string().required('Nhập nội dung')
        .typeError('Nhập nội dung')
        .required('Nhập nội dung')
        .max(2000, 'Nhập tiêu đề (2000 ký tự)'),
    // content_preview: Yup.string().required('Nhập nội dung')
    //     .typeError('Nhập nội dung')
    //     .required('Nhập nội dung'),
    isNotRequireAvatar:Yup.boolean(),
    avatar: Yup.mixed()
    .when('isNotRequireAvatar', {
        is: false,
        then: Yup.string()
        .typeError('Vui lòng chọn avatar')
        .required('Vui lòng chọn avatar')
    }),
}); 

export default validate;