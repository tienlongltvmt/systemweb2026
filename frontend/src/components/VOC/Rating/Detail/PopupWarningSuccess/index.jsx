import React, { useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import icons from '@assets/icon';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { t } from 'i18next';

const PopupWarningSuccess = (props) => {
    const { openDialog, closeDialog, listIncompleteAssessment } = props;
    const classes = useStyles();
    const handleAction = () => {
        closeDialog();
    };
    const Content = () => {
        return (
            <Box className={classes.boxDialog}>
                <img src={icons.Success} width={164} height={164} style={{ alignSelf: 'center' }} />
                <Typography className={classes.textDialog}>
                    {t('ban_da_thuc_hien_thanh_cong_mot_phan')}
                </Typography>
                <Typography className={classes.textDialog}>
                    {t('con_cac_don_vi_chua_duoc_danh_gia_hay_quay_lai_hoan_thien_som')}
                </Typography>
                <div className={classes.list}>
                    {listIncompleteAssessment?.length > 0 &&
                        listIncompleteAssessment.map((item) => {
                            return (
                                <Typography className={classes.text}>
                                    {item?.target_department_id?.complete_name_org_4}
                                </Typography>
                            );
                        })}
                </div>
            </Box>
        );
    };
    const Action = () => {
        return (
            <Box
                display='flex'
                justifyContent='center'
                gap='8px'
                padding={' 0 12px 12px 12px'}
                width={'100%'}
            >
                <ButtonContainer
                    onClick={handleAction}
                    style={{
                        backgroundColor: '#007FFF',
                        width: 164,
                        color: '#343434',
                        fontWeight: 500,
                        fontSize: '14px',
                        marginLeft: 8,
                        height: 36,
                    }}
                    title='Đồng ý'
                ></ButtonContainer>
            </Box>
        );
    };
    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('thong_bao')}
            content={<Content />}
            action={<Action />}
        />
    );
};

export default PopupWarningSuccess;
