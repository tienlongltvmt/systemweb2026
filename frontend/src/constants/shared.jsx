import * as moment from 'moment';
import XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import XlsxPopulate from 'xlsx-populate';
import { downloadFileRequest } from '@services/apis/work';
import {
    showStatusWork,
    showTypeWork,
    getUserLoginForUrl,
    toastSuccess,
    toastFail,
} from '@commons/utils';
import { showIconImpact, showIconUrgency } from '@commons/utils';

import {
    getUserInfoAruze,
    getTokenAzure,
    setTokenRocket,
    getTokenRocket,
    setUserMenu,
    getListColumnSelectedDefault,
    setListColumnSelectedDefault,
    setLanguageStorage,
} from '@commons/storage';
import iconFile from '@assets/icon/typeFilesDetail/file.svg';
import iconExcelFile from '@assets/icon/typeFilesDetail/excel.svg';
import iconDocxFile from '@assets/icon/typeFilesDetail/docx.svg';
import iconPdfFile from '@assets/icon/typeFilesDetail/pdf.svg';
import iconPPFile from '@assets/icon/typeFilesDetail/powerpoint.svg';
import iconGIF from '@assets/icon/typeFilesDetail/gif.svg';
import { commonApi } from '@services/apis/common';
import { useEffect } from 'react';
import { getUserMenuApi } from '@services/apis/user';
import i18n from '@i18n/';

const BASE_URL_ROCKET = process.env.URL_CHAT_API;

// config DOMPURIFY
export const CONFIG_DOMPURIFY = { ADD_TAGS: ['iframe', 'table', 'tbody', 'thead', 'tr', 'td', 'th'], KEEP_CONTENT: false, ADD_ATTR: ['target'] };
// global func check type file
export const checkTypeFile = (nameFile) => {
    const splitFile = nameFile.split('.');
    const endingFile = splitFile[splitFile.length - 1];
    return endingFile;
};
// global func show type file
export const handleShowTypeFile = (type, defaultIcon) => {
    switch (type) {
        case 'xlsx' || 'xls':
            return iconExcelFile;
        case 'docx' || 'doc':
            return iconDocxFile;
        case 'pdf':
            return iconPdfFile;
        case 'pptx' || 'ppt':
            return iconPPFile;
        case 'gif':
            return iconGIF;
        default:
            return defaultIcon ? defaultIcon : iconFile;
    }
};

export const getModelName = (fieldsName) => {
    if (fieldsName === 'fund_info') {
        return;
    }
    if (fieldsName.split('-')[0] === 'department') {
        return 'department';
    }
    if (fieldsName === 'service_id' || fieldsName === 'service_ids') {
        return 'service';
    }
    if (fieldsName === 'type_id') {
        return 'topic';
    }
    if (fieldsName === 'category_id' || fieldsName.split('-')[0] === 'category') {
        return 'typeWork';
    }
    if (
        [
            'assign_department_id',
            'partner_department_id',
            'assign_department',
            'cost_department_id',
            'department_id',
        ].some((el) => fieldsName.includes(el))
    ) {
        return 'department';
    }
    if (fieldsName === 'user_id' || fieldsName === 's_user_id') {
        return 'user';
    }
    if (fieldsName.includes('fund_center_id')) {
        return 'fund';
    }
    if (fieldsName.includes('commitment_group_id')) {
        return 'commitment';
    }
};

export const convertTimeUTCToLocalOld = (time, format = 'DD/MM/YYYY HH:mm') => {
    const newTime = moment(time, 'YYYY-MM-DD HH:mm:ss').isValid()
        ? moment(new Date(`${time}Z`)).format(format)
        : '';
    return newTime;
};

export const convertTimeStampUTCToLocal = (time, format = 'DD/MM/YYYY HH:mm', notHMS = false) => {
    const dateFr = convertDate(time);
    const newTimeZ = new Date(`${dateFr}Z`);
    const newTimeUTC = moment(newTimeZ).format(format);
    if (String(newTimeUTC) === 'Invalid date') return '';
    return newTimeUTC;
};

