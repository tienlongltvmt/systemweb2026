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
                    <Box className={classes.boxContainerRow}>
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
                {dataSource?.type_undefined && (
                    <>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('don_vi_phe_duyet')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {`[${dataSource?.assign_department_id?.code}]-${dataSource?.assign_department_id?.name}` ||
                                        false}
                                </p>
                            </Box>
                        </Grid>
                        <Tooltip
                            title={<ShowToolTipInfo email={dataSource?.user_id?.email || ''} />}
                            arrow
                            placement='top'
                            TransitionComponent={Zoom}
                        >
                            <Grid item md={4} xs={12}>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {t('nguoi_phe_duyet')}:
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {dataSource?.user_id?.name || false}
                                    </p>
                                </Box>
                            </Grid>
                        </Tooltip>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('deadline_yeu_cau')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.deadline_date
                                        ? convertDateStringToLocal(dataSource?.deadline_date)
                                        : ''}
                                </p>
                            </Box>
                        </Grid>
                    </>
                )}

                {dataSource?.milestone_id?.name && (
                    <Grid item md={4} xs={12}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('cot_moc')}:</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.milestone_id?.name || false}
                            </p>
                        </Box>
                    </Grid>
                )}
                {dataSource?.project_id?.name && dataSource?.user_id?.name && (
                    <>
                        <Tooltip
                            title={<ShowToolTipInfo email={dataSource?.user_id?.email || ''} />}
                            arrow
                            placement='top'
                            TransitionComponent={Zoom}
                        >
                            <Grid item md={4} xs={12}>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {t('nguoi_thuc_hien')}:
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {dataSource?.user_id?.name || false}
                                    </p>
                                </Box>
                            </Grid>
                        </Tooltip>
                    </>
                )}
                {/* {dataSource?.attribute_value_ids &&
                    dataSource?.attribute_value_ids.map((item, index) => {
                        return (
                            <Grid item md={4} xs={12}>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {item?.attribute?.name || item?.name}:
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {item?.code && item?.name
                                            ? `[${item?.code}] - ${item.name}`
                                            : item.name}
                                    </p>
                                </Box>
                            </Grid>
                        );
                    })} */}
                {dataSource &&
                    dataSource.related_fund_id &&
                    dataSource?.related_fund_id.id !== 0 && (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('ho_so_ngan_sach_lien_quan')}:
                                </Typography>
                                <p className={classes.valueItem}>
                                    {dataSource?.related_fund_id?.name}
                                </p>
                            </Box>
                        </Grid>
                    )}
                {/* {dataSource &&
                    dataSource?.after_tax_value &&
                    (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box className={classes.containerItem}>
                                <Typography className={classes.titleItem}>
                                    {t('Giá trị sau thuế')}:
                                </Typography>
                                <Typography classNames={classes.valueItem}>
                                    {dataSource?.after_tax_value}
                                </Typography>
                            </Box>
                        </Grid>
                    )} */}
                {/* {dataSource &&
                    dataSource?.pre_tax_value &&
                    (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box style={{ display: 'flex' }}>
                                <Typography className={classes.titleItem}>
                                    {t('Giá trị trước thuế')}:
                                </Typography>
                                <Typography classNames={classes.valueItem}>
                                    {dataSource?.pre_tax_value}
                                </Typography>
                            </Box>
                        </Grid>
                    )} */}
                <Grid item md={4} xs={12}>

                </Grid>
                {/* {Number(dataSource?.default_urgency?.find((val) => val.active === true).code) ===
                    2 && (
                        <Grid item md={4} xs={12}>
                            <Box style={{ display: 'flex' }}>
                                <Typography className={classes.titleItem}>
                                    {t('ly_do_khan_cap')}:
                                </Typography>
                                <Typography classNames={classes.valueItem}>
                                    {dataSource?.urgency_reason}
                                </Typography>
                            </Box>
                        </Grid>
                    )} */}
                <Grid item md={4} xs={12}>

                </Grid>
                {dataSource?.process_date && (
                    <Grid item md={4} xs={12} className={classes.GridFiled}>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>
                                {t('ngay_hoan_thanh')}:
                            </Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.process_date
                                    ? convertDateStringToLocal(dataSource?.process_date)
                                    : ''}
                            </p>
                        </Box>
                    </Grid>
                )}

                {dataSource?.po_code && (
                    <Grid item md={4} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography className={classes.titleItem}>
                                {t('Mã PO')}:
                            </Typography>
                            <p classNames={classes.valueItem}>
                                {dataSource?.po_code}
                            </p>
                        </Box>
                    </Grid>
                )}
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
