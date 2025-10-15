import { Box, CircularProgress, Grid, Tooltip, Typography, Zoom } from '@material-ui/core';
import React, { memo, useEffect, useState } from 'react';
import useStyles from './styles';
import { convertDateStringToLocal, getPerArtifactTime } from '@constants/shared';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';
import { apiGetRequestGeneralInfo } from '@services/apis/work';
import { useParams } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { useSelector } from 'react-redux';

const InfomationForView = (props) => {
    const { dataSource, setDataSource } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    const { login } = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    // Saga
    const statusWork = useSelector(state => state.work.status);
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
        if (id && (statusWork?.isWorkReassign || id)) {
            getRequestGeneralInfo();
        }
    }, [id, statusWork?.isWorkReassign]);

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
                            <Typography className={classes.titleItem}>Nhóm chức năng</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.service_id?.name || false}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('chu_de')}</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.request_type?.name || false}
                            </p>
                        </Box>
                        <Box className={classes.containerItem}>
                            <Typography className={classes.titleItem}>{t('loai_cong_viec')}</Typography>
                            <p className={classes.valueItem}>
                                {dataSource?.category_id?.name || false}
                            </p>
                        </Box>
                    </Box>
                </Grid>
                {
                    dataSource?.display_type == 'task' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>
                                            {t('phong_ban_yeu_cau')}
                                        </Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource &&
                                                dataSource?.author_department_id &&
                                                dataSource?.author_department_id?.name}
                                        </p>
                                    </Box>
                                </Grid>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>
                                            {t('nguoi_yeu_cau')}
                                        </Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource &&
                                                dataSource?.create_uid &&
                                                dataSource?.create_uid?.name}
                                        </p>
                                    </Box>
                                </Grid>
                                {
                                    dataSource?.number_of_artifacts && dataSource?.counter_unit?.id !== 0 && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Số lượng</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.number_of_artifacts}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                            </Box>
                        </Grid>
                    ) : (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow}>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>Loại hồ sơ</Typography>
                                    <p className={classes.valueItem}>
                                        {dataSource?.document_type_id?.name || ''}
                                    </p>
                                </Box>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {t('phong_ban_yeu_cau')}
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {dataSource &&
                                            dataSource?.author_department_id &&
                                            dataSource?.author_department_id?.name}
                                    </p>
                                </Box>
                                <Box className={classes.containerItem}>
                                    <Typography className={classes.titleItem}>
                                        {t('nguoi_yeu_cau')}
                                    </Typography>
                                    <p className={classes.valueItem}>
                                        {dataSource &&
                                            dataSource?.create_uid &&
                                            dataSource?.create_uid?.name}
                                    </p>
                                </Box>
                            </Box>
                        </Grid>
                    )
                }
                {/* hàng thứ 3 */}
                {
                    dataSource?.display_type == 'task' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>Phòng ban thực hiện</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.assign_department_id?.name}
                                        </p>
                                    </Box>
                                </Grid>
                                {
                                    dataSource?.user_id?.name && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Người thực hiện</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.user_id?.name}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                                {
                                    dataSource?.counter_unit?.name && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Đơn vị tính</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.counter_unit?.name}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                            </Box>
                        </Grid>
                    ) : dataSource?.display_type == 'service_desk' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>Phòng ban thực hiện</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.assign_department_id?.name}
                                        </p>
                                    </Box>
                                </Grid>
                                {
                                    dataSource?.user_id?.name && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Người thực hiện</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.user_id?.name}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                                {
                                    dataSource?.counter_unit?.id > 0 && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Số lượng</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.number_of_artifacts}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                            </Box>
                        </Grid>
                    ) : (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow}>
                                {
                                    dataSource?.project_id?.code && dataSource?.project_id?.name && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>{t('du_an')}</Typography>
                                                <p className={classes.valueItem}>
                                                    {`[${dataSource?.project_id?.code}] - ${dataSource?.project_id?.name}`}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>Số lượng</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.number_of_artifacts}
                                        </p>
                                    </Box>
                                </Grid>
                                {dataSource?.employee_actual_complete_date && (
                                    <Grid item md={4} xs={12}>
                                        <Box className={classes.containerItem}>
                                            <Typography className={classes.titleItem}>Thời gian hoàn thành thực tế</Typography>
                                            <p className={classes.valueItem}>
                                            {dataSource?.employee_actual_complete_date
                                                ? convertDateStringToLocal(dataSource?.employee_actual_complete_date)
                                                : ''}
                                            </p>
                                        </Box>
                                    </Grid>
                                )}
                            </Box>
                        </Grid>
                    )
                }
                {/* hàng thứ 4 */}
                {
                    dataSource?.display_type == 'task' ? (
                        <Grid item md={12} xs={12}>
                            {(dataSource?.counter_unit?.name || dataSource?.counter_unit?.id !== 0 || dataSource?.performance_standard > 0) && 
                                <Box className={classes.boxContainerRow} style={{
                                    flexWrap: 'wrap'
                                }}>
                                    {
                                        dataSource?.bas_from_date && (
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>
                                                        {t('thoi_gian_bat_dau')}
                                                    </Typography>
                                                    <p className={classes.valueItem}>
                                                        {dataSource?.bas_from_date
                                                            ? convertDateStringToLocal(dataSource?.bas_from_date)
                                                            : ''}
                                                    </p>
                                                </Box>
                                            </Grid>
                                        )
                                    }
                                    {dataSource?.counter_unit?.id !== 0 && 
                                        <Grid item md={4} xs={12}>
                                            <Box className={`${classes.containerItem} giao-viec`}>
                                                <Typography className={classes.titleItem}>Định mức thời hạn</Typography>
                                                <p className={classes.valueItem}>
                                                    {getPerArtifactTime(dataSource?.bas_limit_time, dataSource?.number_of_artifacts)}
                                                </p>
                                            </Box>
                                        </Grid>
                                    }
                                    {
                                        dataSource?.performance_standard > 0 && (
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.containerItem}>
                                                    <Typography className={classes.titleItem}>Định mức hiệu suất</Typography>
                                                    <p className={classes.valueItem}>
                                                        {dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : ''}
                                                    </p>
                                                </Box>
                                            </Grid>
                                        )
                                    }
                                </Box>
                            }
                        </Grid>
                    ) : dataSource?.display_type == 'service_desk' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow} style={{
                                flexWrap: 'wrap'
                            }}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>
                                            {t('thoi_gian_bat_dau')}
                                        </Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.bas_from_date
                                                ? convertDateStringToLocal(dataSource?.bas_from_date)
                                                : ''}
                                        </p>
                                    </Box>
                                </Grid>
                                {dataSource?.counter_unit?.id !== 0 && 
                                    <Grid item md={4} xs={12}>
                                        <Box className={`${classes.containerItem} dich-vu-noi-bo`}>
                                            <Typography className={classes.titleItem}>Định mức thời hạn</Typography>
                                            <p className={classes.valueItem}>
                                                {getPerArtifactTime(dataSource?.bas_limit_time, dataSource?.number_of_artifacts)}
                                            </p>
                                        </Box>
                                    </Grid>
                                }
                                {
                                    dataSource?.performance_standard > 0 && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Định mức hiệu suất</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : ''}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                            </Box>
                        </Grid>
                    ) : (
                        <>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow} style={{
                                flexWrap: 'wrap'
                            }}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>
                                            {t('thoi_gian_bat_dau')}
                                        </Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.bas_from_date
                                                ? convertDateStringToLocal(dataSource?.bas_from_date)
                                                : ''}
                                        </p>
                                    </Box>
                                </Grid>
                                {dataSource?.counter_unit?.id !== 0 && 
                                    <Grid item md={4} xs={12}>
                                        <Box className={`${classes.containerItem} ho-so`}>
                                            <Typography className={classes.titleItem}>Định mức thời hạn</Typography>
                                            <p className={classes.valueItem}>
                                                {dataSource?.bas_limit_time}
                                            </p>
                                        </Box>
                                    </Grid>
                                }
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>{t('deadline')}</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.deadline_date
                                                ? convertDateStringToLocal(dataSource?.deadline_date)
                                                : ''}
                                        </p>
                                    </Box>
                                </Grid>
                            </Box>
                        </Grid>

                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow} style={{
                                borderBottom: 'unset',
                            }}>
                                {
                                    dataSource?.performance_standard > 0 && (
                                        <Grid item md={4} xs={12}>
                                            <Box className={classes.containerItem}>
                                                <Typography className={classes.titleItem}>Định mức hiệu suất</Typography>
                                                <p className={classes.valueItem}>
                                                    {dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : ''}
                                                </p>
                                            </Box>
                                        </Grid>
                                    )
                                }
                            </Box>
                        </Grid>
                        </>
                    )
                }
                {/* hàng thứ 5 */}
                {
                    dataSource?.display_type == 'task' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow} style={{
                                borderBottom: 'unset',
                                flexWrap: 'wrap'
                            }}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>{t('deadline')}</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.deadline_date
                                                ? convertDateStringToLocal(dataSource?.deadline_date)
                                                : ''}
                                        </p>
                                    </Box>
                                </Grid>
                                {dataSource?.employee_actual_complete_date && (
                                    <Grid item md={4} xs={12}>
                                        <Box className={classes.containerItem}>
                                            <Typography className={classes.titleItem}>Thời gian hoàn thành thực tế</Typography>
                                            <p className={classes.valueItem}>
                                            {dataSource?.employee_actual_complete_date
                                                ? convertDateStringToLocal(dataSource?.employee_actual_complete_date)
                                                : ''}
                                            </p>
                                        </Box>
                                    </Grid>
                                )}
                                {dataSource?.actual_performance > 0 && (
                                    <Grid item md={4} xs={12}>
                                        <Box className={classes.containerItem}>
                                            <Typography className={classes.titleItem}>Hiệu suất thực tế</Typography>
                                            <p className={classes.valueItem}>
                                              {dataSource?.actual_performance > 0 ? `${dataSource?.actual_performance}h` : ''}
                                            </p>
                                        </Box>
                                    </Grid>
                                )}
                            </Box>
                        </Grid>
                    ) : dataSource?.display_type == 'service_desk' ? (
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxContainerRow} style={{
                                borderBottom: 'unset',
                                flexWrap: 'wrap'
                            }}>
                                <Grid item md={4} xs={12}>
                                    <Box className={classes.containerItem}>
                                        <Typography className={classes.titleItem}>{t('deadline')}</Typography>
                                        <p className={classes.valueItem}>
                                            {dataSource?.deadline_date
                                                ? convertDateStringToLocal(dataSource?.deadline_date)
                                                : ''}
                                        </p>
                                    </Box>
                                </Grid>
                                {dataSource?.employee_actual_complete_date && (
                                    <Grid item md={4} xs={12}>
                                        <Box className={classes.containerItem}>
                                            <Typography className={classes.titleItem}>Thời gian hoàn thành thực tế</Typography>
                                            <p className={classes.valueItem}>
                                            {dataSource?.employee_actual_complete_date
                                                ? convertDateStringToLocal(dataSource?.employee_actual_complete_date)
                                                : ''}
                                            </p>
                                        </Box>
                                    </Grid>
                                )}
                                {dataSource?.actual_performance > 0 && (
                                    <Grid item md={4} xs={12}>
                                        <Box className={classes.containerItem}>
                                            <Typography className={classes.titleItem}>Hiệu suất thực tế</Typography>
                                            <p className={classes.valueItem}>
                                              {dataSource?.actual_performance > 0 ? `${dataSource?.actual_performance}h` : ''}
                                            </p>
                                        </Box>
                                    </Grid>
                                )}
                            </Box>
                        </Grid>
                    ) : <></>
                }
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
