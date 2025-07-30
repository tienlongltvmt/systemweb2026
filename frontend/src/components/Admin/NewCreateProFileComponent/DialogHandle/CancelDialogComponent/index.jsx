// created by vandao on 24/03/2022
import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';

const CancelDialogComponent = (props) => {
    const classes = useStyles(); 
    const { typeDialog, openDialog, closeDialog ,id ,processWork} = props; 
    const dispatch = useDispatch(); 
    const workStatus = useSelector((state) => state.work.status); 
    const userInfoAruze = getUserInfoAruze(); 
    const handleCancelWork = () => {
        const { workCancel } = workActions; 
        const payload = {
            login: userInfoAruze.login,
            request_id: +id,
        };
        dispatch(workCancel(payload));
    };
    const ref = useRef();
    // action close popup
    useEffect(() => {
        if (workStatus.isWorkCancel) return ref.current.onVisible(); 
    }, [workStatus]);

    const renderTitle = () =>{
        switch(processWork?.type){
            case 'cms':
            return 'hồ sơ'
            case 'task':
            return 'công việc'
            case 'service_desk':
            return 'dịch vụ hỗ trợ'
            default:
            return
        }
    }
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleCancelWork}
            isNotSubmit={true}
            titleButtonLeft="Từ chối"
            titleButtonRight="Đồng ý"
            title={`Hủy ${renderTitle()}`}
            ref={ref}
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Bạn đang thực hiện hủy {renderTitle()}. Thận trọng!</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default CancelDialogComponent; 