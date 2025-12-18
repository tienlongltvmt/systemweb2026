import React from 'react';
import { Box, Typography, IconButton, Grid } from '@material-ui/core';
import BoxStatusWork from '@helpers/BoxStatusWork';
import CloseIcon from '@material-ui/icons/Close';
import useInfoViewStyles from '@components/Jobs/Detail/InfomationForView/styles';
import { InfoRow } from '@components/Jobs/Detail/InfomationForView/InfoRow';

import { convertDateStringToLocal, getPerArtifactTime, parseTimeToMinutes } from '@constants/shared';
import ImpactComponent from '@newCommon/ImpactComponent';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';

export default function ViewWork(props) {
    const { dataDetail, onClose } = props;
    const classesInfoView = useInfoViewStyles();
    const { t } = useTranslation();
    const displayType = dataDetail?.display_type;
    const getDate = (d) => (d ? convertDateStringToLocal(d) : '');
    const chunkArray = (array, size) => {
        const result = [];
        for (let i = 0; i < array.length; i += size) {
            result.push(array.slice(i, i + size));
        }
        return result;
    };

    const infoItems = [
        ...(displayType === 'task'
            ? [
                {
                    label: t('du_an'),
                    value:
                        dataDetail?.project_id?.code && dataDetail?.project_id?.name
                            ? `[${dataDetail?.project_id?.code}] - ${dataDetail?.project_id?.name}`
                            : '',
                    visible: !!(dataDetail?.project_id?.code && dataDetail?.project_id?.name),
                },
                {
                    label: 'Phòng ban thực hiện',
                    value: dataDetail?.assign_department_id?.name || dataDetail?.assign_department?.name,
                    visible: !!(
                        dataDetail?.assign_department_id?.name || dataDetail?.assign_department?.name
                    ),
                },
                {
                    label: 'Người thực hiện',
                    value: dataDetail?.user_id?.name,
                    visible: !!dataDetail?.user_id?.name,
                },
                {
                    label: 'Đơn vị tính',
                    value: dataDetail?.counter_unit?.name,
                    visible: !!(
                        dataDetail?.counter_unit?.name ||
                        dataDetail?.counter_unit?.id > 0 ||
                        dataDetail?.performance_standard > 0
                    ),
                },
                {
                    label: 'Thời gian bắt đầu',
                    value: getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned),
                    visible: (() => {
                        const date = getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned);
                        return !!date && date.trim() !== '';
                    })(),
                },
                {
                    label: 'Định mức thời hạn',
                    value: getPerArtifactTime(dataDetail?.bas_limit_time, dataDetail?.number_of_artifacts),
                    extraClass: 'giao-viec',
                    visible: (() => {
                        if (dataDetail?.counter_unit?.id === 0) return false;
                        if (!dataDetail?.bas_limit_time) return false;
                        const totalMinutes = parseTimeToMinutes(dataDetail?.bas_limit_time);
                        if (totalMinutes === 0) return false;
                        const qty = Number(dataDetail?.number_of_artifacts) || 0;
                        if (qty <= 0) return false;
                        const perArtifactTime = getPerArtifactTime(
                            dataDetail?.bas_limit_time,
                            dataDetail?.number_of_artifacts,
                        );
                        return perArtifactTime && perArtifactTime !== '00h00' && perArtifactTime !== '0h00';
                    })(),
                },
                {
                    label: 'Định mức hiệu suất',
                    value: dataDetail?.performance_standard > 0 ? `${dataDetail?.performance_standard}h` : '',
                    visible: dataDetail?.performance_standard > 0,
                },
                {
                    label: t('deadline'),
                    value: getDate(dataDetail?.deadline_date),
                    visible: (() => {
                        const date = getDate(dataDetail?.deadline_date);
                        return !!date && date.trim() !== '';
                    })(),
                },
                {
                    label: 'Thời gian hoàn thành thực tế',
                    value: getDate(dataDetail?.employee_actual_complete_date),
                    visible: (() => {
                        const date = getDate(dataDetail?.employee_actual_complete_date);
                        return !!date && date.trim() !== '';
                    })(),
                },
                {
                    label: 'Hiệu suất thực tế',
                    value:
                        dataDetail?.actual_performance > 0
                            ? `${dataDetail?.actual_performance}h`
                            : '',
                    visible: dataDetail?.actual_performance > 0,
                },
            ]
            : displayType === 'service_desk'
                ? [
                    {
                        label: 'Phòng ban thực hiện',
                        value: dataDetail?.assign_department_id?.name || dataDetail?.assign_department?.name,
                        visible: !!(
                            dataDetail?.assign_department_id?.name || dataDetail?.assign_department?.name
                        ),
                    },
                    {
                        label: 'Người thực hiện',
                        value: dataDetail?.user_id?.name,
                        visible: !!dataDetail?.user_id?.name,
                    },
                    {
                        label: 'Số lượng',
                        value: dataDetail?.number_of_artifacts,
                        visible:
                            dataDetail?.counter_unit?.id > 0 &&
                            !!dataDetail?.number_of_artifacts &&
                            Number(dataDetail?.number_of_artifacts) > 0,
                    },
                    {
                        label: t('thoi_gian_bat_dau'),
                        value: getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned),
                        visible: (() => {
                            const date = getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned);
                            return !!date && date.trim() !== '';
                        })(),
                    },
                    {
                        label: 'Định mức thời hạn',
                        value: getPerArtifactTime(dataDetail?.bas_limit_time, dataDetail?.number_of_artifacts),
                        extraClass: 'dich-vu-noi-bo',
                        visible: (() => {
                            if (dataDetail?.counter_unit?.id === 0) return false;
                            if (!dataDetail?.bas_limit_time) return false;
                            const totalMinutes = parseTimeToMinutes(dataDetail?.bas_limit_time);
                            if (totalMinutes === 0) return false;
                            const qty = Number(dataDetail?.number_of_artifacts) || 0;
                            if (qty <= 0) return false;
                            const perArtifactTime = getPerArtifactTime(
                                dataDetail?.bas_limit_time,
                                dataDetail?.number_of_artifacts,
                            );
                            return perArtifactTime && perArtifactTime !== '00h00' && perArtifactTime !== '0h00';
                        })(),
                    },
                    {
                        label: 'Định mức hiệu suất',
                        value: dataDetail?.performance_standard > 0 ? `${dataDetail?.performance_standard}h` : '',
                        visible: dataDetail?.performance_standard > 0,
                    },
                    {
                    label: t('deadline'),
                    value: getDate(dataDetail?.deadline_date),
                    visible: (() => {
                        const date = getDate(dataDetail?.deadline_date);
                        return !!date && date.trim() !== '';
                    })(),
                },
                    {
                        label: 'Thời gian hoàn thành thực tế',
                        value: getDate(dataDetail?.employee_actual_complete_date),
                        visible: !!dataDetail?.employee_actual_complete_date,
                    },
                    {
                        label: 'Hiệu suất thực tế',
                        value:
                            dataDetail?.actual_performance > 0
                                ? `${dataDetail?.actual_performance}h`
                                : '',
                        visible: dataDetail?.actual_performance > 0,
                    },
                ]
                : // displayType === 'cms'
                [
                    {
                        label: t('du_an'),
                        value:
                            dataDetail?.project_id?.code && dataDetail?.project_id?.name
                                ? `[${dataDetail?.project_id?.code}] - ${dataDetail?.project_id?.name}`
                                : '',
                        visible: !!(dataDetail?.project_id?.code && dataDetail?.project_id?.name),
                    },
                    {
                        label: 'Số lượng',
                        value: dataDetail?.number_of_artifacts,
                        visible:
                            !!dataDetail?.number_of_artifacts &&
                            Number(dataDetail?.number_of_artifacts) > 0,
                    },
                    {
                        label: 'Thời gian hoàn thành thực tế',
                        value: getDate(dataDetail?.employee_actual_complete_date),
                        visible: !!dataDetail?.employee_actual_complete_date,
                    },
                    {
                        label: t('thoi_gian_bat_dau'),
                        value: getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned),
                        visible: (() => {
                            const date = getDate(dataDetail?.bas_from_date || dataDetail?.date_assigned);
                            return !!date && date.trim() !== '';
                        })(),
                    },
                    {
                        label: 'Định mức thời hạn',
                        value: dataDetail?.bas_limit_time,
                        extraClass: 'ho-so',
                        visible: (() => {
                            if (dataDetail?.counter_unit?.id === 0) return false;
                            if (!dataDetail?.bas_limit_time) return false;
                            const totalMinutes = parseTimeToMinutes(dataDetail?.bas_limit_time);
                            return totalMinutes > 0;
                        })(),
                    },
                    {
                        label: 'Định mức hiệu suất',
                        value: dataDetail?.performance_standard > 0 ? `${dataDetail?.performance_standard}h` : '',
                        visible: dataDetail?.performance_standard > 0,
                    },
                    {
                        label: t('deadline'),
                        value: getDate(dataDetail?.deadline_date),
                        visible: !!dataDetail?.deadline_date,
                    },
                ]),
    ];

    const handleClickWorkCode = (e) => {
        e.stopPropagation();
        const requestId = dataDetail?.id;
        if (requestId) {
            window.open(
                `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`,
                '_blank',
            );
        }
    };

    return (
        <Box className='view-target'>
            <Box
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '12px',
                }}
            >
                <Typography
                    style={{
                        fontSize: '12px',
                        color: '#677383',
                        fontWeight: '500',
                    }}
                >
                    Công việc
                </Typography>
                {onClose && (
                    <IconButton
                        onClick={onClose}
                        style={{
                            padding: '4px',
                            color: '#677383',
                        }}
                        size='small'
                    >
                        <CloseIcon style={{ fontSize: '20px' }} />
                    </IconButton>
                )}
            </Box>

            <Box className='view-header' mb={3}>
                <Typography
                    component={'h2'}
                    style={{
                        fontSize: '24px',
                        fontWeight: '600',
                        color: '#000',
                        marginBottom: 8,
                    }}
                >
                    {dataDetail?.name_request}
                </Typography>

                <Box className='vh-flex'>
                    <Box style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                        <Typography
                            component={'p'}
                            style={{
                                color: '#005FAF',
                                fontWeight: '600',
                                cursor: 'pointer',
                                textDecoration: 'underline',
                            }}
                            onClick={handleClickWorkCode}
                        >
                            {dataDetail?.name}
                        </Typography>

                        <BoxStatusWork status={dataDetail?.state?.code} />
                    </Box>
                </Box>
            </Box>

            <Box className='wrap-view-info' mb={0}>
                <Box className={classesInfoView.root}>
                    <Grid container spacing={1}>
                        {/* ===== Hàng 1 ===== */}
                        <InfoRow
                            classes={classesInfoView}
                            items={[
                                {
                                    label: 'Nhóm chức năng',
                                    value: dataDetail?.service_id?.name,
                                    visible: !!dataDetail?.service_id?.name,
                                },
                                {
                                    label: t('chu_de'),
                                    value: dataDetail?.request_type?.name || dataDetail?.type_id?.name,
                                    visible: !!(dataDetail?.request_type?.name || dataDetail?.type_id?.name),
                                },
                                {
                                    label: t('loai_cong_viec'),
                                    value: dataDetail?.category_id?.name,
                                    visible: !!dataDetail?.category_id?.name,
                                },
                            ]}
                        />

                        {/* ===== Hàng 2 ===== */}
                        {displayType === 'task' && (
                            <InfoRow
                                classes={classesInfoView}
                                items={[
                                    {
                                        label: t('phong_ban_yeu_cau'),
                                        value:
                                            dataDetail?.author_department_id?.name ||
                                            dataDetail?.assign_department?.name,
                                        visible: !!(
                                            dataDetail?.author_department_id?.name ||
                                            dataDetail?.assign_department?.name
                                        ),
                                    },
                                    {
                                        label: t('nguoi_yeu_cau'),
                                        value: dataDetail?.request_create_uid?.name,
                                        visible: !!dataDetail?.request_create_uid?.name,
                                    },
                                    {
                                        label: 'Số lượng',
                                        value: dataDetail?.number_of_artifacts,
                                        visible:
                                            dataDetail?.counter_unit?.id !== 0 &&
                                            !!dataDetail?.number_of_artifacts &&
                                            Number(dataDetail?.number_of_artifacts) > 0,
                                    },
                                ]}
                            />
                        )}

                        {(displayType === 'service_desk' || displayType === 'cms') && (
                            <InfoRow
                                classes={classesInfoView}
                                items={[
                                    // Chỉ hiển thị "Loại hồ sơ" nếu là CMS
                                    ...(displayType === 'cms'
                                        ? [
                                              {
                                                  label: 'Loại hồ sơ',
                                                  value: dataDetail?.document_type_id?.name,
                                                  visible: !!dataDetail?.document_type_id?.name,
                                              },
                                          ]
                                        : []),
                                    {
                                        label: t('phong_ban_yeu_cau'),
                                        value:
                                            dataDetail?.author_department_id?.name ||
                                            dataDetail?.assign_department?.name,
                                        visible: !!(
                                            dataDetail?.author_department_id?.name ||
                                            dataDetail?.assign_department?.name
                                        ),
                                    },
                                    {
                                        label: t('nguoi_yeu_cau'),
                                        value: dataDetail?.request_create_uid?.name,
                                        visible: !!dataDetail?.request_create_uid?.name,
                                    },
                                ]}
                            />
                        )}

                        {/* ===== Hàng 3–5 (auto layout) ===== */}
                        {chunkArray(
                            infoItems.filter((item) => item.visible !== false),
                            3
                        ).map((rowItems, index, arr) => (
                            <InfoRow
                                key={`info-row-${index}`}
                                classes={classesInfoView}
                                items={rowItems}
                                borderBottom={index !== arr.length - 1}
                            />
                        ))}
                    </Grid>
                </Box>
            </Box>
        </Box>
    );
}
