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
import CommonDialog from '@newCommon/Dialog';

const ShowHistoryDialog = (props) => {
    const { openDialog, closeDialog, setReload, id } = props;
    const { control } = useForm();
    const { t } = useTranslation();
    return (
        <CommonDialog
            maxWidth='md'
            open={openDialog}
            onClose={closeDialog}
            nameDialog={t('lich_su_y_kien')}
            paddingTitle='40.5px 44px 16px 44px'
            contentPadding='0 44px 32px 44px'
            title=''
        >
            <TableHistory {...props} control={control} />
        </CommonDialog>
    );
};

export default ShowHistoryDialog;
