import React, { useEffect, useState } from 'react';
import { Slide, toast, ToastContainer } from 'react-toastify';
import moment from 'moment';
import firebase from '../firebase';
import { Grid, Box } from "@material-ui/core"
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import NotiWarningYellow from '@assets/icon/NotiWarningYellow.svg';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import toastInfoIcon from '@assets/icon/toastInfo.svg';
import toastTickIcon from '@assets/icon/toastTick.svg';
import toastTimeIcon from '@assets/icon/toastTime.svg';
import iconNewMessage from '@assets/icon/newMessage.svg';
import useStyles from './styles';
import * as notiActions from '@actions/notification';
import {useSelector,useDispatch,} from 'react-redux';
import { setNumberListSocket, setUnreadNoti } from "@actions/socket"
import * as chatActions from '@actions/chat';
import { getBubbleChatSession, setBubbleChatSession, removeBubbleSession, getTokenRocket, getAzureUserInfo } from '@commons/storage';
import { listDefaultImpact, listDefaultUrgency } from '@constants/defaultValue';
import { listDefaultDocumentType, listDefaultFundType, convertDateStringToLocal } from '../constants/shared';
import {emojify} from 'react-emojione';
import { typeTask } from '@constants/utils';
import {getAllChannelRocket,getAllDirectRocket} from '@components/Admin/ListChannelChat/actions';
import { icons } from '@assets/index';

export const Msg = ({ payload }) => {
    let history = useHistory();
    const handleDetail = () => {
        history.push({ pathname: `${PATH_ROUTE.detailRequestNew}/${payload.data.res_id}` });
    };
    return (
        <div style={{
            display: 'flex', justifyContent: 'space-between',
            // alignItems:'center',
            width: '100%',
        }} onClick={handleDetail}>
            <div style={{ paddingTop: '15px' }}>
                <img src={NotiWarningYellow} />
            </div>
            <div style={{ marginLeft: 20 }}>
                <p style={{ color: '#B2870B', fontWeight: 700,maxWidth:230,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{payload.notification.title}</p>
                <p style={{ color: '#B2870B', fontWeight: 400,maxWidth:230,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{payload.notification.body}</p>
            </div>
        </div>
    );
};
export const toastNoti = (payload) => {
    return toast.warning(<Msg payload={payload} />, {
        autoClose: 3000,
    });
};
//

export const MsgFail = ({ message }) => {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center', width: '100%',
        }}>
            <div>
                <img src={ErrorIcon} />
            </div>
            <div style={{ marginLeft: 20, wordBreak:'break-word', maxWidth:290 }}>
                <p style={{ color: '#FF0000', fontWeight: 400 }}>{message}</p>
            </div>
        </div>
    );
};

export const toastFail = (massage) => {
    return toast.error(<MsgFail message={massage} />, {
        autoClose: 5000,
    });
};
//

export const MsgSuccess = ({ message }) => {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center', width: '100%',
        }}>
            <div>
                <img src={SuccessIcon} />
            </div>
            <div style={{ marginLeft: 20 }}>
                <p style={{ color: '#1F7D23', fontWeight: 400 }}>{message}</p>
            </div>
        </div>
    );
};
export const NewMessage = ({ message,dataNoti }) => {
    const listChannelsSelected = useSelector(state => state?.chat?.listChannelsSelected);
    const dispatch = useDispatch()
    // const handleChangUnread = (id, status) => {
    //     dispatch(setUnreadNoti(id))
    //     setIsRead(status)
    //   }

    const handleSaveChannelSelected = (data) => {
        dispatch(chatActions?.updateChannelSelectedLocal(data))
        //  const {  } = chatActionCreators;
        // updateChannelSelectedLocal()
        setBubbleChatSession(data)
    }
      const handleShowRocketChat = () => {
          if(dataNoti?.id && dataNoti?.rid){
            const {id,rid,room,isReadStatus} = dataNoti
            // handleChangUnread(id, isReadStatus)
            const listTmp = [...listChannelsSelected]
            const timeShow = new Date().getTime()
            const checkUnique = listTmp.findIndex(item => item?._id === rid);
            if (checkUnique === -1) {
              return handleSaveChannelSelected([...listTmp, {
                _id: rid,
                name: room,
                isHidden: false, showAt: timeShow
              }]);
            } else {
              if (!isTop3TimeStamp(listTmp[checkUnique].showAt, listTmp, listTmp[checkUnique]?.isHidden)) {
                listTmp[checkUnique].showAt = timeShow
                listTmp[checkUnique].isHidden = false
                return handleSaveChannelSelected(listTmp)
              }
            }
          }
      };
      const optionEmojOne = {
        style: {
            width: 20,
            height: 20,
            margin: "3px 0"
        },
    };

    return (
        <Grid container spacing={2} style={{ background: "#FDF1CC", maxWidth: "323px", borderRadius: "5px", padding: "7px" }}
            onClick={()=>handleShowRocketChat()}
        >
            <Grid item xs={2} style={{ display: "flex", justifyContent: "center" }}>
                <img src={iconNewMessage} />
            </Grid>
            <Grid item xs={10}>
                <Box style={{padding: "0 0 10px ", fontSize: "14px",fontWeight: 700 , color: "#B2870B"}}>
                    Bạn có tin nhắn mới
                </Box>
                <Box style={{fontSize: "12px", color: "#B2870B"}}>
                {emojify(message, optionEmojOne)}
                </Box>
            </Grid>
        </Grid>
    );
};

