// created by vandao on 14/04/2022
import React, { useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';
import CommonDialog from '@newCommon/Dialog';

const SendApprovedNewsDialog = (props) => {
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, id, dataForm, setIsLoading } = props;
    const login = getUserInfoAruze()?.login;
    const history = useHistory();
    const ref = useRef();
    const { t } = useTranslation();
    // action completed and close popup project
    const handleCreateNews = () => {
        setIsLoading(true);
        if (id) return onSendApprove(id);
        const payload = {
            data: {
                login,
                params: {
                    data: {
                        ...dataForm,
                        kind_of_news_id: dataForm?.kind_of_news
                            ? +dataForm?.kind_of_news?.id
                            : null,
                    },
                },
            },
            key: 'insider.news',
            method: 'create_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = '', RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    return onSendApprove(DATA);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('tao_moi_bai_dang_khong_thanh_cong'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_tao_moi_bai_dang')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {});
    };

    const onSendApprove = (id) => {
        const payloadSendApprove = {
            data: {
                login,
                params: {
                    id: id ? +id : false,
                },
            },
            key: 'insider.news',
            method: 'send_insider_news',
        };

        commonApi(payloadSendApprove)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    toastSuccess(MESSAGE ? MESSAGE : t('gui_phe_duyet_bai_dang_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('gui_phe_duyet_bai_dang_khong_thanh_cong'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE ? error.result.MESSAGE : t('loi_khi_gui_phe_duyet')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                closeDialog(true);
                history.push(`${PATH_ROUTE.viewNews}/${+id}`);
            });
    };
    return (
        <CommonDialog
        open={openDialog}
        onClose={closeDialog}
        title={'Thông báo'}
        message={t('gui_duyet_bai_dang')}
        icon={icons.alertDialog}
        maxWidth="xs"
        primaryButton={{
            text: t('dong_y'),
            variant: 'fill',
            onClick: handleCreateNews,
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
            <Typography className={classes.warningText}>Bạn có chắc chắn muốn gửi duyệt
            bài đăng không?</Typography>
        </div>
    </CommonDialog>
        // <DialogActionComponent
        //     typeDialog={typeDialog}
        //     openDialog={openDialog}
        //     closeDialog={closeDialog}
        //     showUpload={false}
        //     handleAction={handleCreateNews}
        //     isNotSubmit={true}
        //     titleButtonLeft={t('huy')}
        //     titleButtonRight={t('dong_y')}
        //     title={t('gui_duyet_bai_dang')}
        //     ref={ref}
        //     defaultWidthHeight={{ width: 589 }}
        // >
        //     <div className={classes.warning}>
        //         <img src={icons.warningCancel} alt='' />
        //         <Typography className={classes.warningText}>
        //             {t('ban_co_chac_chan_gui_duyet_bai_dang')}
        //         </Typography>
        //     </div>
        // </DialogActionComponent>
    );
};

export default SendApprovedNewsDialog;
