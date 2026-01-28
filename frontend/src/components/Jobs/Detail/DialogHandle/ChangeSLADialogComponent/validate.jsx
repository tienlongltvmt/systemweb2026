import * as Yup from 'yup';
import moment from 'moment';
import { getUserInfoAruze } from '@commons/storage';

const validate = Yup.object().shape({
    reason_validate: Yup.string()
        .typeError('Điền lý do đề xuất thay đổi ')
        .required('Điền lý do đề xuất thay đổi ')
        .test(
            'max-length-plain-text',
            'Điền lý do đề xuất thay đổi không quá 5000 ký tự',
            function(value) {
                if (!value) return true;
                
                // Strip HTML tags to get plain text length
                const tempDiv = typeof document !== 'undefined' ? document.createElement('div') : null;
                let plainTextLength = value?.length || 0;
                if (tempDiv) {
                    tempDiv.innerHTML = value;
                    const plainText = tempDiv.textContent || tempDiv.innerText || '';
                    plainTextLength = plainText.length;
                }
                
                return plainTextLength <= 5000;
            }
        ),
    picker_SLA: Yup.string()
        .typeError('Chọn thời gian điều chỉnh mới ')
        .required('Chọn thời gian điều chỉnh mới ')
        .test(
            'not-less-than-current-time',
            'Bạn không được điều chỉnh dealine nhỏ hơn thời gian hiện tại',
            function(value) {
                if (!value) return true;
                
                const userInfo = getUserInfoAruze() || {};
                const { format_lang = {} } = userInfo;
                const { datetime_format = "DD/MM/YYYY HH:mm" } = format_lang;
                
                const selectedDate = moment(value, datetime_format, true);
                const currentDate = moment();
                
                if (!selectedDate.isValid()) {
                    return true;
                }
                
                if (selectedDate.isBefore(currentDate)) {
                    return false;
                }
                return true;
            }
        ),
});
export default validate;