// dateString: YYYY-MM-DD HH:mm:ss
export const convertDateStringToLocal = (dateString, formatTime) => {
  if (!dateString) return "";

  const dateUtc = moment.utc(dateString);
  const localDate = moment(dateUtc).local();

  const userInfo = getUserInfoAruze() || {};
  const { format_lang = {} } = userInfo;
  let { datetime_format = "DD/MM/YYYY HH:mm" } = format_lang;

  const fmt = formatTime || datetime_format;

  const needsMeridiem = /A|a/.test(fmt);
  const m = needsMeridiem ? localDate.clone().locale("en") : localDate;

  return m.format(fmt);
};

// dateString: YYYY-MM-DD HH:mm:ss
// Chuyển đổi sang định dạng 24 giờ: MM/DD/YYYY HH:mm (ví dụ: 10:00, 22:00)
export const convertDateStringToLocal24h = (dateString, dateFormat = "MM/DD/YYYY") => {
    if (!dateString) return "";
  
    // KHÔNG dùng moment.utc()
    const localDate = moment(dateString);
  
    const fmt = `${dateFormat} HH:mm`;
    return localDate.format(fmt);
  };
  

// dateString: DD-MM-YYYY HH:mm:ss
export const convertDateStringLocalToISOUTC = (dateString, formatOut = 'YYYY-MM-DD HH:mm:ss') => {
    const userInfo = getUserInfoAruze() || {};
    const { format_lang = {} } = userInfo;
    // const {datetime_format ="%d-%m-%Y %H:%M:%"} = format_lang;
    const { datetime_format = 'DD-MM-YYYY HH:mm:s' } = format_lang;
    const dateFormatFlex = moment(dateString, datetime_format).format(formatOut);
    const dateFormatISO = moment(dateFormatFlex).toISOString();
    const dateformat = moment.utc(dateFormatISO).format(formatOut);
    return dateformat;
};

export const convertDate = (date) => {
    const newTimeSplit = typeof date === 'string' ? date?.split(' ') : '';

    const newDMY =
        Array.isArray(newTimeSplit) && newTimeSplit?.length > 0 ? newTimeSplit[0].split('-') : '';

    const newArrayHMS =
        Array.isArray(newTimeSplit) && newTimeSplit?.length > 1 ? newTimeSplit[1].split(':') : '';

    let newTime = '';
    newTime =
        newDMY?.length > 0 && newArrayHMS?.length > 0
            ? `${newDMY[1]}/${newDMY[0]}/${newDMY[2]} ${String(newArrayHMS[0])}:${newArrayHMS[1]}:${
                  newArrayHMS[2]
              }`
            : '';

    return newTime;
};

export const convertTimeStampLocalToUTC = (time, format = 'DD-MM-YYYY HH:mm:ss') => {
    const newTime = moment(time, 'YYYY-MM-DD HH:mm:ss').isValid()
        ? moment(time, 'YYYY-MM-DD HH:mm:ss').utc().format(format)
        : '';
    return newTime;
};

export const downloadxlsx = async (data, fileName, option = {}) => {
    const merge = [{ s: { r: 1, c: 4 }, e: { r: 2, c: 10 } }];
    const optionReport = {
        ...option,
        origin: 'A5',
    };
    let ws = XLSX.utils.json_to_sheet(data, optionReport);
    ws['E2'] = {
        t: 's',
        v: fileName.toUpperCase(),
        s: {
            // To do style
            font: {
                size: 16,
                underline: false,
                bold: true,
            },
            alignment: {
                vertical: 'center',
                horizontal: 'center',
                wrapText: true,
            },
        },
    };
    ws['!merges'] = merge;

    let wb = XLSX.utils.book_new();
    await XLSX.utils.book_append_sheet(wb, ws, 'Sheet');
    let buf = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' }); // generate a nodejs buffer
    let str = XLSX.write(wb, { bookType: 'xlsx', type: 'binary' }); // generate a binary string in web browser
    await XLSX.writeFile(wb, `${fileName} ${moment(new Date()).format('DD-MM-YYYY')}.xlsx`);
};