export const NewMessageFromNotify = ({notification}) => {
    const {title,body} = notification;
    const listChannelsSelected = useSelector(state => state?.chat?.listChannelsSelected);

    const [data,setData] = useState({});

    const dispatch = useDispatch();
    // const handleChangUnread = (id, status) => {
    //     dispatch(setUnreadNoti(id))
    //     setIsRead(status)
    //   }

    useEffect(()=>{
      handleGetRoom(title);
    },[title]);
    
    const handleGetRoom =async (data)=>{
        if(data.indexOf("#") != -1){
            // group
            const result = await getAllChannelRocket({
                query: {"name":{"$regex":data.replace("#","")}},
                count: 15,
                offset: 0,
                sort: {"_updatedAt":-1}
    
            });
            if(result && result.length>0){
             const [room] = result;
                setData(room);
            }
        }else{
            //direct
            const result = await getAllDirectRocket({sort: {"_updatedAt":-1}});
            if(result && result.length > 0){
                const find = result.find((e)=> {
                    const {usernames} = e;
                    return usernames.indexOf(data) != -1;
                })
               find && setData(find);
            }

        }
        
    }

    const handleSaveChannelSelected = (data) => {
        dispatch(chatActions?.updateChannelSelectedLocal(data))
        //  const {  } = chatActionCreators;
        // updateChannelSelectedLocal()
        setBubbleChatSession(data)
    }
      const handleShowRocketChat = () => {
          if(data){
            const {_id:rid,fname:room} = data;
            const listTmp = [...listChannelsSelected];
            const timeShow = new Date().getTime();
            const checkUnique = listTmp.findIndex(item => item?._id === rid);
            if (checkUnique === -1) {
              return handleSaveChannelSelected([...listTmp, {
                _id: rid,
                rid,
                name: room,
                isHidden: false, showAt: timeShow
              }]);
            } else {
              if (!isTop3TimeStamp(listTmp[checkUnique].showAt, listTmp, listTmp[checkUnique]?.isHidden)) {
                listTmp[checkUnique].showAt = timeShow;
                listTmp[checkUnique].isHidden = false;
                return handleSaveChannelSelected(listTmp)
              }
            }
          }
      };
      const optionEmojOne = {
        style: {
            width: 20,
            height: 20,
            margin: "3px 0"
        },
    };

    return (
        <Grid container spacing={2} style={{ background: "#FDF1CC", maxWidth: "323px", borderRadius: "5px", padding: "7px" }}
            onClick={()=>handleShowRocketChat()}
        >
            <Grid item xs={2} style={{ display: "flex", justifyContent: "center" }}>
                <img src={iconNewMessage}  style={{width:"100%"}}/>
            </Grid>
            <Grid item xs={10}>
                <Box style={{padding: "0 0 10px ", fontSize: "14px",fontWeight: 700 , color: "#B2870B"}}>
                    Bạn có tin nhắn mới
                </Box>
                <Box style={{fontSize: "12px", color: "#B2870B"}}>
                {/* {emojify(message, optionEmojOne)} */}
                <p style={{ color: '#B2870B', fontWeight: 700 ,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{title}</p>
                <p style={{ color: '#B2870B', fontWeight: 400,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}> {body}</p>
               
                </Box>
            </Grid>
        </Grid>
    );
};

export const toastSuccess = (message) => {
    return toast.success(<MsgSuccess message={message} />, {
        autoClose: 5000,
    });
};
export const toastNewMessage = (params,id) => {
    return params?.message ? toast.info(<NewMessage message={params?.message}
        dataNoti={params} />, {
        autoClose: 2000,
        toastId: params.id,
        transition: Slide
    }): null;
};

export const toastNewMessageFromNotify = (notification) => {
    return  toast.info(
       <NewMessageFromNotify notification={notification}/>
     , {
        autoClose: 3000,
        toastId: notification.title,
        transition: Slide
    })
};


export const isTop3TimeStamp = (value, array, isHidden = false) => {
    if (isHidden) {
        return false
    }
    if (value && Number.isInteger(value) &&
        array && Array.isArray(array) && array.length > 0
    ) {
        const trueData = array.filter(item => Number.isInteger(item?.showAt))
        const topData = trueData.sort((a, b) => {
            return b?.showAt - a?.showAt
        })
        if (topData.length > 2) {
            return value >= topData[2]?.showAt
        } else {
            return true
        }
    }
    return false
};

export const isTop5TimeStamp = (value, array) => {
    if (value && Number.isInteger(value) &&
        array && Array.isArray(array) && array.length > 0
    ) {
        const trueData = array.filter(item => Number.isInteger(item?.showAt))
        const topData = trueData.sort((a, b) => {
            return b?.showAt - a?.showAt
        })
        if (topData.length > 4) {
            return value >= topData[4]?.showAt
            // if(topData.length<8){
            //     return value<=topData[3]?.showAt
            // }else{
            //     return value<=topData[3]?.showAt&&
            //     value>topData[8]?.showAt
            // }
        } else {
            return true
        }
    }
    return false
};

export const validateEmail=(email)=>{
    const re = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());

};

export const removeVietnameseTones = (str) => {
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, 'a');
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, 'e');
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, 'i');
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, 'o');
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, 'u');
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, 'y');
    str = str.replace(/đ/g, 'd');
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, 'A');
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, 'E');
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, 'I');
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, 'O');
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, 'U');
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, 'Y');
    str = str.replace(/Đ/g, 'D');
    // Some system encode vietnamese combining accent as individual utf-8 characters
    // Một vài bộ encode coi các dấu mũ, dấu chữ như một kí tự riêng biệt nên thêm hai dòng này
    str = str.replace(/\u0300|\u0301|\u0303|\u0309|\u0323/g, ''); // ̀ ́ ̃ ̉ ̣  huyền, sắc, ngã, hỏi, nặng
    str = str.replace(/\u02C6|\u0306|\u031B/g, ''); // ˆ ̆ ̛  Â, Ê, Ă, Ơ, Ư
    // Remove extra spaces
    // Bỏ các khoảng trắng liền nhau
    str = str.replace(/ + /g, ' ');
    // Remove punctuations
    // Bỏ dấu câu, kí tự đặc biệt
    str = str.replace(/!|@|%|\^|\*|\(|\)|\+|\=|\<|\>|\?|\/|,|\.|\:|\;|\'|\"|\&|\#|\[|\]|~|\$|`|-|{|}|\||\\/g, '');
    str = str.trim();
    return str;
};

