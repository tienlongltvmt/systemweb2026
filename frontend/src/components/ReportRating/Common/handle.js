import moment from 'moment';

// xử lí dữ liệu filter bộ lọc trước khi gửi lên api đầu vào data ==> đầu ra dữ liệu đã được xử lí

export const ENUM_TYPE = {
    DATE_VIEW: 'DD/MM/YYYY',
    DATE_SUBMIT: 'YYYY-MM-DD',
};
export const handleDataFilter = (data) => {
    let result = {};
    if (data?.filter_date) {
        result.filter_date = data?.filter_date.map((item) => {
            return moment(item, ENUM_TYPE.DATE_VIEW).format(ENUM_TYPE.DATE_SUBMIT);
        });
    }
    if (data?.department_id) {
        if (Array.isArray(data?.department_id)) {
            result.department_id = data?.department_id?.map((item) => item?.id) ?? [];
        } else {
            result.department_id = data?.department_id?.id ?? false;
        }
    }
    if (data?.request_type_id) {
        result.request_type_id = data?.request_type_id?.id ?? false;
    }
    if(data?.request_type || data?.request_type === 0){
        console.log(1);
        result.request_type = checkRequestType(data?.request_type) ?? 'cms';
    }
    // todo
    return result;
};

export const checkRequestType = (value) => {
    switch (value) {
        case 0:
            return 'cms'
        case 1:
            return 'task'
        case 2:
            return 'service_desk'
        default:
            return ''
    }
}