import * as Yup from 'yup';
const validate = Yup.object().shape({
    name: Yup.string()
        .required('Nhập tên nhóm trao đổi'),
}); 

export default validate;