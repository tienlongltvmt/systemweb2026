// create by vandao
import { checkValidateString } from '@constants/shared';

import * as Yup from 'yup';
const validate = Yup.object().shape({
    // mã dự án
    code:Yup.string()
    .typeError('Điền mã dự án')
    .required('Điền mã dự án')
    .max(10,'Điền mã dự án không quá 10 kí tự')
    .test('manual','Không được điền kí tự đặc biệt',(text)=>{
        const isValid = !checkValidateString(text)
        return isValid
    }),
    // tên dự án
    name:Yup.string()
    .typeError('Điền tên dự án')
    .required('Điền tên dự án')
    .max(256,'Điền tên dự án không quá 256 kí tự'),
    // cấp dự án 
    project_level:Yup.object()
    .typeError('Chọn cấp dự án')
    .required('Chọn cấp dự án'),
    // loại dự án
    project_type_id:Yup.object()
    .typeError('Chọn loại dự án')
    .required('Chọn loại dự án'),
    // phòng ban
    department_id:Yup.object()
    .typeError('Chọn phòng ban')
    .required('Chọn phòng ban'),
    // giám đốc dự án
    director_id:Yup.object()
    .typeError('Chọn giám đốc dự án')
    .required('Chọn giám đốc dự án'),
    // quản lý dự án 
    manager_id:Yup.object()
    .typeError('Chọn quản lý dự án')
    .required('Chọn quản lý dự án'),
    // mô tả dự án
    description: Yup.string()
    .typeError('Điền nội dung mô tả ')
    .required('Điền nội dung mô tả ')
    .max(8000,'Điền nội dung mô tả không quá 8000 kí tự'),
    project_employees: Yup.array()
        .of(
            Yup.object().shape({
                user_id: Yup.object()
                .typeError('Chọn thành viên')
                .required('Chọn thành viên '),
                employee_role:Yup.object()
                .typeError('Chọn vai trò')
                .required('Chọn vai trò'),
            })
    ),
});

export default validate;