export const convertNameGroup = (stringName) => {
    let removeToneString = removeVietnameseTones(stringName);
    removeToneString = removeToneString.replace(/ /g, '_');
    return removeToneString;
};

export const checkIsImageFile = (file_name) => {
    return false;
    const stringSplit = file_name && file_name.split('.');
    const key = stringSplit[stringSplit.length - 1];
    switch (key) {
        case 'jpeg':
        case 'jpg':
        case 'JPG':
        case 'png':
        case 'PNG':
        case 'svg':
            return true;

        default:
            return false;
    }
};

export const showImageFile = (file_name) => {
    const stringSplit = file_name && file_name.split('.');
    const key = stringSplit[stringSplit.length - 1];
    switch (key) {
        case 'pdf':
            return 'iconPDFActive';

        case 'docs':
        case 'doc':
        case 'docx':
            return 'iconWordActive';

        case 'xlsx':
        case 'xls':
        case 'gsheet':
            return 'iconExcelActive';

        case 'jpeg':
        case 'JGEG':
        case 'png':
        case 'PNG':
        case 'jpg':
        case 'JPG':
        case 'svg':
        case 'SVG':
            return 'iconImage';

        case 'txt':
            return 'iconTxt';

        default:
            return 'folderIcon';
    }
};

export const readThreeDigitNumber = (number, notReadHundred = false) => {
    let stringResult = '';
    const arrTextNumber = ["không ", "một ", 'hai ', 'ba ', 'bốn ', 'năm ', 'sáu ', 'bảy ', 'tám ', 'chín ']
    const numberTwoDigit = Math.floor(number / 10)
    const hundreds = Math.floor(numberTwoDigit / 10)
    const tens = Math.floor(numberTwoDigit % 10)
    const units = Math.floor(number % 10);
    if ((notReadHundred && hundreds > 0) || !notReadHundred) {
        stringResult = arrTextNumber[hundreds] + 'trăm '
    }
    if (tens > 0) {
        if (tens == 1) {
            stringResult = stringResult + 'mười '
        }
        else {
            stringResult = stringResult + arrTextNumber[tens] + 'mươi '
        }
    }
    if (units > 0) {
        if ((tens == 0 && hundreds > 0) ||
            (!notReadHundred && tens == 0 && hundreds == 0)) {
            return stringResult + 'linh ' + arrTextNumber[units]
        }
        if (units == 1 && tens > 0) {
            return stringResult + 'mốt '
        }
        if (units == 5) {
            if (tens != 0 || hundreds != 0) {
                return stringResult + 'lăm '
            }
            if (tens = 0 || hundreds != 0) {
                return stringResult + 'năm '
            }
        } else {
            return stringResult + arrTextNumber[units]
        }
    }
    return stringResult
};

export const readNumberToText = (number) => {
    if (!Number.isInteger(number) || !number) {
        return 'Không đồng'
    }
    let resultText = ''
    const numberThousand = Math.floor(number / 1000)
    const numberMillions = Math.floor(numberThousand / 1000)
    const numberBillions = Math.floor(numberMillions / 1000)
    const numberThousandBillions = Math.floor(numberBillions / 1000)
    const units = Math.floor(number % 1000);
    const thousands = Math.floor(numberThousand % 1000);
    const millions = Math.floor(numberMillions % 1000);
    const billions = Math.floor(numberBillions % 1000);
    const thousandBillions = Math.floor(numberThousandBillions % 1000);
    const millionBillions = Math.floor(numberThousandBillions / 1000);
    if (millionBillions && millionBillions > 0) {
        const hundreds = Math.floor(millionBillions / 100)
        const isNotReadHundred = hundreds > 0 ? false : true
        resultText = readThreeDigitNumber(millionBillions, isNotReadHundred) + 'trệu tỷ '
    }
    if (thousandBillions && thousandBillions > 0) {
        const isNotReadHundred = millionBillions > 0 ? false : true
        resultText = `${resultText}` + readThreeDigitNumber(thousandBillions, isNotReadHundred) + 'nghìn tỷ '
    }
    if (billions && billions > 0) {
        const isNotReadHundred = thousandBillions > 0 ? false : true
        resultText = `${resultText}` + readThreeDigitNumber(billions, isNotReadHundred) + 'tỷ '
    }
    if (millions && millions > 0) {
        const isNotReadHundred = thousandBillions > 0 || billions > 0 ? false : true
        resultText = `${resultText}` + readThreeDigitNumber(millions, isNotReadHundred) + 'triệu '
    }
    if (thousands && thousands > 0) {
        const isNotReadHundred = thousandBillions > 0 || billions > 0 || millions > 0 ? false : true
        resultText = `${resultText}` + readThreeDigitNumber(thousands, isNotReadHundred) + 'nghìn '
    }
    if (units && units > 0) {
        const isNotReadHundred = thousandBillions > 0 || billions > 0 || millions > 0 || thousands > 0 ? false : true
        resultText = `${resultText}` + readThreeDigitNumber(units, isNotReadHundred)
    }
    return capitalizeFirstLetter(`${resultText}` + 'đồng')
}

export const capitalizeFirstLetter = (string) => {
    return string.charAt(0).toUpperCase() + string.slice(1);
}

export const calculateSLA = (initialMinutes) => {
    if (Number.isInteger(initialMinutes) && initialMinutes > 0) {
        const hours = Math.floor(initialMinutes / 60);
        const minutes = Math.floor(initialMinutes % 60);
        return minutes === 0 ? `${hours}h` : `${hours}h${minutes}`;
    }
    return '0h';
};

