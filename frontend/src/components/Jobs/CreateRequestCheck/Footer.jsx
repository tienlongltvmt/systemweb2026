import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getUserInfoAruze } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import { actionCommonRequest } from '@services/actions/common';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import useStyles from './styles';

const Footer = (props) => {
    const { id, isEdit, setIsEdit, handleClickSendApprover, dataSubmit , getDataDetail } = props;
    const classes = useStyles();
    const history = useHistory();
    const useInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const handleCreateAdjustmentRequest = () => {
        const payload = {
            data: {
                id: +id,
                params: {},
            },
            key: 'request.tracking.profile',
            method: 'get_detail_request_tracking_profile',
        };
        dispatch(actionCommonRequest(payload));
        history.push(PATH_ROUTE.createRequestCheck);
    };

    const handleCancel = () => {
        if(id){
            setIsEdit(false)
            getDataDetail(id)
            return 
        }
        history.push(PATH_ROUTE.listRequestCheck)
    }

    const isShowButtonEdit = dataSubmit?.status?.code === 'draft' && Number(dataSubmit?.create_uid?.id) === Number(useInfo?.uid)
    return (
        <div className={classes.footer}>
            <Box className={classes.groupButton}>
                {id && !isEdit ? (
                    <>
                        { isShowButtonEdit && (
                            <ButtonOutLine title="Chỉnh sửa" style={styleCustomOutline} onClick={() => setIsEdit(true)} />
                        )}
                    </>
                ) : (
                    <>
                        <ButtonOutLine title="Hủy" style={styleCustomOutline} onClick={handleCancel} />
                        <ButtonContainer title={'Lưu'} style={styleCustom.button} type="submit" />
                    </>
                )}
                {(isShowButtonEdit && !isEdit) || !id ? (
                    <ButtonContainer title={'Gửi Duyệt'} style={styleCustom.button} type="button" onClick={() => handleClickSendApprover()} />
                ) : null}
                {id && dataSubmit?.is_adjustment_request ? (
                    <ButtonContainer
                        title={'Tạo yêu cầu điều chỉnh'}
                        style={styleCustomAdjust.button}
                        type="button"
                        onClick={() => handleCreateAdjustmentRequest()}
                    />
                ) : null}
            </Box>
        </div>
    );
};

export default Footer;

const styleCustomAdjust = {
    button: {
        width: 184,
        background: 'rgb(255, 194, 14)',
        height: 36,
    },
    title: {
        color: '#ffffff',
    },
};

const styleCustom = {
    button: {
        width: 120,
        background: 'rgb(255, 194, 14)',
        height: 36,
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomOutline = {
    padding: '10px 16px !important',
    border: '1px solid #EB5757',
    width: 120,
    height: 36,
    marginLeft: 0,
    color: '#EB5757',
};
