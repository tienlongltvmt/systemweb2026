// created by vandao on 24/03/2022
import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail ,toastSuccess } from '@commons/utils';

const ApprovedChangeSLAComponent = (props) => {
    const classes = useStyles(); 
    const { typeDialog, openDialog, closeDialog ,id ,dataNew, idSLA} = props; 
    const userInfoAruze = getUserInfoAruze(); 
    const handleApprovedChangeSLA = () => {
        const payload = {
            data:{
                login: userInfoAruze.login,
                params: {
                    type: 'approve',
                    offer_id: idSLA,
                    reason: false,
                },   
            },    
            key:"request.request",
            method:"action_confirm_offer",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : `Phê duyệt SLA thành công`)
            }else{
                toastFail(MESSAGE ? MESSAGE :`Phê duyệt SLA thất bại`)
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Phê duyệt thất bại`)
        })
        .finally(()=>{
            closeDialog(true)
        })
    };

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleApprovedChangeSLA}
            isNotSubmit={true}
            titleButtonLeft="Hủy"
            titleButtonRight="Đồng ý"
            title="Phê duyệt SLA"
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Bạn có chắc muốn phê duyệt SLA không?</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default ApprovedChangeSLAComponent; 