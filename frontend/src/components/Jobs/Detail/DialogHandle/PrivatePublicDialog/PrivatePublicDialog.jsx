import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import { getUserInfoAruze } from "@commons/storage";
import { toastFail, toastSuccess } from "@commons/utils";
import { Box, Typography } from "@material-ui/core";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import React from "react";
import useStyles from './styles';

const PrivatePublicDialog = props => {
    const { open, setOpen, title, isPrivate, closeDialog, id } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const Content = () => {
        return <>
            {isPrivate ? <Typography>Bạn có muốn công khai công việc này không ?</Typography> : <Typography>Bạn có muốn bỏ công khai công việc này không ?</Typography>}
        </>
    }

    const handCancel = () => {
        setOpen(false)
    }

    const handSave = () => {
        //Call api
        const param = {
            login: userInfo.login,
            id: id,
            params: {}
        }
        const api = isPrivate ? '/v2/common/request.request/action_un_private' : '/v2/common/request.request/action_make_private'
        axiosBodyToAPI('POST', `${API_END_POINT}${api}`, param)
            .then(res => {
                const { status, data } = res;
                if (data && data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(data?.result?.MESSAGE || "Cập nhật thành công");
                } else {
                    toastFail(data?.result?.MESSAGE || "Đã có lỗi xảy ra khi cật nhật công việc private");
                }
            })
            .catch(err => {
                toastFail("Đã có lỗi xảy ra khi cật nhật công việc private")
            })
            .finally(() => {
                closeDialog(true);
            })
    }

    const Action = () => {
        return <Box display='flex' justifyContent='flex-end'>
            <ButtonContainer
                onClick={handCancel}
                style={{ backgroundColor: '#D6D6D6', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                title='Hủy'></ButtonContainer>
            <ButtonContainer
                onClick={handSave}
                style={{ backgroundColor: '#007FFF', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginLeft: 8 }}
                title='Đồng ý'></ButtonContainer>

        </Box>
    }

    return <>
        <CustomizedDialogs
            open={open}
            setOpen={setOpen}
            title={title}
            content={<Content />}
            action={<Action />} />
    </>
}

export default PrivatePublicDialog;