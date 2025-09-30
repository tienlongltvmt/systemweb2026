// created by vandao on 24/03/2022
import React, { useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import './styles.scss';
import {
    checkShowTitlePopup,
    checkShowContentPopup,
    checkShowMethod,
    handleMessage,
} from '@components/News/ListNewsComponent/contants';
import { useTranslation } from 'react-i18next';
import CommonDialog from '@newCommon/Dialog';

const DialogNews = (props) => {
    const { typeDialog, openDialog, closeDialog, param, handleActionNews } = props;
    const { t } = useTranslation();
    const userInfoAruze = getUserInfoAruze();
    // ref
    const ref = useRef();

    return (
        <CommonDialog
            open={openDialog}
            onClose={closeDialog}
            title={'Thông báo'}
            message={checkShowContentPopup(typeDialog)}
            icon={icons.alertDialog}
            maxWidth="xs"
            primaryButton={{
                text: t('dong_y'),
                variant: 'fill',
                onClick: () => handleActionNews(ref, typeDialog),
                disabled: false
            }}
            secondaryButton={{
                text: t('huy'),
                variant: 'outline',
                onClick: closeDialog,
                disabled: false
            }}
        >
            <div className='warning'>
                <Typography className='warningText'>{checkShowContentPopup(typeDialog)}</Typography>
            </div>
        </CommonDialog>
    );
};

export default DialogNews;
