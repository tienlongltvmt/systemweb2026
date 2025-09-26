import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';

import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import TargetAndKPI from './TargetAndKPI';
import PersonnelList from './PersonnelList';
import PopupViewDetail from './PopupViewDetail';
import PopupDeliverKPI from './PopupDeliverKPI';
import FooterCpn from './Footer';

import './index.scss';

export default function CreateAssignConfig() {
    // Danh sách nhân sự
    const personnel = [
        {
            id: 1,
            name: 'DũngTA',
        },
        {
            id: 2,
            name: 'ThànhNH',
        },
        {
            id: 3,
            name: 'SángNQ',
        },
        {
            id: 4,
            name: 'ChungLD',
        },
        {
            id: 6,
            name: 'TuấnCM',
        },
        {
            id: 7,
            name: 'ThảoNH',
        },
        {
            id: 8,
            name: 'LongPK',
        },
        {
            id: 9,
            name: 'BìnhTD',
        },
        {
            id: 10,
            name: 'DungTR',
        },
        {
            id: 11,
            name: 'ĐươngLD',
        },
        {
            id: 12,
            name: 'LăngLD',
        },
    ];

    // Danh sách KPI
    const targetAndKPI = [
        {
            id: 101,
            name: 'MT.2025.001 - Golive hệ sinh thái SUPPER APP EWH',
            children: [
                {
                    id: 201,
                    name: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng',
                    // là những nhân sự có trạng thái đã giao
                    assignments: [
                        {
                            id: 1, // id nhân sự
                            name: 'DũngTA',
                        },
                    ],
                },
                {
                    id: 202,
                    name: 'Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ',
                    assignments: [
                        {
                            id: 3,
                            name: 'ChungLD',
                        },
                    ],
                },
            ],
        },
        {
            id: 102,
            name: 'Quản lý Triển khai CNTT',
            children: [
                {
                    id: 203,
                    name: 'Hoàn thành trong 1 tháng',
                    assignments: [
                        {
                            id: 3,
                            name: 'ChungLD',
                        },
                    ],
                },
                {
                    id: 204,
                    name: 'Doanh thu 1 tỷ/tháng',
                    assignments: [
                        {
                            id: 3,
                            name: 'ChungLD',
                        },
                    ],
                },
            ],
        }
    ];

    // Tạo cấu trúc bảng: mỗi KPI sẽ có list trạng thái của tất cả nhân sự
    const mergedList = targetAndKPI.map((kpi) => ({
        ...kpi,
        children: kpi.children.map((child) => ({
            ...child,
            persons: personnel.map((p) => {
                const found = child.assignments?.some((a) => a.id === p.id);
                return {
                    ...p,
                    status: found ? 1 : 0, // 1 = Đã giao, 0 = Giao KPI
                };
            }),
        })),
    }));

    // State quản lý KPI cha đang expand
    const [expandedCategories, setExpandedCategories] = useState([]);

    // State quản lý modal PopupViewDetail
    const [openPopup, setOpenPopup] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [selectedKPI, setSelectedKPI] = useState(null);

    // State quản lý modal PopupDeliverKPI
    const [openDeliverKPI, setOpenDeliverKPI] = useState(false);

    // State quản lý modal xác nhận xóa
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useState(false);

    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.children) && category.children.length > 0;
        if (!hasChildren) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

    const handleViewAssigned = (personId, kpiId) => {
        console.log('Xem KPI đã giao cho personId:', personId, 'kpiId:', kpiId);

        // Tìm thông tin person và KPI
        const person = personnel.find(p => p.id === personId);
        const kpi = targetAndKPI
            .flatMap(kpi => kpi.children)
            .find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenPopup(true);
        }
    };

    const handleAssignKPI = (personId, kpiId) => {
        console.log('Giao KPI cho personId:', personId, 'kpiId:', kpiId);

        // Tìm thông tin person và KPI
        const person = personnel.find(p => p.id === personId);
        const kpi = targetAndKPI
            .flatMap(kpi => kpi.children)
            .find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenDeliverKPI(true);
        }
    };

    // Functions cho PopupViewDetail
    const onClose = () => {
        setOpenPopup(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    // Functions cho PopupDeliverKPI
    const onCloseDeliverKPI = () => {
        setOpenDeliverKPI(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    const onEdit = () => {
        console.log('Edit KPI assignment:', selectedPerson, selectedKPI);
        // Logic edit KPI assignment
    };

    const onCacelDelivery = () => {
        console.log('Cancel delivery:', selectedPerson, selectedKPI);
        // Tắt modal PopupViewDetail và mở modal xác nhận xóa
        setOpenPopup(false);
        setOpenDeleteTargetModal(true);
    };

    const onSave = (data) => {
        console.log('Thông tin đã nhập:', data);
        // Logic save data
    };

    const handleConfirmDeleteTarget = () => {
        console.log('Xác nhận xóa KPI assignment:', selectedPerson, selectedKPI);
        // Logic xóa KPI assignment
        setOpenDeleteTargetModal(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // chiều cao header chung toàn website
        pageTitleHeight:  150, // phần Header page
        searchHeight: 90, // thanh search trong Mainleft
        footerHeight: 101, // khu vực footer (zone-bottom)
        showFooter: true,
        padding: 60, // tổng padding/margin dọc
        minHeight: 200,
    });

    return (
        <MainLayout>
            <Box className='create-assign-config'>
                <Header title='Khai báo bảng giao' />

                <Box className='page-content'>
                    <Box className='inner-content'>
                        <TargetAndKPI
                            targetAndKPI={targetAndKPI}
                            expandedCategories={expandedCategories}
                            toggleCategory={toggleCategory}
                            dynamicListHeight={dynamicListHeight}
                        />
                        <PersonnelList
                            data={mergedList}
                            personnel={personnel}
                            expandedCategories={expandedCategories}
                            handleAssignKPI={handleAssignKPI}
                            handleViewAssigned={handleViewAssigned}
                            dynamicListHeight={dynamicListHeight}
                        />
                    </Box>
                </Box>

                <FooterCpn />
            </Box>

            <PopupViewDetail
                open={openPopup}
                onClose={onClose}
                onEdit={onEdit}
                onCacelDelivery={onCacelDelivery}
                onSave={onSave}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
            />

            <PopupDeliverKPI
                open={openDeliverKPI}
                onClose={onCloseDeliverKPI}
                onSave={onSave}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
            />



            {/* Modal xác nhận xóa */}
            <CommonDialog
                open={openDeleteTargetModal}
                onClose={setOpenDeleteTargetModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xác nhận',
                    variant: 'contained',
                    onClick: handleConfirmDeleteTarget,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: () => setOpenDeleteTargetModal(false),
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center', padding: '0 50px' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn đang thực hiện bỏ giao KPI cho user. VUi lòng xác nhận
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
