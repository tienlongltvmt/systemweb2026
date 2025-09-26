import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { showDefaultImpact } from '@commons/utils';
import TableCellIcon from '@helpers/TableCellIcon';
import BoxStatusWork from '@helpers/BoxStatusWork';

import { convertDateStringToLocal } from '@constants/shared';
import ImpactComponent from '@newCommon/ImpactComponent';

export default function ViewWork(props) {
    const { dataDetail } = props;

    const concatKpiNames = (field) => {
        if (!Array.isArray(dataDetail?.kpi_data)) return '';

        const names = dataDetail?.kpi_data.map((item) => item?.[field]?.name).filter(Boolean);
        if (names.length === 0) return '';
        if (names.length === 1) return names[0];

        return names.join('; ');
    };
    return (
        <Box className='view-target'>
            <Typography
                style={{
                    fontSize: '12px',
                    color: '#677383',
                    fontWeight: '500',
                    marginBottom: '12px',
                }}
            >
                Công việc / <span style={{ color: '#005FAF' }}>{dataDetail?.name}</span>
            </Typography>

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
                            }}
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
                            {/* <TableCellIcon
                                isStatusWork
                                iconStyles={{
                                    width: 24,
                                    height: 24,
                                }}
                                txtStyles={{
                                    color: '#EE0000',
                                }}
                                listIconCell={[
                                    showDefaultImpact(
                                        String(
                                            dataDetail?.default_impact?.find((item) => item?.active)
                                                ?.name
                                        )
                                    ),
                                ]}
                            /> */}
                            <ImpactComponent type={dataDetail?.default_impact?.code} />
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian bắt đầu</Typography>
                            <Typography className='text-value'>
                                {dataDetail?.bas_from_date
                                    ? convertDateStringToLocal(dataDetail?.bas_from_date)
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
                                {convertDateStringToLocal('2025-08-13T09:36:00.000Z') +
                                    ' ' +
                                    '-' +
                                    ' ' +
                                    convertDateStringToLocal('2025-12-13T09:36:00.000Z')}
                            </Typography>
                        </Box>
                    </Box>

                    {/* <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Kết quả đạt được</Typography>
                            <Typography className='text-value'>
                                Hoàn thành công việc, Nhận đánh giá tốt từ các phòng ban liên quan
                            </Typography>
                        </Box>
                    </Box> */}
                </Box>

                {/* kpi_data có thể trả về length > 1 ++ chuỗi kpiId.name} */}
                {/* kpi_data có thể trả về length > 1 ++ chuỗi kpi_criteria_id.name} */}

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
                                {concatKpiNames('kpi_id')}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>
                                Tiêu chí kết quả cần đạt được
                            </Typography>
                            <Typography className='text-value'>
                                {concatKpiNames('kpi_criteria_id')}
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