function getSheetData(data, header, listFiledName) {
    const fields = [
        'name',
        'category',
        'request_text',
        'author_department',
        'created_by_user',
        'partner_department', // phòng ban chủ trì
        's_user_id',
        'assign_department',
        'user',
        'date_created',
        '', // ngày phê duyệt
        '', // người phê duyệt
        'deadline_date',
        '', // deadline theo thực tế
        'stage',
        '', // Trạng thái hồ sơ
        '', // sla theo kế hoạch
        '', // sla theo thực tế,
        'service',
        'type',
        'sla_state', // trạng thái sla,
        'quality_of_work',
        'personal_attitude',
        '', // loại hồ sơ
        'partner',
        '', // phòng ban hợp tác
        'total_budget_amount',
        'total_approved_amount',
        'attribute',
        'attribute_value',
    ];
    var sheetData = [];
    const userInfo = getUserInfoAruze();
    if (listFiledName?.length > 0) {
        sheetData = data.map(function (row) {
            return listFiledName.map(function (fieldName) {
                if (fieldName === 'type') {
                    const typeWorkObj = showTypeWork(row[fieldName]);
                    return typeWorkObj?.label;
                }
                if (typeof row[fieldName] === 'object') {
                    return row[fieldName]?.name ? row[fieldName]?.name : '';
                }
                if (fieldName === 'default_urgency') {
                    return showIconUrgency(row[fieldName])?.label.split('-')[1];
                }
                if (fieldName === 'default_impact') {
                    return showIconImpact(row[fieldName]).label.split('-')[1];
                }
                if (fieldName === 'create_date' || fieldName === 'deadline_date') {
                    return convertTimeStampUTCToLocal(row[fieldName]);
                }
                if (fieldName === 'state') {
                    return showStatusWork({ ...row, userLogged: userInfo?.uid })?.label;
                }
                return row[fieldName] ? row[fieldName] : '';
            });
        });
        sheetData.unshift(header);
    } else {
        sheetData = data.map(function (row) {
            return fields.map(function (fieldName) {
                if (typeof row[fieldName] === 'object') {
                    return row[fieldName];
                }
                return row[fieldName] ? row[fieldName] : '';
            });
        });
        sheetData.unshift(header);
    }
    return sheetData;
}

