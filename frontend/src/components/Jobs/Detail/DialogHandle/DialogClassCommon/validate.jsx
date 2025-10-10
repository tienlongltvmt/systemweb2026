import * as Yup from 'yup';
import moment from 'moment/moment';
const validate = Yup.object().shape({
    reason_validate: Yup.mixed().when('isRequire', {
        is: true,
        then: Yup.string()
            .typeError('Điền nội dung ý kiến ')
            .required('Điền nội dung ý kiến ')
            .max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự'),
        otherwise: Yup.string().max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự')
    }),
    reason_validate_private_wf: Yup.mixed().when('isRequirePrivateWF', {
        is: true,
        then: Yup.string()
            .typeError('Điền nội dung ý kiến cuối cùng')
            .required('Điền nội dung ý kiến cuối cùng')
            .max(5000,'Điền nội dung ý kiến cuối cùng không quá 5000 ký tự'),
        otherwise: Yup.string().max(5000, 'Điền nội dung ý kiến không quá 5000 kí tự')
    }),

    // Validate when type === 'action_wait_done'
    employee_actual_complete_date: Yup.mixed().when('isActionWaitDoneRequire', {
        is: true,
        then: Yup.string()
            .typeError('Chọn thời gian hoàn thành thực tế')
            .required('Chọn thời gian hoàn thành thực tế')
            .test(
                'is-valid-date',
                'Sai định dạng, định dạng đúng là DD/MM/YYYY HH:mm',
                (value) => moment(value, 'DD/MM/YYYY HH:mm', true).isValid()
            ),
    }),

    actual_performance: Yup.mixed().when('isActionWaitDoneRequire', {
        is: true,
        then: Yup.number()
            .typeError('Nhập hiệu suất thực tế')
            .required('Nhập hiệu suất thực tế')
            .min(0, 'Không được nhập giá trị nhở hơn hoặc bằng 0'),
    }),
});
export default validate;
