// created by vandao on 24/03/2022
import React, { useEffect, useRef ,forwardRef} from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { useDispatch } from 'react-redux';
import * as workActions from '@actions/work'; 

const ConfirmRefuseSLAComponent = (props,ref) => {
    const classes = useStyles(); 
    const { typeDialog, closeDialog ,id , dataReason} = props; 
    const [openDialog,setOpenDialog] = React.useState(false);
    const [dataSubmit,setDataSubmit] = React.useState();
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch()

    const ConfirmRefuseSLAComponent = () => {
        const { rejectWorkAction } = workActions; 
                    const payload = {
                        login: userInfoAruze?.login,
                        request_id: id
                    };
        dispatch(rejectWorkAction({ ...payload, reason: dataSubmit.reason }));
    };

    const onVisible = () => {
        setOpenDialog( current => !current)
    }
    const getDataSubmit = ({data}) => {
        setDataSubmit(data)
    }
    React.useImperativeHandle(
        ref,
        () => ({
          onVisible,
          getDataSubmit
        }),
        []
    );
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={onVisible}
            showUpload={false}
            handleAction={ConfirmRefuseSLAComponent}
            isNotSubmit={true}
            titleButtonLeft="Hủy"
            titleButtonRight="Đồng ý"
            title="Từ chối công việc"
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>Có 1 đề xuất điều chỉnh deadline chưa được xử lý. Bạn có chắc chắn muốn từ chối công việc?</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default forwardRef(ConfirmRefuseSLAComponent); 