export async function saveAsExcelStatistical(data, fileName, setIsLoading, lisHeader) {
    let header = [
        'Mã công việc',
        'Tiêu đề công việc',
        'Nội dung công việc',
        'Phòng ban tạo yêu cầu',
        'Người tạo yêu cầu',
        'Phòng ban chủ trì',
        'Người chủ trì',
        'Phòng ban thực hiện',
        'Người thực hiện',
        'Ngày tạo',
        'Ngày phê duyệt',
        'Người phê duyệt',
        'Deadline theo yêu cầu',
        'Deadline theo thực tế',
        'Trạng thái',
        'Trạng thái hồ sơ',
        'SLA theo kế hoạch',
        'SLA theo thực tế',
        'Nhóm chức năng',
        'Chức năng nhiệm vụ',
        'Trạng thái SLA',
        'Chất lượng công việc',
        'Thái độ nhân sự',
        'Loại hồ sơ',
        'Đối tác',
        'Đơn vị ký hợp đồng',
        'Giá trị đơn vị trình phê duyệt',
        'Giá trị ngân sách được phê duyệt',
        'Thuộc tính',
        'Giá trị thuộc tính',
        // 'Loại công việc',
    ];
    const dataDeleteId = data.map((item) => {
        delete item.id;
        return { ...item };
    });

    let renderListHeader = lisHeader?.length > 0 && lisHeader.map((e) => e.title);
    let listFiledName = lisHeader?.length > 0 && lisHeader.map((e) => e.key);
    XlsxPopulate.fromBlankAsync().then(async (workbook) => {
        const sheet1 = workbook.sheet(0);
        const sheetData = getSheetData(
            dataDeleteId,
            lisHeader ? renderListHeader : header,
            lisHeader ? listFiledName : []
        );

        const range1 = workbook.sheet(0).range('B2:K3');
        range1.value(fileName.toUpperCase());
        range1.style({ horizontalAlignment: 'center', verticalAlignment: 'center' });
        range1.merged(true);
        range1.style('border', true);

        sheet1.cell('A7').value(sheetData);
        sheet1.row(7).style('bold', true);
        sheet1.row(2).style('bold', true);

        const idxMax = dataDeleteId.length + 7;
        let idxEnd = Math.min(idxMax, 500);
        let idxBegin = 7;
        while (idxBegin < idxMax) {
            workbook.sheet(0).range(`A${idxBegin}:AD${idxEnd}`).style('border', true);
            idxBegin = idxEnd + 1;
            idxEnd = Math.min(idxMax, idxEnd + 500);
        }

        workbook
            .sheet(0)
            .range('A7:AD7')
            .map((cell) => {
                let nameCell = sheet1.row(7).cell(cell._columnNumber).columnName();
                sheet1.column(nameCell).width(cell._value?.length + 8);
                sheet1.column('AD').width(cell._value?.length + 70);
            });
        return workbook.outputAsync().then((res) => {
            saveAs(res, `${fileName} ${moment(new Date()).format('DD-MM-YYYY')}.xlsx`);
        });
    });
    setTimeout(() => {
        setIsLoading(false);
    }, 1000);
}
export const formatDateTimeToUTC = (dateTime) => {
    const newDate = convertTimeStampLocalToUTC(
        moment(dateTime, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
        'YYYY-MM-DD HH:mm:ss'
    ); // date line 'YYYY-MM-DD HH:mm:ss'
    return newDate;
};
export const formatDateTimeToUTCCustomFormat = (dateTime) => {
    const newDate = convertTimeStampLocalToUTC(
        moment(dateTime, 'DD-MM-YYYY HH:mm:ss').format('DD-MM-YYYY HH:mm:ss'),
        'DD-MM-YYYY HH:mm:ss'
    ); // date line 'YYYY-MM-DD HH:mm:ss'
    return newDate;
};
export const formatDateTimeToUTCCustom = (dateTime) => {
    const newDate = convertTimeStampLocalToUTC(
        moment(dateTime, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
        'DD/MM/YYYY HH:mm:ss'
    ); // date line 'YYYY-MM-DD HH:mm:ss'
    return newDate;
};
export const convertAttr = (dataAttr) => {
    let convertAttr = [];
    dataAttr.map((attr) => {
        const convertNewAttr = {
            attribute_id: {
                id: attr.attribute_id,
                value: attr.attribute_id,
                label: attr.attribute,
            },
            attribute_value: _.isEmpty(attr?.attribute_value)
                ? []
                : attr.attribute_value.map((attrValue) => {
                      const newAttr = {
                          attribute_value_id: attrValue.attribute_value_id,
                          attribute_value: attrValue.attribute_value,
                          attribute_id: attr.attribute_id,
                      };
                      return newAttr;
                  }),
        };
        convertAttr = convertAttr.concat(convertNewAttr);
        return convertAttr;
    });
    return convertAttr;
};
const CheckCode = (item, lengthSplit) => {
    if (item?.code && item?.name && lengthSplit) {
        return `[${item.code.slice(lengthSplit)}] - ${item?.name}`;
    }
    if (item?.code && item?.name) {
        return `[${item.code}] - ${item?.name}`;
    }
    return item?.name;
};
export const convertDataList = (listData = [], noneCode = false, lengthSplit) => {
    const newData =
        listData?.length > 0
            ? listData?.map((item) => {
                  return {
                      id: item.id,
                      value: item.id,
                      label:
                          noneCode && item?.name && item?.work_email
                              ? `${item?.name} (${item?.work_email})`
                              : noneCode && item?.name
                              ? `${item?.name}`
                              : CheckCode(item, lengthSplit),
                      data: item,
                  };
              })
            : [];
    return newData;
};

export const convertDataItem = (item, noneCode = false) => {
    if (!item) return null;
    const newData = {
        id: item?.id,
        value: item?.id,
        label: noneCode ? `${item?.name} (${item?.work_email})` : CheckCode(item),
        data: item,
    };
    return newData;
};

export const convertDataListDescriptionContact = (listData, noneCode = false) => {
    const renderOption = (item) => {
        if (item?.grandparent_department && item?.parent_department?.name) {
            return `${item?.parent_department?.name} (${item?.grandparent_department?.name})`;
        }
        if (item?.parent_department?.name) {
            return `${item?.parent_department?.name}`;
        }
        if (item?.grandparent_department?.name) {
            return `${item?.grandparent_department?.name}`;
        } else {
            return '';
        }
    };
    const newData =
        listData.length > 0
            ? listData.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: noneCode ? `${item?.name}` : `[${item.code}] - ${item?.name}`,
                  description: renderOption(item),
              }))
            : [];
    return newData;
};

