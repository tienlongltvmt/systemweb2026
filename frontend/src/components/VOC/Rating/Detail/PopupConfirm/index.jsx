import React, { useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import icons from '@assets/icon';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from "@commons/Button/ButtonContainer";
import { useTranslation } from 'react-i18next';

const PopupConfirm = (props) => {
    const { openDialog, closeDialog, handleRatingDepartment ,listDepartmentRating } = props;
    const classes = useStyles();
    const {t} = useTranslation();
    const handleAction = () => {
        closeDialog();
        handleRatingDepartment();
    };
    const Content = () => {
        const listNotVoting = listDepartmentRating?.filter((r) => r.ignore) ?? [];
        return (
            <Box className={classes.boxDialog}>
               <img src={icons.confirmRating} width={164} height={120}/>
               <Typography className={classes.textDialog}>{t('ban_da_tu_choi_danh_gia')} [ {listNotVoting?.length ?? 0} ] {t('don_vi_ban_co_chac_chan_luu_thong_tin_danh_gia')}</Typography>
            </Box>
        );
    };
    const Action = () => {
        return (
            <Box display="flex" justifyContent="center" gap="8px" padding={' 0 12px 12px 12px'} width={"100%"}>
                <ButtonContainer
                    onClick={closeDialog}
                    style={{ backgroundColor: '#D6D6D6', width: 164, color: '#343434', fontWeight: 500, fontSize: '14px',height:36}}
                    title={t('huy')}
                ></ButtonContainer>
                <ButtonContainer
                    onClick={handleAction}
                    style={{ backgroundColor: '#007FFF', width: 164, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36}}
                    title={t('dong_y')}
                ></ButtonContainer>
            </Box>
        );
    };
    return <CustomizedDialogs open={openDialog} closeDialog={closeDialog} title={t('luu_danh_gia')} content={<Content />} action={<Action />} />;
};

export default PopupConfirm;