export const renderModelByKey = (key) => {
    switch (key) {
        case 'service_ids':
            return 'generic.service';

        case 'category_ids':
        case 'type_menu':
            return 'request.category';

        case 'type_ids':
            return 'request.type';

        case 'created_by_ids':
        case 's_user_ids':
        case 'user_ids':
        case 'filter_domain_created_by_id':
        case 'filter_domain_user_id':

            return 'res.users';

        case 'author_department_ids':
        case 'partner_department_ids':
        case 'assign_department_ids':
        case 'filter_processing_department_id':
            return 'hr.department';

        default:
            return false;
    }
};

export const showStatusWithCode = ({code})=>{
    const stateWork = {
        label: 'Chờ phê duyệt',
        color: '#007FFF',
    };
    if(code === 'refuse'){
        stateWork.label = 'Từ chối';
        stateWork.color = '#FD4848';
        return stateWork
    }
   if(code === 'app'){
        stateWork.label = 'Đã phê duyệt';
        stateWork.color = '#6FCF97';
        return stateWork
   }
   return stateWork
}

export const showStatusWork = ({
    started, closed, flag_active, flag_cancel, waiting_done, userLogged,
    user, refuse_done, flag_reject,root_request_id,isParent,created_by_id,type,request_type,draft, completed,
    waiting_approve,approved,hold
}) => {
    const stateWork = {
        label: '',
        color: '',
        border:'',
        colorText:'',
    };
    if (started) {
        if(isParent && userLogged === created_by_id?.id && (type === 'cms' || request_type === 'cms')){
            stateWork.label = 'Bản nháp';
            stateWork.color = '#FFFFFF';
            stateWork.border = '1px solid #828282';
            stateWork.colorText = '#292D32';
            return stateWork;
        }
        if (userLogged == user?.id) {
            stateWork.label = 'Cần tiếp nhận';
            stateWork.color = '#2ED361';
            return stateWork;
        }
        stateWork.label = 'Chờ tiếp nhận';
        stateWork.color = '#007FFF';
        return stateWork;
    } else if (waiting_done) {
        stateWork.label = 'Chờ xác nhận';
        stateWork.color = '#414042';
        return stateWork;
    } else if (refuse_done) {
        stateWork.label = 'Thực hiện lại';
        stateWork.color = '#75A7FB';
        return stateWork;
    } else if (closed) {
        stateWork.label = 'Hoàn thành';
        stateWork.color = '#414042';
        return stateWork;
    } else if (flag_active) {
        stateWork.label = 'Lưu trữ';
        stateWork.color = '#414042';
        return stateWork;

    } 
    else if (flag_reject) {
        stateWork.label = 'Từ chối';
        stateWork.color = '#808285';
        return stateWork;
    }
    else if (flag_cancel) {
        stateWork.label = 'Hủy';
        stateWork.color = '#808285';
        return stateWork;
    }
    else if (draft) {
        stateWork.label = 'Bản nháp';
        stateWork.color = '#292D32';
        stateWork.border = '1px solid #292D32';
        return stateWork;
    }
    else if (completed) {
        stateWork.label = 'Đã hoàn thành';
        stateWork.color = '#414042';
        return stateWork;
    }
    else if (waiting_approve) {
        stateWork.label = 'Chờ phê duyệt';
        stateWork.color = '#007FFF';
        return stateWork;
    }
    else if (approved) {
        stateWork.label = 'Đã duyệt';
        stateWork.color = '#007FFF';
        return stateWork;
    }
    else if (hold) {
        stateWork.label = 'Tạm dừng';
        stateWork.color = '#808285';
        return stateWork;
    }
    stateWork.label = 'Đang thực hiện';
    stateWork.color = '#75A7FB';
    return stateWork;
};

export const showStatusWorkNew = ({
    state
  }) =>{
  const {code,sequence,name,light_mode = {},dark_mode={}} = state || {};
      // code: "started"
      // dark_mode: {label_color_dark_mode: "rgba(255, 194, 20, 1)", bg_color_dark_mode: "", border_color_dark_mode: ""}
      // light_mode: {label_color: "rgba(255, 255, 255, 1)", bg_color: "rgba(247, 194, 69, 1)", border_color: ""}
      // name: "Nháp/Cần tiếp nhận/Chờ tiếp nhận"
      // sequence: "1"
  
      const stateWork = {
          label: name || '',
          color: light_mode.bg_color||'',
          border:light_mode.border_color ||'',
          colorText: light_mode.label_color || '',
      };
      return stateWork;
  
  }

export const showIconImpact = (key) => {
    switch (key) {
        case '1':
            return {
                label: 'Mức độ quan trọng - Thông thường',
                icon: 'normalFlag',
                value: '1'
            };

        case '2':
            return {
                label: 'Mức độ quan trọng - Quan trọng',
                icon: 'importantFlag',
                value: '2'
            };

        case '3':
            return {
                label: 'Mức độ quan trọng - Rất quan trọng',
                icon: 'veyImportantFlag',
                value: '3'
            };
        default:
            break;
    }
};

export const showDefaultImpact = (key) => {
    switch (key) {
        case '1':
            return {
                label: 'Mức độ quan trọng - Thông thường',
                icon: '',
                shortLabel: 'Thông thường',
                value: '1'
            };

        case '2':
            return {
                label: 'Mức độ quan trọng - Quan trọng',
                shortLabel: 'Quan trọng', 
                icon: '',
                value: '2'
            };

        case '3':
            return {
                label: 'Mức độ quan trọng - Rất quan trọng',
                shortLabel: 'Rất quan trọng',
                // icon: 'iconImportant',
                icon: 'shieldRed',
                value: '3'
            };
        default:
            break;
    }
};

export const showDefaultUrgency = (key) => {
    switch (key) {
        case '1':
            return {
                label: 'Mức độ quan trọng - Bình thường',
                icon: '',
                shortLabel: 'Bình thường',
                value: '1'
            };

        case '2':
            return {
                label: 'Mức độ quan trọng - Khẩn cấp',
                shortLabel: 'Khẩn cấp', 
                icon: '',
                value: '2'
            };
        default:
            break;
    }
};