export const convertItemFundLine = (ob, noneCode = false) => {
    return {
        ...ob,
        value: ob?.id,
        label: ob?.label
            ? ob.label
            : noneCode
            ? `${ob?.name}`
            : ob?.code
            ? `[${ob?.code}] - ${ob?.name}`
            : ob?.name || '',
    };
};

export const convertDataListDetail = (listData, noneCode = false) => {
    const newData = listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: noneCode ? `${item?.name}` : `[${item.code}] - ${item?.name}`,
        detail: item,
    }));
    return newData;
};

export const convertDataListDescription = (listData, noneCode = false) => {
    const newData =
        listData.length > 0
            ? listData.map((item) => {
                  let description =
                      item?.name_grand_parent && item?.name_parent
                          ? `${item?.name_parent} (${item?.name_grand_parent})`
                          : item?.name_parent
                          ? `${item?.name_parent}`
                          : item?.name_grand_parent
                          ? item?.name_grand_parent
                          : '';
                  if (!description) {
                      description =
                          item?.parent_department?.name && item?.grandparent_department?.name
                              ? `${item?.parent_department?.name} (${item?.grandparent_department?.name})`
                              : item?.parent_department?.name
                              ? item?.parent_department?.name
                              : '';
                  }
                  const data = {
                      id: item.id,
                      value: item.id,
                      label: noneCode ? `${item?.name}` : `[${item.code}] - ${item?.name}`,
                      code: item?.code,
                      name: item?.name,
                      description,
                      data: item,
                  };
                  return data;
              })
            : [];
    return newData;
};

export const convertDataListDescriptionYear = (listData, noneCode = false) => {
    const newData =
        listData.length > 0
            ? listData.map((item) => {
                  const data = {
                      id: item.id,
                      value: item.id,
                      label: item.code,
                      label: item.description,
                      data: item,
                  };
                  return data;
              })
            : [];
    return newData;
};

export const convertPlanningPeriod = (listData = []) =>
    listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: item.description,
        data: item,
}));

export const convertReportPeriod = (listData = []) =>
    listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: `[${item.code}] - ${item.description}`,
        data: item,
}));

export const convertEmployeeList = (listData = []) =>
    listData.map((item) => ({
        id: item.id,
        value: item.id,
        label: item.name,
        email: item.email,
        data: item,
}));


export const listDefaultDocumentType = [
    {
        id: 1,
        value: 1,
        label: 'Hồ sơ về hợp đồng/PLHĐ',
    },
    {
        id: 2,
        value: 2,
        label: 'Hồ sơ giá',
    },
    {
        id: 3,
        value: 3,
        label: 'Hồ sơ chủ trương',
    },
];
export const listDefaultFundType = [
    {
        value: 'internal_budget',
        label: 'Trong ngân sách',
    },
    {
        value: 'additional_budget',
        label: 'Ngoài ngân sách',
    },
];

export const DEFAULT_LIMIT = 50;
export const DEFAULT_DATA_SCROLL = {
    page: 1,
    listData: [],
    hasMore: true,
};

