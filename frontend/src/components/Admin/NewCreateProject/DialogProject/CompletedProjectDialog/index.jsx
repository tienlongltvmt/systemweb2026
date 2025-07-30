// created by vandao on 14/04/2022
import React, { useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail ,toastSuccess } from '@commons/utils';

const CompletedProjectDialog = (props) => {
    const classes = useStyles(); 
    const { typeDialog, openDialog, closeDialog ,id} = props; 
    const login = getUserInfoAruze()?.login; 
    const ref = useRef();
    // action completed and close popup project
    const handleCompletedProject = () => {
        const payload = {
            data:{
                login,
                ids:id
            },
            key:"bas.project.management",
            method:"action_completed",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : `Hoàn thành dự án thành công`)
            }else{
                toastFail(MESSAGE ? MESSAGE :`Hoàn thành dự án thất bại`)
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Hoàn thành dự án thất bại`)
        })
        .finally(()=>{
            closeDialog(true)
        })
    }
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleCompletedProject}
            isNotSubmit={true}
            titleButtonLeft="Hủy"
            titleButtonRight="Đồng ý"
            title={`Xác nhận hoàn thành`}
            ref={ref}
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Bạn đang thực hiện hoàn thành dự án. Vui lòng xác nhận hành động!</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default CompletedProjectDialog; 