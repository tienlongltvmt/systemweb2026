import React, { useState } from 'react';
import { Box, Typography, IconButton } from '@material-ui/core';
import BoxStatusWork from '@helpers/BoxStatusWork';
import CloseIcon from '@material-ui/icons/Close';

import { convertDateStringToLocal } from '@constants/shared';
import ImpactComponent from '@newCommon/ImpactComponent';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function ViewWork(props) {
    const { dataDetail, onClose } = props;
    const concatKpiNames = () => {
        if (!Array.isArray(dataDetail?.kpi_data?.kpi_criteria_id)) return '';

        const names = dataDetail?.kpi_data?.kpi_criteria_id
            .map((item) => item?.name)
            .filter(Boolean);
        if (names.length === 0) return '';
        if (names.length === 1) return names[0];

        return names.join('; ');
    };

    const handleClickWorkCode = (e) => {
        e.stopPropagation();
        const requestId = dataDetail?.id;
        if (requestId) {
            window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`, '_blank');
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
                <Box className='view-info' style={{ marginBottom: '20px' }}>
                    <Typography component={'h3'} className='title-info'>
                        Thông tin chung
                    </Typography>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Nhóm chức năng</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.service_id?.name}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Chức năng/Nhiệm vụ</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.type_id?.name}
                            </Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Dự án</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.project_management_id?.name}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Loại công việc</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.category_id?.name}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Mức độ quan trọng</Typography>
                            <ImpactComponent type={dataDetail?.default_impact?.code} />
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian bắt đầu</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.date_assigned
                                    ? convertDateStringToLocal(dataDetail?.date_assigned)
                                    : ''}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>SLA</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.bas_limit_time}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Deadline</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.deadline_date
                                    ? convertDateStringToLocal(dataDetail?.deadline_date)
                                    : ''}
                            </Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian thực hiện</Typography>
                            <Typography className='text-value'>
                                {[
                                    dataDetail?.execution_start_date &&
                                    convertDateStringToLocal(dataDetail?.execution_start_date),
                                    dataDetail?.execution_end_date &&
                                    convertDateStringToLocal(dataDetail?.execution_end_date),
                                ]
                                    .filter(Boolean)
                                    .join(' - ')}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Box className='view-info'>
                    <Typography component={'h3'} className='title-info'>
                        Thông tin KPI
                    </Typography>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>
                                KPI theo mục tiêu công việc
                            </Typography>

                            <Typography className='text-value'>
                                {dataDetail?.kpi_data?.kpi_id?.name}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>
                                Tiêu chí kết quả cần đạt được
                            </Typography>

                            <Typography className='text-value'>{dataDetail?.expect_work_result}</Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
