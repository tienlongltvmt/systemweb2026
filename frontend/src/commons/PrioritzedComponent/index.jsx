import React, { useEffect, useState } from 'react';
import StarBorderIcon from '@material-ui/icons/StarBorder';
import StarIcon from '@material-ui/icons/Star';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { updateProfileApi } from '@services/apis/work';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import starPrimaryUnChecked from '@assets/icon/starPrimaryUnChecked.svg';
import starPrimaryChecked from '@assets/icon/starPrimaryChecked.svg';

const PrioritizedComponent = (props) => {
    const { is_priority = false, id , code = '', keyRequest = 'request.request', method ='pin_request_request',request_id } = props;

    const userInfo = getUserInfoAruze();
    const [status, setStatus] = useState(is_priority);
    const [isAction, setIsAction] = useState(null);

    const handleClick = () => {
        setStatus(!status);

        setIsAction(true);
    };

    useEffect(() => {
        if (!isAction) return;

        const timeOutId = setTimeout(() => {
            handleActionChangePriority(status);
        }, 700);
        return () => clearTimeout(timeOutId);
    }, [status, isAction]);
    const handleActionChangePriority = async (data) => {
        const payload = {
        data:{  login: userInfo.login,
            id: request_id ? +request_id :+id,
            params: { is_priority: data },
        },
        key:keyRequest,
        method,
        };
        const res = await commonApi(payload);
        
        if(res?.data?.result?.RESULT !== 'SUCCESS'){
            setIsAction(false)
            setStatus(!status)
            toastFail(res?.data?.result?.MESSAGE ?? `Chuyển trạng thái ưu tiên cho công việc ${code} không thành công`)
        }
    };
    return (
        <span onClick={() => handleClick()} style={{
          cursor:'pointer',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
            {!status ? (
                <img src={icons.starPrimaryUnChecked} alt="starPrimaryUnChecked"/>
            ) : (
                <img src={icons.starPrimaryChecked} alt="starPrimaryChecked"/>
            )}
        </span>
    );
};

export default PrioritizedComponent;

const style = {
    starBorder: { width: 24, height: 24 },
    startIcon: { color: '#4D8FC7', width: 24, height: 24 },
};
