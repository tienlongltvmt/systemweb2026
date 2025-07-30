import ButtonBase from '@components/MasterData/ButtonBase';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import React, { useState } from 'react';
import useStyles from './styles';
import { updateActiveWorkflowApi } from '@services/apis/workflow';
import { commonApi } from '@services/apis/common';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box, CircularProgress } from '@material-ui/core';

const DiaLogActive = (props) => {
    const classes = useStyles()
    const { selected = [] ,reset , setSelected} = props;
    const [open, setOpen] = useState(false);
    const [loading, setIsLoading] = useState(false);
    const login = getUserInfoAruze()?.login;

    const onClickSave = () => {
        setIsLoading(true);
        const payload = {
           data:{
            login: login,
            params:{
                data:{
                    active: true,
                },
                ids: selected.map((item) => +item),
            },
           },
           key:'project.management',
           method:'update_project',
        };

        commonApi(payload)
            .then((response) => {
                const { data = { } } = response;
                const { result } = data;
                const { MESSAGE = "",RESULT = ""} = result
                if(RESULT === 'SUCCESS'){
                    toastSuccess(MESSAGE ? MESSAGE :'Cật nhật dự án thành công')
                    setSelected([])
                }else{
                    toastFail(MESSAGE ? MESSAGE : 'Cập nhật dự án thất bại')
                }
            })
            .catch((err) => {
                toastFail(err?.data?.MESSAGE ? err?.data?.MESSAGE : 'Cập nhật dự án thất bại')
                console.error(err);
            })
            .finally(() => {
                setOpen(false);
                setIsLoading(false);
                reset();
            });
    };
    const handleOpen = () => {
        if(selected?.length <= 0) {
            return toastFail('Vui lòng tích chọn dự án')
        }
        setOpen(true)
    }
    const closeDialog = () => {
        setOpen(false);
    };
    return (
        <>
            <ButtonBase
                title="Mở hiệu lực"
                onClick={handleOpen}
            />
           <CustomizedDialogs
                open={open}
                closeDialog={() => closeDialog()}
                title={'Mở hiệu lực'}
                content={
                    !loading ? (
                        <div style={{ padding: '24px 0', minWidth: 400}}>  Bạn có thực sự muốn mở hiệu lực những dự án đã chọn ?</div>
                    ) : (
                        <div
                            style={{ padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 400 }}
                        >
                            <CircularProgress />
                        </div>
                    )
                }
                action={
                    <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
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
export default DiaLogActive;
