// created by vandao on 12/05/2022
import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';

const NotiSuccessSendRequest = (props) => {
    const classes = useStyles(); 
    const { typeDialog, closeDialog, openDialog ,id ,dataNew} = props; 

    const handleCancelWork = () => {
        closeDialog()
    };
    const ref = useRef();
 
    return (
        <div className={classes.rootNotiDialog}>
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleCancelWork}
            isNotSubmit={true}
            titleButtonRight="Đồng ý"
            title={`Chú ý`}
            btnLeft={false}
            ref={ref}
            // isNoti={true}
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Chức năng nhiệm vụ chưa có Luồng quy trình. Bạn vui lòng tạo công việc chi tiết gửi đến các Phòng/Ban liên quan hồ sơ trình!</Typography>
            </div>
        </DialogActionComponent>
        </div>
    )
}

export default NotiSuccessSendRequest; 