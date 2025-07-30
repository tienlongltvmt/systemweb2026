import * as Yup from 'yup';
const validate = Yup.object().shape({
    code: Yup.string().typeError('Nhập mã hệ thống/dự án').required('Nhập mã hệ thống/dự án'),
    name: Yup.string().typeError('Nhập tên hệ thống/ dự án').required('Nhập tên hệ thống/ dự án'),
    unitCode: Yup.object().typeError('Chọn đơn vị chủ sở hữu').required('Chọn đơn vị chủ sở hữu'),
    ownerCode: Yup.object().typeError('Chọn CBNV phụ trách').required('Chọn CBNV phụ trách'),
    status: Yup.object().typeError('Chọn trạng thái').required('Chọn trạng thái'),
});
export default validate;
