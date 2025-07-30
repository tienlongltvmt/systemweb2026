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
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('nhom_chuc_nang')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.service_id?.name || false}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('chu_de')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.request_type?.name || false}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('loai_cong_viec')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.category_id?.name || false}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('du_an')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.project_id?.code && dataSource?.project_id?.name
                                ? `[${dataSource?.project_id?.code}] - ${dataSource?.project_id?.name}`
                                : dataSource?.project_id?.name}
                        </Typography>
                    </Box>
                </Grid>
                {dataSource?.type_undefined && (
                    <>
                        <Grid item md={4} xs={12}>
                            <Box style={{ display: 'flex' }}>
                                <Typography style={{ flexBasis: '45%' }}>
                                    {t('don_vi_phe_duyet')}:
                                </Typography>
                                <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                    {`[${dataSource?.assign_department_id?.code}]-${dataSource?.assign_department_id?.name}` ||
                                        false}
                                </Typography>
                            </Box>
                        </Grid>
                        <Tooltip
                            title={<ShowToolTipInfo email={dataSource?.user_id?.email || ''} />}
                            arrow
                            placement='top'
                            TransitionComponent={Zoom}
                        >
                            <Grid item md={4} xs={12}>
                                <Box style={{ display: 'flex' }}>
                                    <Typography style={{ flexBasis: '45%' }}>
                                        {t('nguoi_phe_duyet')}:
                                    </Typography>
                                    <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                        {dataSource?.user_id?.name || false}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Tooltip>
                        <Grid item md={4} xs={12}>
                            <Box style={{ display: 'flex' }}>
                                <Typography style={{ flexBasis: '45%' }}>
                                    {t('deadline_yeu_cau')}:
                                </Typography>
                                <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                    {dataSource?.deadline_date
                                        ? convertDateStringToLocal(dataSource?.deadline_date)
                                        : ''}
                                </Typography>
                            </Box>
                        </Grid>
                    </>
                )}

                {dataSource?.milestone_id?.name && (
                    <Grid item md={4} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography style={{ flexBasis: '45%' }}>{t('cot_moc')}:</Typography>
                            <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                {dataSource?.milestone_id?.name || false}
                            </Typography>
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
                                <Box style={{ display: 'flex' }}>
                                    <Typography style={{ flexBasis: '45%' }}>
                                        {t('nguoi_thuc_hien')}:
                                    </Typography>
                                    <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                        {dataSource?.user_id?.name || false}
                                    </Typography>
                                </Box>
                            </Grid>
                        </Tooltip>
                    </>
                )}
                {dataSource?.attribute_value_ids &&
                    dataSource?.attribute_value_ids.map((item, index) => {
                        return (
                            <Grid item md={4} xs={12}>
                                <Box style={{ display: 'flex' }}>
                                    <Typography style={{ flexBasis: '45%' }}>
                                        {item?.attribute?.name || item?.name}:
                                    </Typography>
                                    <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                        {item?.code && item?.name
                                            ? `[${item?.code}] - ${item.name}`
                                            : item.name}
                                    </Typography>
                                </Box>
                            </Grid>
                        );
                    })}
                {dataSource &&
                    dataSource.related_fund_id &&
                    dataSource?.related_fund_id.id !== 0 && (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box style={{ display: 'flex' }}>
                                <Typography style={{ flexBasis: '45%' }}>
                                    {t('ho_so_ngan_sach_lien_quan')}:
                                </Typography>
                                <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                    {dataSource?.related_fund_id?.name}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                {dataSource &&
                    dataSource?.after_tax_value &&
                    (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box style={{ display: 'flex' }}>
                                <Typography style={{ flexBasis: '45%' }}>
                                    {t('Giá trị sau thuế')}:
                                </Typography>
                                <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                    {dataSource?.after_tax_value}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                {dataSource &&
                    dataSource?.pre_tax_value &&
                    (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <Box style={{ display: 'flex' }}>
                                <Typography style={{ flexBasis: '45%' }}>
                                    {t('Giá trị trước thuế')}:
                                </Typography>
                                <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                    {dataSource?.pre_tax_value}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>
                            {t('phong_ban_yeu_cau')}:
                        </Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource &&
                                dataSource?.author_department_id &&
                                dataSource?.author_department_id?.name}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Tooltip
                        title={<ShowToolTipInfo email={dataSource?.create_uid?.email || ''} />}
                        arrow
                        placement='top'
                        TransitionComponent={Zoom}
                    >
                        <Box style={{ display: 'flex' }}>
                            <Typography style={{ flexBasis: '45%' }}>
                                {t('nguoi_yeu_cau')}:
                            </Typography>
                            <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                {dataSource &&
                                    dataSource?.create_uid &&
                                    dataSource?.create_uid?.name}
                            </Typography>
                        </Box>
                    </Tooltip>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('muc_do_uu_tien')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.default_urgency?.find((item) => item?.active)?.name}
                        </Typography>
                    </Box>
                </Grid>
                {Number(dataSource?.default_urgency?.find((val) => val.active === true).code) ===
                    2 && (
                    <Grid item md={4} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography style={{ flexBasis: '45%' }}>
                                {t('ly_do_khan_cap')}:
                            </Typography>
                            <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                {dataSource?.urgency_reason}
                            </Typography>
                        </Box>
                    </Grid>
                )}
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>
                            {t('muc_do_quan_trong')}:
                        </Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.default_impact?.find((item) => item?.active)?.name}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>
                            {t('thoi_gian_bat_dau')}:
                        </Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.bas_from_date
                                ? convertDateStringToLocal(dataSource?.bas_from_date)
                                : ''}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('sla')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.bas_limit_time}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '45%' }}>{t('deadline')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                            {dataSource?.deadline_date
                                ? convertDateStringToLocal(dataSource?.deadline_date)
                                : ''}
                        </Typography>
                    </Box>
                </Grid>
                {dataSource?.process_date && (
                    <Grid item md={4} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography style={{ flexBasis: '45%' }}>
                                {t('ngay_hoan_thanh')}:
                            </Typography>
                            <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                {dataSource?.process_date
                                    ? convertDateStringToLocal(dataSource?.process_date)
                                    : ''}
                            </Typography>
                        </Box>
                    </Grid>
                )}

                {dataSource?.po_code && (
                    <Grid item md={4} xs={12}>
                        <Box style={{ display: 'flex' }}>
                            <Typography style={{ flexBasis: '45%' }}>
                                {t('Mã PO')}:
                            </Typography>
                            <Typography style={{ fontWeight: 500, flexBasis: '55%' }}>
                                {dataSource?.po_code}
                            </Typography>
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