export const convertObjectValue = (obj, noneCode = false) => {
    let newObj;
    if (obj?.id && obj?.name) {
        newObj = {
            id: obj?.id,
            label:
                !noneCode && obj?.code
                    ? `[${obj?.code}] - ${obj?.name}`
                    : obj?.name
                    ? obj?.name
                    : '',
            value: obj?.id,
            data: obj,
        };
    }
    return newObj;
};
export const handleDownLoadFile = (data) => {
    const { datas, file_name } = data;

    const urlBase64 = 'data:application/octet-stream;base64,' + datas;
    var a = document.createElement('a');
    a.href = urlBase64;
    a.download = file_name;
    a.click();
};

export async function handlePreviewFile(attachmentID, typeFile, id) {
    const data = await downloadFileRequest({
        request_id: +id,
        attachment_ids: [attachmentID],
    });
    const result = data?.data?.result;

    let type = '';
    if (typeFile === 'pdf') {
        type = 'application/pdf';
    } else {
        type = `image/${typeFile}`;
    }
    const base64toBlob = (base64) => {
        const bytes = window.atob(base64);
        let length = bytes.length;
        let out = new Uint8Array(length);

        while (length--) {
            out[length] = bytes.charCodeAt(length);
        }

        return new Blob([out], { type: type });
    };

    if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
        result?.list_file.map((item) => {
            const url = window.URL.createObjectURL(base64toBlob(item?.b64_file));
            const newWindow = window.open(url, '_blank');
            setTimeout(() => (newWindow.document.title = item?.file_name), 500);
        });
    }
}

// input YYYY/MM/DD --> DD/MM/YYYY
export const convertDateToShow = (date) => {
    const dateUtc = moment.utc(date);
    const localDate = moment(dateUtc).local();
    const userInfo = getUserInfoAruze() || {};
    const { format_lang = {} } = userInfo;
    const { date_format = 'DD/MM/YYYY' } = format_lang;
    return moment(localDate).format(date_format);
};
// input DD/MM/YYYY --> YYYY-MM-DD
export const convertDateToSubmit = (date, format = 'DD/MM/YYYY') => {
    const dateformat = moment(date, format).format('YYYY-MM-DD');
    if (dateformat === 'Invalid date') return false;
    return dateformat;
};

export const convertDateToFormat = (date, outputFormat = 'DD/MM/YYYY') => {
  const parsedDate = moment(date); // tự đoán định dạng
  if (!parsedDate.isValid()) return false;
  return parsedDate.format(outputFormat);
};

export const checkDateOver = (date1, date2) => {
    const dateTimeLocal1 = moment.utc(date1).local();
    const overDate = moment(dateTimeLocal1);
    const dateTimeLocal2 = moment.utc(date2).local();
    const diffDate = overDate.diff(dateTimeLocal2, 'minutes');
    return Number(diffDate);
};

export const checkDeadlineOver = (deadline) => {
    const dateTimeLocal = moment.utc(deadline).local().format('YYYY-MM-DD HH:mm:ss');
    const overDate = moment(dateTimeLocal);
    const curDate = moment();
    const diffDate = overDate.diff(curDate, 'minutes');
    return Number(diffDate);
};

export const getAvatarUrl = (data = {}) => {
    // get avatar by data user info
    const { avatar } = data;

    let avt = '';
    //  get login
    const login = getUserLoginForUrl();
    // get token
    const token = getTokenAzure();
    // check empty , null , undefined avatar
    if (_.isEmpty(avatar)) return null;
    // if have data return avatar user
    //     avt =`${avatar}?login=${login}&token=${token}`;
    avt = `${avatar}`;
    return avt;
};

//  validate text
export const checkValidateString = (text) => {
    var format = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/;
    if (format.test(text)) {
        return true;
    }
    // todo next
    return false;
};