export const showTargetStatus = (key) => {
    switch (key) {
        case '0':
            return {
                label: 'Đang soạn thảo',
                bgr: '#F6F6F6',
                color: '#758598',
                value: '0'
            };

        case '1':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: '1'
            };

        case '2':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: '2'
            };

        case '3':
            return {
                label: 'Hết hiệu lực',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: '3'
            };
        default:
            break;
    }
};


export const showPlanStatus = (key) => {
    switch (key) {
        case 'draft':
            return {
                label: 'Đang soạn thảo',
                bgr: '#F6F6F6',
                color: '#758598',
                value: 'draft'
            };

        case 'wait':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'wait'
            };

        case 'active':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'active'
            };

        case 'inactive':
            return {
                label: 'Hết hiệu lực',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'inactive'
            };

        case 'refuse':
            return {
                label: 'Từ chối',
                bgr: '#FFC3C3',
                color: '#F31212',
                value: 'refuse'
            };

        case 'reject':
            return {
                label: 'Từ chối',
                bgr: '#FFC3C3',
                color: '#F31212',
                value: 'reject'
            };

        case 'cancel':
            return {
                label: 'Hủy',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'cancel'
            };

        case 'sent':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'sent'
            };

        case 'approve':
            return {
                label: 'Đã duyệt',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'approve'
            };

        default:
            break;
    }
};

export const showWorkStatus = (key) => {
    switch (key) {
        case 'draft':
            return {
                label: 'Đang soạn thảo',
                bgr: '#F6F6F6',
                color: '#758598',
                value: 'draft'
            };

        case 'wait':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'wait'
            };

        case 'active':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'active'
            };

        case 'inactive':
            return {
                label: 'Hết hiệu lực',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'inactive'
            };

        case 'refuse':
            return {
                label: 'Từ chối',
                bgr: '#FFC3C3',
                color: '#F31212',
                value: 'refuse'
            };

        case 'reject':
            return {
                label: 'Từ chối',
                bgr: '#FFC3C3',
                color: '#F31212',
                value: 'reject'
            };

        case 'cancel':
            return {
                label: 'Hủy',
                bgr: '#FFEDED',
                color: '#EE0000',
                value: 'cancel'
            };

        case 'sent':
            return {
                label: 'Chờ phê duyệt',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'sent'
            };

        case 'approve':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'approve'
            };

        default:
            break;
    }
};

export const showKpiAsssessmentStatus = (key) => {
    switch (key) {
        case 'draft':
            return {
                label: 'Đang soạn thảo',
                bgr: '#F6F6F6',
                color: '#758598',
                value: 'draft'
            };

        case 'sent':
            return {
                label: 'Chờ đánh giá',
                bgr: '#FFF0E4',
                color: '#EE6300',
                value: 'sent'
            };

        case 'approve':
            return {
                label: 'Hiệu lực',
                bgr: '#C5FFE2',
                color: '#00882D',
                value: 'approve'
            };

        default:
            break;
    }
};

export const showIconUrgency = (key) => { //showIconUrgency chuyển sang dùng UrgencyBadge()
    switch (key) {
        case '1':
            return {
                label: 'Thường',
                icon: 'normalUrgency',
                value: '1'
            };
        case '2':
            return {
                label: 'Rất cao',
                icon: 'veryHighUrgency',
                value: '2'
            };
        case '3':
            return {
                label: 'Thấp',
                icon: 'lowUrgency',
                value: '3'
            };

        case '4':
            return {
                label: 'Cao',
                icon: 'highUrgency',
                value: '4'
            };
        default:
            break;
    }
};

export const newShowIconUrgency = (key) => {
    switch (key) {
        case '1':
            return {
                label: 'Thường',
                icon: 'subtract',
                value: '1'
            };
        case '2':
            return {
                label: 'Rất cao',
                icon: 'doubleArrowUp',
                value: '2'
            };
        case '3':
            return {
                label: 'Thấp',
                icon: 'newArrowDown',
                value: '3'
            };

        case '4':
            return {
                label: 'Cao',
                icon: 'arrowUp',
                value: '4'
            };
        default:
            break;
    }
};

// Reusable urgency badge component
export const UrgencyBadge = ({ code, className = '', style = {}, hideLabel = false }) => {
    const classes = useStyles();
    const urgency = newShowIconUrgency(String(code || ''));
    if (!urgency) return null;
    const variantClass = classes[`urgency${urgency.value}`] || '';

    return (
        <Box className={`${classes.urgencyBadge} ${variantClass} ${className}`} style={style}>
            {urgency.icon && (
                <img src={icons[urgency.icon]} alt={urgency.label || 'urgency'} style={{ width: 16, height: 16 }} />
            )}
            {!hideLabel && <span>{urgency.label || ''}</span>}
        </Box>
    );
};

export const showIconSecurity = (key) => {
    switch (key) {
        case 'security':
            return {
                label: 'Bảo mật',
                icon: 'security',
                value: 'security'
            };
        case 'not_security':
            return {
                label: 'Không bảo mật',
                icon: 'not_security',
                value: 'not_security'
            };
        case '':
            return {
                label: 'Không bảo mật',
                icon: 'not_security',
                value: 'not_security'
            };
        default:
            break;
    }
};

