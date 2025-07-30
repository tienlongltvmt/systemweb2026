import React, { useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import icons from '@assets/icon';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from "@commons/Button/ButtonContainer";
import { useTranslation } from 'react-i18next';

const PopupWarningError = (props) => {
    const { openDialog, closeDialog ,listDepartmentRating } = props;
    const classes = useStyles();
    const {t} = useTranslation();
    const handleAction = () => {
        closeDialog();
    };
    const Content = () => {
        const errors = listDepartmentRating?.filter((r) => {
            if(r?.error || (r?.field_error && Object.keys(r?.field_error)?.length > 0)){
                return r
            }
        }) ?? [];
        return (
            <Box className={classes.boxDialog}>
               <img src={icons.warningCancel} width={164} height={120} style={{alignSelf:'center'}}/>
               <Typography className={classes.textDialog}>{t('ban_can_hoan_thien_danh_gia_cac_phong_ban_sau')}</Typography>
               <div className={classes.list}>
                    {
                        errors?.length > 0 && errors.map((item) => {
                            return(
                                <Typography className={classes.text}>{item?.target_department_id?.complete_name_org_4}</Typography>
                            )
                        })
                    }
               </div>
            </Box>
        );
    };
    const Action = () => {
        return (
            <Box display="flex" justifyContent="center" gap="8px" padding={' 0 12px 12px 12px'} width={"100%"}>
                <ButtonContainer
                    onClick={handleAction}
                    style={{ backgroundColor: '#007FFF', width: 164, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36}}
                    title={t('dong_y')}
                ></ButtonContainer>
            </Box>
        );
    };
    return <CustomizedDialogs open={openDialog} closeDialog={closeDialog} title={t('thong_bao')} content={<Content />} action={<Action />} />;
};

export default PopupWarningError;
