import * as Yup from 'yup';
const validate = Yup.object().shape({
    code: Yup.string()
        .required('Nhập mã dự án')
        .test('code-level-1', 'Mã bắt đầu bằng G*, 4 ký tự', (value, data) => {
            const { parent } = data;
            const subValue = value.substring(0, 1);
            if (Number(parent?.level) === 1) {
                if (subValue !== 'G' || value.length !== 4) {
                    return false;
                }
                return true;
            }
            return true;
        })
        .test('code-level-2', 'Mã đều bằng số, 4 ký tự', (value, data) => {
            const { parent } = data;
            if (Number(parent?.level) === 2) {
                const isNumber = /^-?\d+$/.test(value);
                if (!isNumber || value.length !== 4) {
                    return false;
                }
            }
            return true;
        })
        .test('code-level-3', 'Mã phải bắt đầu bằng G*, XD*, BD* và 8 ký tự', (value, data) => {
            const { parent } = data;
            if (Number(parent?.level) >= 3) {
                const subValue = value.substring(0, 2);
                const sub1Value = value.substring(0, 1);
                const isExist= ["XD","BD"].includes(subValue)
                if ((sub1Value === "G" && value.length === 8) || (isExist && value.length === 8)) {
                    return true;
                }
                return false
            }
            return true;
        })
        ,
    name: Yup.string().typeError('Nhập tên dự án').required('Nhập tên dự án'),
    name_sap: Yup.string()
        .max(40, 'Nhập tên dự án trên SAP không quá 40 kí tự')
        .typeError('Nhập tên dự án trên SAP')
        .required('Nhập tên dự án trên SAP'),
    investor_id: Yup.object().typeError('Chọn chủ đầu tư').required('Chọn chủ đầu tư'),
    // investor_branch_id: Yup.object().typeError('Chọn chi nhánh chủ đầu tư').required('Chọn chi nhánh chủ đầu tư'),
    region: Yup.object().typeError('Chọn khu vực').required('Chọn khu vực'),
    level:Yup.number()
    .typeError('Nhập cấp dự án')
    .integer('Cấp dự án phải là số nguyên dương')
    .min(1, 'Cấp dự án phải lớn hơn 0')
});
export default validate;
