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

const DialogNews = (props) => {
    const { typeDialog, openDialog, closeDialog, param } = props;
    const { t } = useTranslation();
    const userInfoAruze = getUserInfoAruze();
    // ref
    const ref = useRef();
    const handleActionNews = async () => {
        const payload = {
            data: {
                login: userInfoAruze.login,
                params: {
                    ...param,
                },
            },
            key: 'insider.news',
            method: checkShowMethod(typeDialog),
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { MESSAGE } = result;
                if (response.status === 200 && result.RESULT === 'SUCCESS') {
                    toastSuccess(
                        MESSAGE ? MESSAGE : handleMessage(typeDialog) + ' ' + t('thanh_cong')
                    );
                    closeDialog(true);
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : handleMessage(typeDialog) + ' ' + t('khong_thanh_cong')
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : `${t('da_co_loi_xay_ra_khi')} ${handleMessage(typeDialog)}`
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                ref.current.onVisible();
            });
    };

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleActionNews}
            isNotSubmit={true}
            titleButtonLeft={t('huy')}
            titleButtonRight={t('dong_y')}
            title={checkShowTitlePopup(typeDialog)}
            ref={ref}
        >
            <div className='warning'>
                <img src={icons.warningCancel} alt='' />
                <Typography className='warningText'>{checkShowContentPopup(typeDialog)}</Typography>
            </div>
        </DialogActionComponent>
    );
};

export default DialogNews;
