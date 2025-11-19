import icons from '@assets/icon';
import ButtonBase from '@components/MasterData/ButtonBase';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import { updateAssignmentCode } from '@services/apis/assignCode';
import moment from 'moment';
import React, { useState } from 'react';
import useStyles from './styles';
import { updateActiveWorkflowApi } from '@services/apis/workflow';

const DialogUnActive = (props) => {
    const classes = useStyles()
    const { selected = [] ,reset ,setSelected} = props;
    const [open, setOpen] = useState(false);
    const [loading, setIsLoading] = useState(false);
    const login = getUserInfoAruze()?.login;

    const onClickSave = () => {
        setIsLoading(true);
        const payload = {
            login: login,
            values: {
                active: false,
            },
            ids: selected.map((item) => +item),
        };

        updateActiveWorkflowApi(payload)
            .then((response) => {
                const { data = { } } = response;
                const { result } = data;
                const { MESSAGE = "",RESULT = ""} = result
                if(RESULT === 'SUCCESS'){
                    toastSuccess(MESSAGE ? MESSAGE :'Cật nhật Luồng quy trình thành công')
                    setSelected([])
                }else{
                    toastFail(MESSAGE ? MESSAGE : 'Cập nhật Luồng quy trình thất bại')
                }
            })
            .catch((err) => {
                toastFail(err?.data?.MESSAGE ? err?.data?.MESSAGE : 'Cập nhật Luồng quy trình thất bại')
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
            return toastFail('Vui lòng tích chọn Luồng quy trình')
        }
        setOpen(true)
    }
    return (
        <>
            <ButtonBase
                title="Hết hiệu lực"
                onClick={handleOpen}
            />
            <DiaLogHelper
                loading={loading}
                visible={open}
                closed={() => setOpen(false)}
                title={'Hết hiệu lực'}
                content={
                    <div style={{ padding: '24px 0' }}>
                        Bạn có muốn bỏ hiệu lực của những Luồng quy trình đã chọn?
                    </div>
                }
                footer={
                    <div className={classes.footer} style={{ marginTop: 24 }}>
                        <ButtonOutLine
                            title="Hủy bỏ"
                            styleCustom={styleCustomOutline}
                            onClick={() => setOpen(false)}
                        />
                        <ButtonAccept
                            title="Đồng ý"
                            styleCustom={styleCustom}
                            onClick={onClickSave}
                        />
                    </div>
                }
                width="514px"
                height="316px"
                loadingNode={loading}
            />
        </>
    );
};
export default DialogUnActive;

const styleCustom = {
    button: {
        background: 'rgb(247, 194, 69)',
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomOutline = {
    button: {
        paddingRight: 4,
    },
};