export const LoadRocketChatIframe = (tokenRocket) => {
    if (tokenRocket?.authToken) {
        if (document.getElementsByClassName('rc-iframe').length > 0) {
            document.getElementsByClassName('rc-iframe')[0].contentWindow.postMessage(
                {
                    event: 'login-with-token',
                    loginToken: tokenRocket?.authToken,
                },
                `${BASE_URL_ROCKET}`
            );

            setTokenRocket({
                ...tokenRocket,
                isLoggedIn: true,
            });
        }
    }
};

export const actionSaveTemplate = (data, callback) => {
    const payload = {
        data,
        key: 'request.template',
        method: 'save_template',
    };
    commonApi(payload)
        .then((response) => {
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(response?.data?.result?.MESSAGE ?? 'Tạo biểu mẫu thành công');
                callback();
            } else {
                toastFail(response?.data?.result?.MESSAGE ?? 'Tạo biểu mẫu thất bại');
            }
        })
        .catch((error) => {
            toastFail(error?.data?.MESSAGE ?? 'Đã có lỗi xảy ra khi lưu bản mẫu');
        });
};

export const createMarkup = (string) => {
    if (string && typeof string === 'string' && string.length > 500) {
        let stringTmp = string.toString().slice(0, 500) + '...';
        var temp = document.createElement('div');
        temp.innerHTML = stringTmp;
        let all = temp.getElementsByTagName('*');
        let tags = [];
        for (var i = 0, max = all.length; i < max; i++) {
            let tagName = all[i].tagName;
            const indexTags = tags.findIndex((item) => item?.tags == tagName);
            if (indexTags == -1) {
                tags.unshift({
                    tags: tagName,
                    count: 1,
                });
            } else {
                tags[indexTags].count += 1;
            }
        }
        tags &&
            tags.length > 0 &&
            tags.map((item) => {
                if (Math.floor(item?.count % 2) !== 0) {
                    return (stringTmp = concatStringByTags(stringTmp, item?.tags));
                }
            });
        return {
            __html: stringTmp,
        };
    }
    return {
        __html: string,
    };
};

const concatStringByTags = (string, tags) => {
    const tagLowCase = tags.toLowerCase();
    switch (tagLowCase) {
        case 'p':
        case 'strong':
        case 'em':
        case 'li':
        case 'ul':
        case 'p':
        case 'pre':
            return `${string}</${tagLowCase}>`;

        default:
            return string;
    }
};

export const changeDocumentTitle = (title) => {
    const prevTitle = document.title;
    document.title = title;

    return () => {
        document.title = prevTitle;
    };
};

export const convertDataListSelection = (listData = []) => {
    const newData =
        listData?.length > 0
            ? listData?.map((item) => ({
                  id: item.value,
                  value: item.value,
                  label: item.string,
                  data: item,
              }))
            : [];
    return newData;
};

export const isIOS =
    navigator.vendor &&
    navigator.vendor.indexOf('Apple') > -1 &&
    navigator.userAgent &&
    navigator.userAgent.indexOf('CriOS') == -1 &&
    navigator.userAgent.indexOf('FxiOS') == -1;
// /iPad|iPhone|iPod/.test(window.navigator.platform) || window.navigator.platform === 'MacIntel' ? true : false;

export const convertSelectionValue = (obj, noneCode = false) => {
    const newObj = {
        id: obj?.code ?? '',
        label: obj?.name ?? '',
        value: obj?.code ?? '',
    };
    return newObj;
};

const moveItem = (list, keyToMove, newIndex) => {
    const currentIndex = list.findIndex(item => item.key === keyToMove);
    if (currentIndex === -1 || newIndex < 0 || newIndex >= list.length) {
        console.error("Vị trí không hợp lệ hoặc phần tử không tồn tại.");
        return list;
    }

    const [movedItem] = list.splice(currentIndex, 1);

    list.splice(newIndex, 0, movedItem);

    return list;
};