export const renderIconLevel = ({
    impact_id, urgency_id,
}) => {
    const urgencyValue = showIconUrgency(urgency_id);
    const impactValue = showIconImpact(impact_id);
    // if(type==='cms'){
    //     const securityValue = showIconSecurity(security_level);
    //     return [urgencyValue,securityValue,impactValue];
    // }
    return [urgencyValue, impactValue];
};
export const showTypeWork = (key) => {
    let result = {
        label: '',
        value: '',
        icon: ''
    };
    switch (key) {
        case 'task':
            return result = {
                label: 'Công việc',
                value: 'task',
                icon: 'iconCV'
            };

        case 'service_desk':
            return result = {
                label: 'Dịch vụ',
                value: 'service_desk',
                icon: 'iconSV'
            };

        case 'cms':
            return result = {
                label: 'Tờ trình',
                value: 'cms',
                icon: 'iconHS'
            };
        default:
            break;
    }
    return result;
};


export const convertDateTimeByTimezone = (dateString, format = 'DD/MM/YYYY HH:mm:ss') => {
    let result = '';
    if (dateString) {
        var date = new Date(`${dateString}Z`);
        result = moment(date).format(format);
    }
    return result;
};

export const convertDateTimeLocal = (dateString) => {
    let result = '';
    if (dateString) {
        var date = new Date(`${dateString}`);
        result = moment(date).format(format);
    }
    return result;
};

export const replyMessage = (userReceive) => {
    const rocketInfo =getTokenRocket()
    if (userReceive == rocketInfo?.me?.username) {
        return ` đã trả lời bạn`
    }
    return ` đã trả lời ${userReceive}`
}

export const checkTypeFileSend = (type, fileName)=> {
    const name = sliceString(fileName, 15)
    if(type?.indexOf("image/") !== -1) return  `gửi tệp hình ảnh ${name}`
    if(type?.indexOf("video/") !== -1) return  `gửi tệp video ${name}`
    if(type?.indexOf("audio/")!== -1)  return  `gửi tệp âm thanh ${name}`
    if(type?.indexOf("application/pdf") !== -1) return  `gửi tệp pdf ${name}`
    if(type?.indexOf("application/msword") !== -1) return `gửi tệp word ${name}`
    return "đã gửi tệp"
}


export const fileToBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
});

export function sliceString(str, maxCharactor) {
    if (str.length > maxCharactor) {
        return `${str.slice(0, maxCharactor)}...`
    }
    return str
}

export const convertNumberToDate = (dateString, format = 'DD/MM/YYYY HH:mm:ss') => {
    let result = '';
    if (dateString) {
        var date = new Date(dateString).toUTCString();
        result = moment(date).format(format);
    }
    return result;
};

export const textProcessWork = (process) => {
    if (Number(process) && process < 0) {
        return `Quá hạn ${Math.abs(process)}h`;
    }
    if (Number(process) && process > 0) {
        return `Còn ${process}h`;
    }
    return ''
};

export const calculateProcessLeft = (dateString) => {
    const today = new Date().getTime();
    const dateStringLocal = new Date(`${dateString}Z`).getTime();
    const differentSecond = Math.round((dateStringLocal - today) / 1000);
    if (differentSecond < 60) {
        return 'Quá hạn';
    }
    if (differentSecond >= 60 && differentSecond < 3600) {
        const differentMinutes = Math.round(differentSecond / 60);
        return `Còn ${differentMinutes}m`;
    }
    if (differentSecond >= 3600) {
        const differentHours = Math.round(differentSecond / 28800);
        return `Còn ${differentHours}h`;
    }
};

export const convertDatetimeToDate = (dateTime) => {
    let dateTimeLocal = '';
    if (dateTime) {
        dateTimeLocal = convertDateTimeByTimezone(dateTime, 'DD/MM/YYYY');
    }
    return dateTimeLocal;
};

export const convertDatetimeToDateMinutes = (dateTime) => {
    let dateTimeLocal = '';
    if (dateTime) {
        dateTimeLocal = convertDateTimeByTimezone(dateTime, 'DD/MM/YYYY HH:mm');
    }
    return dateTimeLocal;
};

export const isToday = (date) => {
    const today = new Date();
    const compareDate = new Date(`${date}Z`);
    return compareDate.getDate() == today.getDate() &&
        compareDate.getMonth() == today.getMonth() &&
        compareDate.getFullYear() == today.getFullYear();
};

export const isOverDueDate = (date) => {
    const today = new Date().getTime();
    const compareDate = new Date(`${date}Z`).getTime();
    if (today > compareDate) {
        return true;
    }
    return false;
};

export const isOverDate = (date) => { 
    //compare date dd/mm/yyyy
    const dateInput = moment(date, 'DD/MM/YYYY');
    const dateFormat = dateInput.format('YYYY-MM-DD');
    const dateNow = moment(new Date()).format("YYYY-MM-DD");
   return moment(dateFormat).isBefore(dateNow); 
}

export const renderHourAgo = (date) => {
    const today = new Date().getTime();
    const compareDate = new Date(`${date}Z`).getTime();
    const differentSecond = Math.round((today - compareDate) / 1000);
    if (differentSecond < 60) {
        return `${differentSecond} giây trước`;
    }
    if (differentSecond >= 60 && differentSecond < 3600) {
        const differentMinutes = Math.round(differentSecond / 60);
        return `${differentMinutes} phút trước`;
    }
    if (differentSecond >= 3600 && differentSecond < 86400) {
        const differentHours = Math.round(differentSecond / 3600);
        return `${differentHours} giờ trước`;
    }
    if (differentSecond >= 86400 && differentSecond < 604800) {
        const differentHours = Math.round(differentSecond / 86400);
        return `${differentHours} ngày`;
    }
    return convertDateTimeByTimezone(date, 'DD/MM/YY');
};

//rocket chat using 
export const renderDayAgo = (date) => {
    const today = new Date().getTime();
    const compareDate = new Date(`${date}`).getTime();
    const differentSecond = Math.round((today - compareDate) / 1000);
    if (differentSecond < 60) {
        return `${differentSecond} giây`;
    }
    if (differentSecond >= 60 && differentSecond < 3600) {
        const differentMinutes = Math.round(differentSecond / 60);
        return `${differentMinutes} phút`;
    }
    if (differentSecond >= 3600 && differentSecond < 86400) {
        const differentHours = Math.round(differentSecond / 3600);
        return `${differentHours} giờ`;
    }
    if (differentSecond >= 86400 && differentSecond < 604800) {
        const differentHours = Math.round(differentSecond / 86400);
        return `${differentHours} ngày`;
    }
    return convertDateStringToLocal(date);
//     return convertDateTimeLocal(date, 'DD/MM/YY');
};

