import { Box, CircularProgress, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import React, { memo, useEffect, useState } from 'react';
import useStyles from './styles';
import { convertDateStringToLocal } from '@constants/shared';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';
import { apiGetRequestGeneralInfo } from '@services/apis/work';
import { useParams } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';

const InfomationForView = (props) => {
    const { dataSource, setDataSource } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    const { login } = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const getRequestGeneralInfo = async () => {
        setLoading(true);
        const res = await apiGetRequestGeneralInfo({
            login,
            id,
            org_level: 4,
            type: '',
        });
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource((pre) => ({ ...pre, ...res?.data?.result?.DATA }));
            setLoading(false);
        } else {
            toastFail('lấy thông tin chi tiết thất bại');
            setLoading(false);
        }
    };
    useEffect(() => {
        if (id) {
            getRequestGeneralInfo();
        }
    }, [id]);

    if (loading)
        return (
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: 150,
                }}
            >
                <CircularProgress />
            </div>
        );
    return (
        <Box className={classes.root}>
            <Grid container spacing={1}>
                <Grid item md={12} xs={12}>
                    <Box className={classes.boxContainerRow}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>Nhóm chức năng:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.service_id?.name || false}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('chu_de')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.request_type?.name || false}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('loai_cong_viec')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.category_id?.name || false}
                            </p>
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={12} xs={12}>
                    <Box className={classes.boxContainerRow}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>Loại hồ sơ:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.category_id?.name || ''}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                {t('phong_ban_yeu_cau')}:
                            </Typography>
                            <p className={classes.valueItem}>
                                {dataSource &&
                                    dataSource?.author_department_id &&
                                    dataSource?.author_department_id?.name}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                {t('nguoi_yeu_cau')}:
                            </Typography>
                            <p className={classes.valueItem}>
                                {dataSource &&
                                    dataSource?.create_uid &&
                                    dataSource?.create_uid?.name}
                            </p>
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={12} xs={12}>
                    <Box className={classes.boxContainerRow}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('du_an')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.project_id?.code && dataSource?.project_id?.name
                                    ? `[${dataSource?.project_id?.code}] - ${dataSource?.project_id?.name}`
                                    : dataSource?.project_id?.name}
                            </p>
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={12} xs={12}>
                    <Box className={classes.boxContainerRow} style={{
                      borderBottom: 'unset'
                    }}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                {t('thoi_gian_bat_dau')}:
                            </Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.bas_from_date
                                    ? convertDateStringToLocal(dataSource?.bas_from_date)
                                    : ''}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('sla')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.bas_limit_time}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('deadline')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.deadline_date
                                    ? convertDateStringToLocal(dataSource?.deadline_date)
                                    : ''}
                            </p>
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};
export default memo(InfomationForView);

const ShowToolTipInfo = (props) => {
    const classes = useStyles();
    const { email } = props;
    return (
        <Box className={classes?.boxTooltips}>
            <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips} src={icons?.EmailTooltip} />
                {email && (
                    <>
                        <Typography className={classes?.tooltipsTitle}>{email}</Typography>
                    </>
                )}
            </Box>
        </Box>
    );
};
