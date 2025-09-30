// created by vandao on 14/04/2022
import React, { useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useTranslation } from 'react-i18next';
import CommonDialog from '@newCommon/Dialog';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';

const ApprovedNewsDialog = (props) => {
  const classes = useStyles();
  const { typeDialog, openDialog, closeDialog, id,textfieldReason } = props;
  const login = getUserInfoAruze()?.login;
  const ref = useRef();
  const { t } = useTranslation();
  // action completed and close popup project

  const handleApprove = () => {
    const payloadApprove = {
      data: {
        login,
        params: {
          id: id ? +id : false,
        },
      },
      key: 'insider.news',
      method: 'approved_insider_news',
    };

    commonApi(payloadApprove)
      .then((response) => {
        const { data = {} } = response;
        const { result = {} } = data;
        const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

        if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
          toastSuccess(MESSAGE ? MESSAGE : t('phe_duyet_bai_dang_thanh_cong'));
        } else {
          toastFail(MESSAGE ? MESSAGE : t('phe_duyet_bai_dang_thanh_cong'));
        }
      })
      .catch((error) => {
        toastFail(
          error?.result?.MESSAGE ? error.result.MESSAGE : t('loi_khi_phe_duyet_bai_dang')
        );
        console.log(error, '<<<------error');
      })
      .finally(() => {
        closeDialog(true, 'approve');
      });
  };
  return (
    <CommonDialog
      open={openDialog}
      onClose={() => closeDialog()}
      title={'Thông báo'}
      message={t('vui_long_xac_nhan_phe_duyet')}
      icon={icons.alertDialog}
      maxWidth="sm"
      primaryButton={{
        width: '160px',
        text: 'Duyệt',
        variant: 'fill',
        onClick: handleApprove,
        disabled: false
      }}
      secondaryButton={{
        width: '160px',
        text: 'Không duyệt',
        variant: 'outline',
        onClick: () => closeDialog(null, 'refuse'),
        disabled: false
      }}
    >
      <div className={classes.warning}>
        <p className={classes.warningText}>{t('vui_long_xac_nhan_phe_duyet')}</p>
        {textfieldReason()}
      </div>
    </CommonDialog>
    // <DialogActionComponent
    //     typeDialog={typeDialog}
    //     openDialog={openDialog}
    //     closeDialog={closeDialog}
    //     showUpload={false}
    //     handleAction={handleApprove}
    //     isNotSubmit={true}
    //     titleButtonLeft={t('huy')}
    //     titleButtonRight={t('dong_y')}
    //     title={t('phe_duyet')}
    //     ref={ref}
    //     defaultWidthHeight={{ width: 589 }}
    // >
    //     <div className={classes.warning}>
    //         <img src={icons.warningCancel} alt='' />
    //         <Typography className={classes.warningText}>
    //             {t('vui_long_xac_nhan_phe_duyet')}
    //         </Typography>
    //     </div>
    // </DialogActionComponent>
  );
};

export default ApprovedNewsDialog;