//
export const replaceEnter = (string) => {
    let newString = string && string.toString() || '';
    if (typeof newString === 'string' && newString.length > 0) {
        newString = newString?.replace(/\n\n\n/g, '\n');
    }
    return newString;
};

// export const currencyFormat = (num) => num.replace(/\D/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// export {
//     configDimension,
//     getFilter,
//     actionChooseHeadCell,
//     toastSuccess,toastFail,toastWarnning
// };
export const check_Integer = (value) => {
    return !isNaN(value) &&
        parseInt(Number(value)) == value &&
        !isNaN(parseInt(value, 10));
};

export const convertFormatMoney = (money) => {
    let newMoney = '0';
    if (check_Integer(money)) {
        newMoney = money
            .toString()
            .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return newMoney;
};

export const convertFormatMoneyDotted = (money) => {
    let newMoney = '0';
    if (check_Integer(money)) {
        newMoney = money
            .toString()
            .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    return newMoney;
};

export const renderButtonApproved = ({
    closed, flag_active, flag_cancel, userLogged, user_id,flag_reject
}) => {
    let listButton = [];
    if (closed) {
        listButton = [
        ];
        return listButton;
    } else if (flag_active) {
        listButton = [
        ];
        return listButton;
    }
    else if (flag_reject) {
        listButton = [
        ];
        return listButton;
    }
    else if (flag_cancel) {
        listButton = [
        ];
        return listButton;
    } else {
        if (user_id == userLogged) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Phê duyệt',
                    key: 'confirmApproved'
                },
                {
                    isDisable: false,
                    title: 'Từ chối',
                    key: 'refuseApproved'
                }
            ];
            return listButton;
        } else {
            listButton = [];
            return listButton;
        }
    }
};

export const renderButton = ({
    started, closed, flag_active, flag_cancel, waiting_done, userLogged, flag_reject,
    flag_validation, flag_workflow, parent_name_request,
    user_id, refuse_done, created_by_id, type, hr_rate_id, quality_of_work, personal_attitude,request_type,
    isHaveChildren,
    isParent,
}) => {
    let listButton = [];
    if (started) {
        if (userLogged == user_id) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Phân công lại',
                    key: 'reassignment'
                },
                {
                    isDisable: false,
                    title: 'Từ chối',
                    key: 'refuse'
                },
                {
                    isDisable: false,
                    title: 'Tiếp nhận',
                    key: 'receive'
                },
                
            ];
            return listButton;
        }
        else if (created_by_id == userLogged) {
            if (type === 'cms' && !parent_name_request
            ) {
                listButton = [
                  
                    {
                        isDisable: false,
                        title: 'Huỷ',
                        key: 'cancel'
                    },
                    {
                        isDisable: false,
                        title: 'Phân công lại',
                        key: 'reassignment'
                    },
                    {
                        isDisable: false,
                        title: 'Gửi hồ sơ',
                        key: 'sendProfile'
                    },
                    {
                        isDisable: false,
                        title: 'Lưu trữ',
                        key: 'save'
                    },
                ];
                return listButton;
            } else {
                listButton = [
                    {
                        isDisable: false,
                        title: 'Huỷ',
                        key: 'cancel'
                    },
                    {
                        isDisable: false,
                        title: 'Phân công lại',
                        key: 'reassignment'
                    },
                ];
                return listButton;
            }
        } else {
            return listButton;
        }
    } else if (waiting_done) {
        if (userLogged == created_by_id) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Từ chối xác nhận',
                    key: 'refuseCompleted'
                },
                {
                    isDisable: false,
                    title: 'Xác nhận hoàn thành',
                    key: 'confirmCompleted'
                },
            ];
            return listButton;
        } else if (userLogged == hr_rate_id) {
            listButton = [
                // {
                //     isDisable: false,
                //     title: 'Mời đánh giá',
                //     key: 'inviteRate'
                // },
                {
                    isDisable: false,
                    title: 'Lưu trữ',
                    key: 'save'
                },
            ];
            return listButton;
        } else {
            return listButton;
        }
    } 
    else if (refuse_done) {
        if (userLogged == user_id) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Trả lại',
                    key: 'back'
                },
           
                {
                    isDisable: false,
                    title: 'Phân công lại',
                    key: 'reassignment'
                },
                {
                    isDisable: false,
                    title: 'Thực hiện',
                    key: 'completed'
                },
            ];
            return listButton;
        } else if (userLogged == created_by_id) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Huỷ',
                    key: 'cancel'
                },
                {
                    isDisable: false,
                    title: 'Phân công lại',
                    key: 'reassignment'
                },
                {
                    isDisable: false,
                    title: 'Lưu trữ',
                    key: 'save'
                },
            ];
            return listButton;
        } else {
            return listButton;
        }
    } else if (closed) {
        if (userLogged == hr_rate_id && (quality_of_work == 0 || personal_attitude == 0) &&(request_type !=='cms' || type !== 'cms')) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Đánh giá',
                    key: 'rating'
                },
                {
                    isDisable: false,
                    title: 'Mời đánh giá',
                    key: 'inviteRate'
                },
            ];
            return listButton;
        } 
        else {
            return listButton;
        }
    }  else if (flag_reject) {
            listButton = [
               
                {
                    isDisable: false,
                    title: 'Huỷ',
                    key: 'cancel'
                },
                {
                    isDisable: false,
                    title: 'Phân công lại',
                    key: 'reassignment'
                },
            ];
        return listButton;
    } 
    else if (flag_cancel) {
        return listButton;
    }
    else {
        if (userLogged == user_id) {
            if (flag_validation) {
                listButton = [
                    {
                        isDisable: false,
                        title: 'Phân công lại',
                        key: 'reassignment'
                    },
                    {
                        isDisable: false,
                        title: 'Trả lại',
                        key: 'back'
                    },
                    {
                        isDisable: false,
                        title: 'Thực hiện',
                        key: 'expertise'
                    }
                ];
                return listButton;
            } else if (flag_workflow) {
                listButton = [
                    {
                        isDisable: false,
                        title: 'Trả lại',
                        key: 'back'
                    },
                    {
                        isDisable: false,
                        title: 'Thực hiện',
                        key: 'completed10'
                    },
                    {
                        isDisable: false,
                        title: 'Phân công lại',
                        key: 'reassignment'
                    }
                ];
                return listButton;
            } else {
                listButton = [
                    {
                        isDisable: false,
                        title: 'Trả lại',
                        key: 'back'
                    },
                    {
                        isDisable: false,
                        title: 'Phân công lại',
                        key: 'reassignment'
                    },
                    {
                        isDisable: false,
                        title: 'Thực hiện',
                        key: 'completed'
                    },
                ];
                return listButton;
            }
        } else if (userLogged == created_by_id) {
            listButton = [
                {
                    isDisable: false,
                    title: 'Huỷ',
                    key: 'cancel'
                },
                {
                    isDisable: false,
                    title: 'Phân công lại',
                    key: 'reassignment'
                },
            ];
            return listButton;
        } else {
            return listButton;
        }
    }
};
export const convertModule = (listSubTask, moduel) => {
    const dataConvert = _.chain(listSubTask)
        .groupBy(moduel)
        .map((value, key) => ({ state: key, groupState: value }))
        .value();
    return dataConvert;
};
export const convertProperty = (dataProperty, type) => {
    let newData = [];
    if (type === 'urgency') {
        dataProperty.map((pp) => {
            newData = newData.concat(listDefaultUrgency.find((urg) => urg.value === pp))
        })
        return newData
    }
    if (type === 'impact') {
        dataProperty.map((pp) => {
            newData = newData.concat(listDefaultImpact.find((imp) => imp.value === pp))
        })
        return newData
    }
    if (type === 'document_type') {
        dataProperty.map((pp) => {
            newData = newData.concat(listDefaultDocumentType.find((imp) => imp.value === pp.id))
        })
        return newData
    }
    if (type === 'fund_type') {
        dataProperty.map((pp) => {
            newData = newData.concat(listDefaultFundType.find((imp) => imp.value === pp.value))
        })
        return newData
    }
} 
export const checkUserCreateCanChangeDeadlineTask = (typeCheck) => {
    const listTaskAccept = typeTask.filter(task => task.value !== 'cms');
    const listTaskAcceptValue = listTaskAccept.map(item => item.value);
    return listTaskAcceptValue.includes(typeCheck);
}

