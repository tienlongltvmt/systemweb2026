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
import { InfoRow } from './InfoRow';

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

    const displayType = dataSource?.display_type;
    const getDate = (d) => (d ? convertDateStringToLocal(d) : '');

    const infoItems = [
        ...(displayType === 'task'
            ? [
                {
                    label: t('du_an'),
                    value:
                        dataSource?.project_id?.code && dataSource?.project_id?.name
                            ? `[${dataSource?.project_id?.code}] - ${dataSource?.project_id?.name}`
                            : '',
                    visible: !!(dataSource?.project_id?.code && dataSource?.project_id?.name),
                },
                { label: 'Phòng ban thực hiện', value: dataSource?.assign_department_id?.name },
                {
                    label: 'Người thực hiện',
                    value: dataSource?.user_id?.name,
                    visible: !!dataSource?.user_id?.name,
                },
                {
                    label: 'Đơn vị tính',
                    value: dataSource?.counter_unit?.name,
                    visible: !!(
                        dataSource?.counter_unit?.name ||
                        dataSource?.counter_unit?.id > 0 ||
                        dataSource?.performance_standard > 0
                    ),
                },
                {
                    label: 'Số lượng',
                    value: dataSource?.number_of_artifacts
                },
                {
                    label: t('thoi_gian_bat_dau'),
                    value: getDate(dataSource?.bas_from_date),
                    visible: !!dataSource?.bas_from_date,
                },
                {
                    label: 'Định mức thời hạn',
                    value: getPerArtifactTime(dataSource?.bas_limit_time, dataSource?.number_of_artifacts),
                    extraClass: 'giao-viec',
                    visible: dataSource?.counter_unit?.id !== 0,
                },
                {
                    label: 'Định mức hiệu suất',
                    value: dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : '',
                    visible: dataSource?.performance_standard > 0,
                },
                { label: t('deadline'), value: getDate(dataSource?.deadline_date) },
                {
                    label: 'Thời gian hoàn thành thực tế',
                    value: getDate(dataSource?.employee_actual_complete_date),
                    visible: !!dataSource?.employee_actual_complete_date,
                },
                {
                    label: 'Hiệu suất thực tế',
                    value:
                        dataSource?.actual_performance > 0
                            ? `${dataSource?.actual_performance}h`
                            : '',
                    visible: dataSource?.actual_performance > 0,
                },
                {
                  label: 'Ngày bắt đầu thực tế',
                  value: getDate(dataSource?.execution_start_date),
                  visible: !!dataSource?.execution_start_date,
                },
            ]
            : displayType === 'service_desk' ?
                [
                    { label: 'Phòng ban thực hiện', value: dataSource?.assign_department_id?.name },
                    {
                        label: 'Người thực hiện',
                        value: dataSource?.user_id?.name,
                        visible: !!dataSource?.user_id?.name,
                    },
                    {
                        label: 'Số lượng',
                        value: dataSource?.number_of_artifacts,
                        visible: dataSource?.counter_unit?.id > 0,
                    },
                    {
                        label: t('thoi_gian_bat_dau'),
                        value: getDate(dataSource?.bas_from_date),
                        visible: !!dataSource?.bas_from_date,
                    },
                    {
                        label: 'Định mức thời hạn',
                        value: getPerArtifactTime(dataSource?.bas_limit_time, dataSource?.number_of_artifacts),
                        extraClass: 'dich-vu-noi-bo',
                        visible: dataSource?.counter_unit?.id !== 0,
                    },
                    {
                        label: 'Định mức hiệu suất',
                        value: dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : '',
                        visible: dataSource?.performance_standard > 0,
                    },
                    { label: t('deadline'), value: getDate(dataSource?.deadline_date) },
                    {
                        label: 'Thời gian hoàn thành thực tế',
                        value: getDate(dataSource?.employee_actual_complete_date),
                        visible: !!dataSource?.employee_actual_complete_date,
                    },
                    {
                        label: 'Hiệu suất thực tế',
                        value:
                            dataSource?.actual_performance > 0
                                ? `${dataSource?.actual_performance}h`
                                : '',
                        visible: dataSource?.actual_performance > 0,
                    },
                    {
                      label: 'Ngày bắt đầu thực tế',
                      value: getDate(dataSource?.execution_start_date),
                      visible: !!dataSource?.execution_start_date,
                    },
                ]
                :
                // displayType === 'cms'
                [
                    {
                        label: t('du_an'),
                        value:
                            dataSource?.project_id?.code && dataSource?.project_id?.name
                                ? `[${dataSource?.project_id?.code}] - ${dataSource?.project_id?.name}`
                                : '',
                        visible: !!(dataSource?.project_id?.code && dataSource?.project_id?.name),
                    },
                    { label: 'Số lượng', value: dataSource?.number_of_artifacts },
                    {
                        label: 'Thời gian hoàn thành thực tế',
                        value: getDate(dataSource?.employee_actual_complete_date),
                        visible: !!dataSource?.employee_actual_complete_date,
                    },
                    {
                        label: t('thoi_gian_bat_dau'),
                        value: getDate(dataSource?.bas_from_date),
                        visible: !!dataSource?.bas_from_date,
                    },
                    {
                        label: 'Định mức thời hạn',
                        value: dataSource?.bas_limit_time,
                        extraClass: 'ho-so',
                        visible: dataSource?.counter_unit?.id !== 0,
                    },
                    {
                        label: 'Định mức hiệu suất',
                        value: dataSource?.performance_standard > 0 ? `${dataSource?.performance_standard}h` : '',
                        visible: dataSource?.performance_standard > 0,
                    },
                    {
                        label: t('deadline'),
                        value: getDate(dataSource?.deadline_date),
                        visible: !!dataSource?.deadline_date,
                    },
                    {
                      label: 'Ngày bắt đầu thực tế',
                      value: getDate(dataSource?.execution_start_date),
                      visible: !!dataSource?.execution_start_date,
                    },
                ]),
    ];

    const chunkArray = (array, size) => {
        const result = [];
        for (let i = 0; i < array.length; i += size) {
            result.push(array.slice(i, i + size));
        }
        return result;
    };

    // Lọc visible trước khi chia
    const visibleItems = infoItems.filter(item => item.visible !== false);
    const infoRows = chunkArray(visibleItems, 3);

    return (
        <Box className={classes.root}>
            <Grid container spacing={1}>
                {/* ===== Hàng 1 ===== */}
                <InfoRow
                    classes={classes}
                    items={[
                        { label: 'Nhóm chức năng', value: dataSource?.service_id?.name },
                        { label: t('chu_de'), value: dataSource?.request_type?.name },
                        { label: t('loai_cong_viec'), value: dataSource?.category_id?.name },
                    ]}
                />

                {/* ===== Hàng 2 ===== */}
                {displayType === 'task' && (
                    <InfoRow
                        classes={classes}
                        items={[
                            { label: t('phong_ban_yeu_cau'), value: dataSource?.author_department_id?.name },
                            { label: t('nguoi_yeu_cau'), value: dataSource?.create_uid?.name },
                            {
                                label: 'Số lượng',
                                value: dataSource?.number_of_artifacts,
                                visible: dataSource?.counter_unit?.id !== 0,
                            },
                        ]}
                    />
                )}

                {(displayType === 'service_desk' || displayType === 'cms') && (
                    <InfoRow
                        classes={classes}
                        items={[
                            // Chỉ hiển thị "Loại hồ sơ" nếu là CMS
                            ...(displayType === 'cms'
                                ? [{ label: 'Loại hồ sơ', value: dataSource?.document_type_id?.name }]
                                : []),
                            { label: t('phong_ban_yeu_cau'), value: dataSource?.author_department_id?.name },
                            { label: t('nguoi_yeu_cau'), value: dataSource?.create_uid?.name },
                        ]}
                    />
                )}

                {/* ===== Hàng 3–5 (auto layout) ===== */}
                {infoRows.map((rowItems, index) => (
                    <InfoRow
                        classes={classes}
                        items={rowItems}
                        borderBottom={index !== infoRows.length - 1}
                    />
                ))}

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
