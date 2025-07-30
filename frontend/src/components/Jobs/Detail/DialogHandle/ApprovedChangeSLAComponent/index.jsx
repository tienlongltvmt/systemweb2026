// created by vandao on 24/03/2022
import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { toastFail ,toastSuccess } from '@commons/utils';
import { useTranslation } from 'react-i18next';

const ApprovedChangeSLAComponent = (props) => {
    const classes = useStyles(); 
    const { typeDialog, openDialog, closeDialog ,id ,dataNew, idSLA} = props; 
    const {t} = useTranslation();
    const ref = useRef();
    const userInfoAruze = getUserInfoAruze(); 
    const handleApprovedChangeSLA = () => {
        const payload = {
            data:{
                login: userInfoAruze.login,
                params: {
                    type: 'approve',
                    offer_id: idSLA,
                    reason: false,
                },   
            },    
            key:"request.request",
            method:"action_confirm_offer",
        }
        ref.current.onVisible();
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : t('phe_duyet_sla_thanh_cong'))
            }else{
                toastFail(MESSAGE ? MESSAGE :t('phe_duyet_sla_that_bai'))
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : t('phe_duyet_sla_that_bai'))
        })
        .finally(()=>{
            closeDialog(true)
        })
    };

    return (
        <DialogActionComponent
            ref={ref}
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={false}
            handleAction={handleApprovedChangeSLA}
            isNotSubmit={true}
            titleButtonLeft={t('huy')}
            titleButtonRight={t('dong_y')}
            title={t('phe_duyet_sla')}
        >
            <div className={classes.warning}>
                <img src={icons.warningCancel} alt="" />
                <Typography className={classes.warningText}>{t('ban_co_chac_muon_phe_duyet_sla_khong')}</Typography>
            </div>
        </DialogActionComponent>
    )
}

export default ApprovedChangeSLAComponent; 