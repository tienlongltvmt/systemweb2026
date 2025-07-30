import React, { useRef, useState } from 'react';
import { Box } from '@material-ui/core';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useForm } from 'react-hook-form';
import { toastFail, toastSuccess } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import TableHistory from './TableHistory';
import { useTranslation } from 'react-i18next';

const ShowHistoryDialog = (props) => {
    const { openDialog, closeDialog , setReload,id } = props;
    const { control } = useForm();
    const {t} = useTranslation();
    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('lich_su_y_kien')}
            content={<TableHistory {...props} control={control} />}
            action={<></>}
        />
    );
};

export default ShowHistoryDialog;
