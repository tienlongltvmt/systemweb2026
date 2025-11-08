import React, { useRef, useState } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import ZoneLeft from './ZoneLeft';
import ZoneRight from './ZoneRight';
import Footer from './Footer';

import './index.scss';

// Initial treeData
const initialTreeData = [
    {
        id: 142,
        name: 'Tên MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        code: 'Mã MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        month_items: [
            {
                id: 165,
                name: '0101_1',
                code: 'MT.25.11.001',
                requests: [],
            },
            {
                id: 1659,
                name: '0101_2',
                code: 'MT.25.12.002',
                requests: [],
            },
        ],
    },
    {
        id: 14265,
        name: 'Tên MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        code: 'Mã MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        month_items: [
            {
                id: 1365,
                name: '0101_1',
                code: 'MT.25.11.001',
                requests: [],
            },
        ],
    },
    {
        id: 143,
        name: 'Tên MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        code: 'Mã MT năm thứ 1 theo CNNV [01.01.02] Quy định, quy trình, chính sách có liên quan đến quản trị, đào tạo và phát triển văn hóa',
        month_items: [],
    },
];

// Initial KPI list
const initialKpiList = [
    {
        id: 1,
        group: 'Công nghệ thông tin',
        items: [
            {
                id: 1464,
                kpi_request: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm',
                weight: null,
                target: null,
                value: null,
                unit_measure: '%',
                kpi_type: 'negative',
                measurement_method: 'count'
            },
            {
                id: 1532,
                kpi_request: 'Tỷ lệ downtime ngoài kế hoạch máy chủ EW',
                weight: null,
                target: null,
                value: null,
                unit_measure: null,
                kpi_type: null,
                measurement_method: null
            },
            {
                id: 1465,
                kpi_request: 'Tỷ lệ các CRs được hoàn thành đúng tiến độ',
                weight: null,
                target: null,
                value: null,
                unit_measure: null,
                kpi_type: null,
                measurement_method: null
            },
            {
                id: 164,
                kpi_request: 'Tỷ lệ hoàn thành các hạng mục dự án CNNT',
                weight: null,
                target: null,
                value: null,
                unit_measure: null,
                kpi_type: null,
                measurement_method: null
            },
        ],
    },
    {
        id: 2,
        group: 'Nhân sự',
        items: [
            {
                id: 1054,
                kpi_request: 'Tỷ lệ các CRs được hoàn thành đúng tiến độ',
                weight: null,
                target: null,
                value: null,
                unit_measure: null,
                kpi_type: null,
                measurement_method: null
            }
        ],
    },
];

export default function CreateKPI() {
    const zoneLeftRef = useRef(null);
    const [treeData, setTreeData] = useState(initialTreeData);

    /* Hàm xử lý lưu nháp */
    const handleSaveDraft = (formValues) => {
        console.log('[CreateKPI] Form values from ZoneLeft:', formValues);
        // Xử lý lưu nháp ở đây
    };

    // Lấy danh sách tất cả KPI IDs đã được kéo sang (trong requests)
    const getUsedKpiIds = () => {
        const usedIds = new Set();
        treeData.forEach((category) => {
            category.month_items?.forEach((monthItem) => {
                monthItem.requests?.forEach((kpi) => {
                    usedIds.add(kpi.id);
                });
            });
        });
        return usedIds;
    };

    // Filter KPI list để ẩn những KPI đã được kéo sang (nhưng vẫn hiển thị group để có thể drop vào)
    const getAvailableKpiList = () => {
        const usedIds = getUsedKpiIds();
        return initialKpiList.map((group) => ({
            ...group,
            items: group.items.filter((item) => !usedIds.has(item.id)),
        }));
    };

    // Handle drop KPI từ ZoneRight sang ZoneLeft
    const handleDropToMonthItem = (e, targetMonthItemId) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.kpi) {
                return;
            }

            const { source, kpi, groupId } = payload;

            if (source === 'kpi-list') {
                // Tìm month item target
                setTreeData((prev) => {
                    const newTreeData = prev.map((category) => ({
                        ...category,
                        month_items: category.month_items.map((monthItem) => {
                            if (monthItem.id === targetMonthItemId) {
                                // Kiểm tra xem KPI đã tồn tại chưa
                                const exists = monthItem.requests?.some((r) => r.id === kpi.id);
                                if (!exists) {
                                    // Lưu groupId gốc vào KPI để có thể kéo ngược lại
                                    return {
                                        ...monthItem,
                                        requests: [...(monthItem.requests || []), { ...kpi, originalGroupId: groupId }],
                                    };
                                }
                            }
                            return monthItem;
                        }),
                    }));
                    return newTreeData;
                });
            }
        } catch (error) {
            console.error('Error handling drop:', error);
        }
    };

    // Handle drop KPI từ ZoneLeft về ZoneRight
    const handleDropToKpiList = (e, targetGroupId) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.kpi) return;

            const { source, kpi, monthItemId } = payload;

            if (source === 'month-item') {
                // Sử dụng originalGroupId nếu có, nếu không thì dùng targetGroupId
                const groupId = kpi.originalGroupId || targetGroupId;
                // Xóa KPI khỏi month item - KPI sẽ tự động xuất hiện lại ở ZoneRight khi filter
                setTreeData((prev) => {
                    const newTreeData = prev.map((category) => ({
                        ...category,
                        month_items: category.month_items.map((monthItem) => {
                            if (monthItem.id === monthItemId) {
                                return {
                                    ...monthItem,
                                    requests: monthItem.requests?.filter((r) => r.id !== kpi.id) || [],
                                };
                            }
                            return monthItem;
                        }),
                    }));
                    return newTreeData;
                });
            }
        } catch (error) {
            console.error('Error handling drop:', error);
        }
    };

    return (
        <MainLayout>
            <Box className='wrap-create-kpi'>
                <Header />

                <Box className='wrap-rounded rounded'>
                    <Box className='wrap-drag-drop'>
                        <ZoneLeft 
                            ref={zoneLeftRef} 
                            treeData={treeData}
                            onDropToMonthItem={handleDropToMonthItem}
                        />

                        <ZoneRight 
                            kpiList={getAvailableKpiList()}
                            onDropToKpiList={handleDropToKpiList}
                        />
                    </Box>
                    
                    <Footer 
                        zoneLeftRef={zoneLeftRef} 
                        onSaveDraft={handleSaveDraft}
                    />
                </Box>
            </Box>
        </MainLayout>
    );
}
