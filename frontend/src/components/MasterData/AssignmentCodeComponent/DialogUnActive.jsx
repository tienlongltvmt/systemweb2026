import ButtonBase from '@components/MasterData/ButtonBase';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { updateAssignmentCode } from '@services/apis/assignCode';
import moment from 'moment';
import React, { useState } from 'react';
import useStyles from './styles';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, CircularProgress } from '@material-ui/core';

const DialogUnActive = (props) => {
    const { selected = [], reset, setSelected } = props;
    const [open, setOpen] = useState(false);
    const [loading, setIsLoading] = useState(false);
    const login = getUserInfoAruze()?.login;

    const onClickSave = () => {
        setIsLoading(true);
        const payload = {
            login: login,
            data: {
                active_to: moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
                active: false,
            },
            ids: selected.map((item) => +item),
        };

        updateAssignmentCode(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result } = data;
                const { MESSAGE = '', RESULT = '' } = result;
                if (RESULT === 'SUCCESS') {
                    toastSuccess(MESSAGE ? MESSAGE : 'Cật nhật mã giao việc thành công');
                    setSelected([]);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Cập nhật mã giao việc thất bại');
                }
            })
            .catch((err) => {
                toastFail(err?.data?.MESSAGE ? err?.data?.MESSAGE : 'Cập nhật mã giao việc thất bại');
                console.error(err);
            })
            .finally(() => {
                setOpen(false);
                setIsLoading(false);
                reset();
            });
    };
    const handleOpen = () => {
        if (selected?.length <= 0) {
            return toastFail('Vui lòng tích chọn mã giao việc');
        }
        setOpen(true);
    };
    const closeDialog = () => {
        setOpen(false);
    };
    return (
        <>
            <ButtonBase title="Hết hiệu lực" onClick={handleOpen} />
            <CustomizedDialogs
                open={open}
                closeDialog={() => closeDialog()}
                title={'Hết hiệu lực'}
                content={
                    !loading ? (
                        <div style={{ padding: '24px 0', minWidth: 400}}>Bạn có muốn bỏ hiệu lực của những mã giao việc đã chọn?</div>
                    ) : (
                        <div
                            style={{ padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 400 }}
                        >
                            <CircularProgress />
                        </div>
                    )
                }
                action={
                    <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'} width="100%">
                        <ButtonContainer
                            onClick={closeDialog}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy"
                        ></ButtonContainer>
                        <ButtonContainer
                            onClick={onClickSave}
                            style={{
                                backgroundColor: '#007FFF',
                                width: 80,
                                color: '#343434',
                                fontWeight: 500,
                                fontSize: '14px',
                                marginLeft: 8,
                                height: 36,
                            }}
                            title="Đồng ý"
                        ></ButtonContainer>
                    </Box>
                }
            />
        </>
    );
};
export default DialogUnActive;