export const getListMenuLeft = async (application) => {
    const login = getUserInfoAruze()?.login;
    const payload = {
        login,
        params: {
            application: application ?? undefined,
        },
    };
    const response = await getUserMenuApi(payload);

    if (response?.data?.result?.RESULT === 'SUCCESS') {
        const res = response?.data?.result?.DATA;
        const newDataSort = moveItem(res, "MAGAZINE_HUB", 1)
        setUserMenu(newDataSort, payload);
        return response?.data?.result?.DATA;
    } else {
        toastFail(response?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách menu');
    }
};

export const handleSplitPathName = (path) => {
    return path.split('/')[2];
};

export const formatPathName = (name) => {
    const n = name.split('-');

    return n.join('_');
};
export const getPropertyByPath = () => {
    const path = window.location.pathname;

    const pathName = handleSplitPathName(path);

    const name = formatPathName(pathName);

    return name;
};

export const handleSetListColumnChecked = (value, name) => {
    const property = name ? name : getPropertyByPath();

    const defaultColumnChecked = getListColumnSelectedDefault();

    const newData = { ...defaultColumnChecked, [property]: value };

    setListColumnSelectedDefault(newData);
};

export const formatDataValueToId = (data = []) => {
    if (data?.length <= 0 || _.isEmpty(data)) return [];
    return data?.map((item) => item?.id);
};

export const handleTransLang = (lang) => {
    i18n.changeLanguage(lang);
    setLanguageStorage(lang);
};

export const handleAssignNewTab = (path) => {
    const link = `${process.env.REDIRECT_URL}${path.slice(1)}`;
    return window.location.assign(link);
};

export function formatDotVN(value, fractionDigits) {
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  const opts = typeof fractionDigits === 'number'
    ? { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }
    : {};
  return new Intl.NumberFormat('vi-VN', opts).format(num);
}

export function formatFileSize(bytes) {
  if (bytes === 0) return '0B';

  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const size = bytes / Math.pow(k, i);

  const formatted = size.toFixed(2);
  return `${formatted}${units[i]}`;
}

export const encodeSpecialChars = (value) => {
  if (typeof value !== 'string') return value;
  return encodeURIComponent(value);
};

export const parseTimeToMinutes = (timeString) => {
    if (!timeString || typeof timeString !== 'string') return 0;

    const cleaned = timeString.replace('h', ':');
    const [hStr = '0', mStr = '0'] = cleaned.split(':');
    const hours = parseInt(hStr, 10) || 0;
    const minutes = parseInt(mStr, 10) || 0;

    return hours * 60 + minutes;
};

export const formatMinutesToTimeString = (totalMinutes) => {
    const mins = Number(totalMinutes);
    if (!Number.isFinite(mins) || mins < 0) return '00h00';

    const hours = Math.floor(mins / 60);
    const minutes = mins % 60;

    const hh = String(hours);
    const mm = String(minutes).padStart(2, '0');

    return `${hh}h${mm}`;
};

export const getPerArtifactTime = (bas_limit_time, number_of_artifacts) => {
    const totalMinutes = parseTimeToMinutes(bas_limit_time);
    const qty = Number(number_of_artifacts) || 0;

    if (qty <= 0) return formatMinutesToTimeString(0);

    const perArtifactMinutes = Math.floor(totalMinutes / qty);

    return formatMinutesToTimeString(perArtifactMinutes);
};

// export const convertPlanningPeriod = (listData = []) =>
//   listData.map((item) => ({
//       id: item.id,
//       value: item.id,
//       label: item.description,
//       data: item,
// }));

// Convert loại KPI
export const convertDirection = (value) => {
  if (!value) return "";

  const map = {
    negative: "Nghịch",
    positive: "Thuận",
    qualitative: "Định tính",
  };

  return map[value] || "";
};

export const addHoursToDateTime = (dateTimeStr, hours = 7) => {
  if (!dateTimeStr) return '';
  
  const [datePart, timePart] = dateTimeStr.split(' ');
  if (!datePart || !timePart) return dateTimeStr;
  
  const [day, month, year] = datePart.split('/');
  const [hour, minute] = timePart.split(':');
  
  const date = new Date(year, month - 1, day, hour, minute);
  date.setHours(date.getHours() + hours);
  
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mi = String(date.getMinutes()).padStart(2, '0');
  
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
};
