import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Mainleft from './Mainleft';
import ListWork from './ListWork';
import FooterCpn from './Footer';

import './index.scss';

export default function DeclarePlan() {
    const initialTree = [
        {
            id: 1001,
            name: 'Quản lý Hoạt động CNTT TĐ',
            month_items: [
                {
                    id: 102,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 1,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 2,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'task',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 3,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'service_desk',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
                {
                    id: 1032,
                    name: 'Triển lãm quân sự',
                    requests: [
                        {
                            id: 195,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 203,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 361,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
        {
            id: 101,
            name: 'Quản lý Hoạt động CNTT',
            month_items: [
                {
                    id: 1062,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 194,
                            code: 'HS.25.10.20.005',
                            name: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 262,
                            code: 'HS.25.10.20.003',
                            name: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 356,
                            code: 'HS.25.10.20.005',
                            name: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
    ];

    const initialPool = [
        {
            id: 1111,
            code: 'HS.25.10.20.009',
            name_request: 'Xin chào',
            type: 'cms',
            execution_start_date: '2025-09-22',
            execution_end_date: '2025-09-22',
        },
        {
            id: 22222,
            code: 'HS.25.10.20.006',
            name_request: 'Phỏng vấn các vị trí còn thiếu trong dự án Phỏng vấn thay thế  ',
            type: 'task',
            execution_start_date: '2025-09-22',
            execution_end_date: '2025-09-22',
        },
    ];

    const [dataTree, setDataTree] = useState(initialTree);
    const [poolRequests, setPoolRequests] = useState(initialPool);

    const removeFromMonth = (tree, monthId, requestId) => {
        return tree.map((cat) => ({
            ...cat,
            month_items: (cat.month_items || []).map((m) =>
                m.id === monthId
                    ? { ...m, requests: (m.requests || []).filter((r) => r.id !== requestId) }
                    : m
            ),
        }));
    };

    const addToMonth = (tree, monthId, request) => {
        return tree.map((cat) => ({
            ...cat,
            month_items: (cat.month_items || []).map((m) =>
                m.id === monthId
                    ? {
                          ...m,
                          requests: Array.isArray(m.requests)
                              ? m.requests.some((r) => r.id === request.id)
                                  ? m.requests
                                  : [...m.requests, request]
                              : [request],
                      }
                    : m
            ),
        }));
    };

    const handleDropToMonth = (e, targetMonthId) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;

            if (source === 'pool') {
                setPoolRequests((prev) => prev.filter((r) => r.id !== request.id));
                setDataTree((prev) => addToMonth(prev, targetMonthId, request));
            } else if (source === 'month') {
                if (sourceMonthId === targetMonthId) return;
                setDataTree((prev) =>
                    addToMonth(
                        removeFromMonth(prev, sourceMonthId, request.id),
                        targetMonthId,
                        request
                    )
                );
            }
        } catch (err) {
            console.log('drop error', err);
        }
    };

    const handleDropToPool = (e) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;
            if (source === 'month') {
                setDataTree((prev) => removeFromMonth(prev, sourceMonthId, request.id));
                setPoolRequests((prev) =>
                    prev.some((r) => r.id === request.id) ? prev : [...prev, request]
                );
            }
        } catch (err) {
            console.log('drop pool error', err);
        }
    };

    return (
        <MainLayout>
            <Box className='wrap-declare-plan'>
                <Header title='Khai báo kế hoạch công việc' />

                <Box className='wrap-rounded rounded'>
                    <Box className='wrap-drag-drop'>
                        <Mainleft dataTree={dataTree} onDropToMonth={handleDropToMonth} />

                        <Box className='main-right rounded'>
                            <ListWork requests={poolRequests} onDropToPool={handleDropToPool} />
                        </Box>
                    </Box>

                    <FooterCpn/>
                </Box>
            </Box>
        </MainLayout>
    );
}
