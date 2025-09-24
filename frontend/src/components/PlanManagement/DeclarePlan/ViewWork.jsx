import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { showDefaultImpact } from '@commons/utils';
import TableCellIcon from '@helpers/TableCellIcon';
import BoxStatusWork from '@helpers/BoxStatusWork';

import { convertDateStringToLocal } from '@constants/shared';

export default function ViewWork() {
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
                Công việc / <span style={{color: '#005FAF'}}>HS.25.10.20.005</span>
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
                    Triển khai giai đoạn 1 của dự án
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
                            HCNS.25.001
                        </Typography>

                        <BoxStatusWork status={'waiting_done'} />
                    </Box>
                </Box>
            </Box>

            <Box className='wrap-view-info' mb={0}>
                <Box className='view-info' style={{marginBottom: '20px'}}>
                    <Typography component={'h3'} className='title-info'>
                        Thông tin chung
                    </Typography>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Nhóm chức năng</Typography>
                            <Typography className='text-value'>HCNS</Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Chức năng/Nhiệm vụ</Typography>
                            <Typography className='text-value'>
                                Xây dựng CNNV của EWH và CTTV
                            </Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Dự án</Typography>
                            <Typography className='text-value'>
                                Tổ chức họp giữa các phòng ban và
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Loại công việc</Typography>
                            <Typography className='text-value'>
                                Tổ chức họp giữa các phòng ban và
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Mức độ quan trọng</Typography>
                            <TableCellIcon
                                isStatusWork
                                iconStyles={{
                                    width: 24,
                                    height: 24,
                                }}
                                txtStyles={{
                                    color: '#EE0000',
                                }}
                                listIconCell={[
                                    showDefaultImpact(String(3))
                                ]}
                            />
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian bắt đầu</Typography>
                            <Typography className='text-value'>
                                {
                                    convertDateStringToLocal('2025-08-13T09:36:00.000Z')
                                }
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>SLA</Typography>
                            <Typography className='text-value'>
                                51h30
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Deadline</Typography>
                            <Typography className='text-value'>
                                {convertDateStringToLocal('2025-08-13T09:36:00.000Z')}
                            </Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian thực hiện</Typography>
                            <Typography className='text-value'>
                                {
                                    convertDateStringToLocal('2025-08-13T09:36:00.000Z') + ' ' + '-' + ' ' + convertDateStringToLocal('2025-12-13T09:36:00.000Z')
                                }
                            </Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Kết quả đạt được</Typography>
                            <Typography className='text-value'>
                                Hoàn thành công việc, Nhận đánh giá tốt từ các phòng ban liên quan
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
                            <Typography className='text-key'>KPI theo mục tiêu công việc</Typography>
                            <Typography className='text-value'>HCNS</Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Tiêu chí kết quả cần đạt được</Typography>
                            <Typography className='text-value'>
                                Xây dựng CNNV của EWH và CTTV
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
        </Box>
    );
}
