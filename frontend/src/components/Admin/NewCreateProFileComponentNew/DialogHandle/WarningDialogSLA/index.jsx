// created by vandao on 12/05/2022
import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';

const WarningDialogSLA = (props) => {
    const classes = useStyles(); 
    const { typeDialog, openDialog, closeDialog ,id ,dataNew} = props; 
    const workStatus = useSelector((state) => state.work.status); 
    const handleCancelWork = () => {
        closeDialog('adjust_sla')
    };
    const ref = useRef();
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleCancelWork}
            isNotSubmit={true}
            titleButtonRight="Đồng ý"
            title={`Tiếp nhận công việc`}
            ref={ref}
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Công việc hiện tại chưa có Deadline. Vui lòng nhập Deadline cho công việc trước khi tiếp nhận!</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default WarningDialogSLA; 