export const parseMoney = (number) =>{
    if(!Number(number)){
    return 0
    }else{
    return `${parseFloat(Number(number)).toLocaleString()}`
    }
}

export const getUserLoginForUrl = () => {
    let login = getAzureUserInfo().login;
    return login?.replaceAll('#', '%23');
}

export const makeId = (length) => {
    var result           = '';
    var characters       = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    var charactersLength = characters.length;
    for ( var i = 0; i < length; i++ ) {
      result += characters.charAt(Math.floor(Math.random() * 
 charactersLength));
   }
   return result;
  }

export const getDeadlineStatus = (deadlineDate, showRemaining = true) => {
    if (!deadlineDate) return '';

    const now = moment();
    const deadline = moment.utc(deadlineDate).local();
    const diffMs = deadline.diff(now);

    // Nếu đã quá hạn
    if (!showRemaining && diffMs < 0) {
        return '[Quá hạn] ';
    }

    // Nếu chưa quá hạn
    if (showRemaining) {
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (diffHours <= 0 && diffMinutes <= 0) {
            return '-';
        }

        return `Còn ${diffHours}h${diffMinutes}`;
    }

    return '';
};


// Trường hợp ngoại lệ khi không dùng prefix
const SPECIAL_MENU_MAP = {
    '/request/config-workflow': ['/request/create-workflow'],
    '/request/lookup': ['/request/detail/'],
    '/request/config-attribute': ['/request/create-attribute'],
    '/request/assign-department-config': ['/request/create-teamlead-kpi-evaluation'],
    '/request/assign-config': ['/request/create-personal-kpi-evaluation'],
    '/request/assign-department-head-config': ['/request/create-department-head-kpi-evaluation'],
    '/request/objective-config': ['/request/objective-view-detail', '/request/create-objective-config'],
    '/request/work-report-list': ['/request/department-report', '/request/personal-report', '/request/department-performance-report', '/request/personal-performance-report'],
    '/request/request-assign-config': ['/request/create-request-assign'],
    '/request/request-kpi-assessment': ['/request/kpi-review'],
    
};

// Active menu
export const matchMenuRoute = (currentPath, basePath) => {
    const normalize = (p) => {
        if (!p || typeof p !== 'string') return '';
        return p.replace(/\/+$/, '');
    };
    currentPath = normalize(currentPath);
    basePath = normalize(basePath);
    if (!currentPath || !basePath) return false;
    if (currentPath === basePath) return true;

    const baseName = basePath.split('/').pop();
    const createPattern = basePath.replace(baseName, `create-${baseName}`);
    // Check ngoại lệ
    const exceptions = SPECIAL_MENU_MAP[basePath];
    if (exceptions?.some((ex) => currentPath.startsWith(ex))) {
        return true;
    }

    return (
        currentPath.startsWith(`${basePath}/`) ||
        currentPath.startsWith(createPattern)
    );
};
