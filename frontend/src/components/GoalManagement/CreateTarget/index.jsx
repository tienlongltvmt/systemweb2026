import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Typography, Button } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import FilterVersions from './FilterVersions/index.';
import MainCreate from './MainCreate';
import CommonDialog from '@newCommon/Dialog';
import Checkbox from '@newCommon/Checkbox';
import { icons } from '@assets/index';
import InputSearchComponent from '@commons/InputSearchComponent';
import BoxStatus from '@helpers/BoxStatus';

import './index.scss';
import useToggle from '@newCommon/useToggle';

export default function CreateTarget() {
    const location = useLocation();
    const { targetIdFromState, activeFromTargetCode } = location?.state;

    console.log('targetIdFromState, ', targetIdFromState);
    console.log('activeFromTargetCode, ', activeFromTargetCode);

    // State quản lý modal
    // const [openApplicableMonthModal, setOpenApplicableMonthModal] = useState(false);
    const [openApplicableMonthModal, setOpenApplicableMonthModal] = useToggle();

    const [openCreateNewTaskModal, setOpenCreateNewTaskModal] = useState(false);
    const [selectedTargetId, setSelectedTargetId] = useState(null);
    const [selectedMonthId, setSelectedMonthId] = useState(null);
    // Inputs for "Thêm mới mục tiêu tháng"
    const [newMonthGoals, setNewMonthGoals] = useState(['']);

    // State quản lý các tháng
    const [selectAll, setSelectAll] = useState(true);
    const [selectedMonths, setSelectedMonths] = useState({
        1: true,
        2: true,
        3: true,
        4: true,
        5: true,
        6: true,
        7: true,
        8: true,
        9: true,
        10: true,
        11: true,
        12: true,
    });

    // State lưu dữ liệu tháng được chọn
    const [monthlyGoalsData, setMonthlyGoalsData] = useState([]);

    // Hàm xử lý search từ FilterVersions
    const handleFilterSearch = (searchParams) => {
        console.log('CreateTarget received search params:', searchParams);
    };

    // Hàm xử lý các sự kiện từ MainCreate
    const handleAddNewTarget = (targetCode, nameTarget) => {
        console.log('CreateTarget - Add new target - targetCode:', targetCode);
        console.log('CreateTarget - Add new target - nameTarget:', nameTarget);
    };

    const handleEditTarget = (targetId) => {
        console.log('CreateTarget - Edit target:', targetId);
    };

    const handleDeleteTarget = (targetId) => {
        console.log('CreateTarget - Delete target:', targetId);
    };

    // Áp dụng tháng
    const handleApplicableMonth = (targetId) => {
        console.log('CreateTarget - Apply month:', targetId);
        setSelectedTargetId(targetId);
        setOpenApplicableMonthModal(!openApplicableMonthModal);
    };

    // Handler để clear monthly data khi chọn task mới
    const handleClearMonthlyData = () => {
        setMonthlyGoalsData([]);
    };

    // Handler để load monthly data của target cũ
    const handleLoadTargetMonthlyData = (target) => {
        console.log('CreateTarget - Load monthly data for target:', target);

        if (target.isExistingTarget) {
            // Target đã tồn tại - load monthly data từ API
            console.log('Loading existing target monthly data for:', target.id);

            // TODO: Gọi API để lấy monthly data của target này
            // Tạm thời tạo fake data để test
            const existingMonthlyData = [
                {
                    id: 1,
                    title: 'Tháng 1',
                    tasks: [{ id: target.id, title: target.title, count: 0 }],
                },
                {
                    id: 2,
                    title: 'Tháng 2',
                    tasks: [{ id: target.id, title: target.title, count: 0 }],
                },
                {
                    id: 3,
                    title: 'Tháng 3',
                    tasks: [{ id: target.id, title: target.title, count: 0 }],
                },
            ];

            setMonthlyGoalsData(existingMonthlyData);
        } else {
            // Target mới - clear monthly data
            console.log('New target selected, clearing monthly data');
            setMonthlyGoalsData([]);
        }
    };

    const handleSearchFunction = (searchValue) => {
        console.log('CreateTarget - Search function:', searchValue);
    };

    // Handler để mở modal thêm mới mục tiêu tháng
    const handleCreateNewTask = (monthId) => {
        console.log('CreateTarget - Create new task for month:', monthId);
        setSelectedMonthId(monthId);
        setOpenCreateNewTaskModal(true);
    };

    // Handler để đóng modal thêm mới mục tiêu tháng
    const handleCloseCreateNewTaskModal = () => {
        setOpenCreateNewTaskModal(false);
        setSelectedMonthId(null);
        setNewMonthGoals(['']);
    };

    // Xác nhận lưu mục tiêu mới cho tháng đã chọn
    const handleConfirmCreateNewTask = () => {
        const sanitizedGoals = newMonthGoals
            .map((g) => (g || '').trim())
            .filter((g) => g.length > 0);
        console.log('CreateTarget - Confirm new month goals:', {
            monthId: selectedMonthId,
            goals: sanitizedGoals,
        });
        // TODO: Append to monthlyGoalsData[selectedMonthId] tasks, or call API
        // Không đóng modal để tiếp tục chỉnh sửa nếu cần
    };

    // Handlers for dynamic goal inputs in create-new-task modal
    const handleChangeGoalInput = (index, value) => {
        setNewMonthGoals((prev) => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
    };

    const handleAddGoalInput = () => {
        setNewMonthGoals((prev) => [...prev, '']);
    };

    const handleRemoveGoalInput = (index) => {
        setNewMonthGoals((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSearchTargetYearly = (searchValue) => {
        console.log('CreateTarget - Search target yearly:', searchValue);
    };

    // Handlers cho modal
    const handleCloseApplicableMonthModal = () => {
        setOpenApplicableMonthModal(!openApplicableMonthModal);
        setSelectedTargetId(null);
    };

    // Handlers cho checkbox logic
    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        const newSelectedMonths = {};
        for (let i = 1; i <= 12; i++) {
            newSelectedMonths[i] = checked;
        }
        setSelectedMonths(newSelectedMonths);
    };

    const handleSelectMonth = (month, checked) => {
        const newSelectedMonths = { ...selectedMonths, [month]: checked };
        setSelectedMonths(newSelectedMonths);

        // Kiểm tra xem có phải tất cả tháng đều được chọn không
        const allSelected = Object.values(newSelectedMonths).every((value) => value === true);
        setSelectAll(allSelected);
    };

    const handleConfirmApplicableMonth = () => {
        // Lấy danh sách các tháng đã được chọn
        const checkedMonths = Object.keys(selectedMonths)
            .filter((month) => selectedMonths[month])
            .map((month) => parseInt(month));

        console.log('CreateTarget - Confirm apply month for target:', selectedTargetId);
        console.log('CreateTarget - Selected months:', checkedMonths);

        // Tạo dữ liệu tháng từ danh sách tháng được chọn
        const newMonthlyGoalsData = checkedMonths.map((month) => ({
            id: month,
            title: `Tháng ${month}`,
            tasks: [], // Có thể thêm tasks sau này
        }));

        // Cập nhật state với dữ liệu tháng mới
        setMonthlyGoalsData(newMonthlyGoalsData);

        // Không cần gọi onAddMonthsToFakeData vì đã cập nhật monthlyGoalsData

        // Đóng modal sau khi xử lý
        handleCloseApplicableMonthModal();
    };

    return (
        <MainLayout>
            <Box style={{ marginBottom: '22px' }}>
                <h1 className='page-title'>
                    {targetIdFromState ? `Mục tiêu năm 2025` : 'Khai báo mục tiêu'}
                </h1>

                {targetIdFromState && <BoxStatus status={'0'} />}
            </Box>

            {/* đang fake điều kiện là isDetail để ẩn hiện nội dung  */}
            <FilterVersions isDetail={targetIdFromState} onSearch={handleFilterSearch} />

            <MainCreate
                onAddNewTarget={handleAddNewTarget}
                onEditTarget={handleEditTarget}
                onDeleteTarget={handleDeleteTarget}
                onApplicableMonth={handleApplicableMonth}
                onSearchFunction={handleSearchFunction}
                onSearchTargetYearly={handleSearchTargetYearly}
                monthlyGoalsData={monthlyGoalsData}
                onClearMonthlyData={handleClearMonthlyData}
                onLoadTargetMonthlyData={handleLoadTargetMonthlyData}
                onCreateNewTask={handleCreateNewTask}
                activeFromTargetCode={activeFromTargetCode}
            />

            {/* Modal áp dụng tháng */}
            <CommonDialog
                open={openApplicableMonthModal}
                onClose={handleCloseApplicableMonthModal}
                nameDialog='Áp dụng tháng'
                title=''
                maxWidth='md'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Áp dụng',
                    variant: 'contained',
                    onClick: handleConfirmApplicableMonth,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: handleCloseApplicableMonthModal,
                    width: '128px',
                }}
            >
                <Box>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 500,
                            marginBottom: '16px',
                        }}
                    >
                        Vui lòng chọn các tháng để áp dụng mục tiêu
                    </Typography>

                    <Box
                        className='wrap-checkbox-month'
                        style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                    >
                        <Checkbox
                            checked={selectAll}
                            onChange={(e) => handleSelectAll(e.target.checked)}
                            showLabel={true}
                            label='Chọn tất cả'
                            labelStyle={{
                                fontSize: '16px',
                                color: '#151515',
                                fontWeight: 500,
                            }}
                        />

                        <Box
                            className='wrap-checkbox-month-item'
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(3, 1fr)',
                                gap: '7px',
                            }}
                        >
                            {Array.from({ length: 12 }, (_, index) => {
                                const month = index + 1;
                                return (
                                    <Checkbox
                                        key={month}
                                        checked={selectedMonths[month]}
                                        onChange={(e) => handleSelectMonth(month, e.target.checked)}
                                        showLabel={true}
                                        label={`Tháng ${month}`}
                                        labelStyle={{
                                            fontSize: '16px',
                                            color: '#151515',
                                            fontWeight: 500,
                                        }}
                                    />
                                );
                            })}
                        </Box>
                    </Box>
                </Box>
            </CommonDialog>

            {/* Modal thêm mới mục tiêu tháng */}
            <CommonDialog
                open={openCreateNewTaskModal}
                onClose={handleCloseCreateNewTaskModal}
                nameDialog={`Thêm mới mục tiêu tháng ${selectedMonthId}`}
                title=''
                maxWidth='sm'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Lưu',
                    variant: 'contained',
                    onClick: handleConfirmCreateNewTask,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: handleCloseCreateNewTaskModal,
                    width: '128px',
                }}
            >
                <Box>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 500,
                            marginBottom: '16px',
                        }}
                    >
                        Mục tiêu
                    </Typography>

                    <Box>
                        {newMonthGoals.map((goal, index) => (
                            <Box
                                key={index}
                                display='flex'
                                alignItems='center'
                                style={{ gap: 8, marginBottom: 12 }}
                            >
                                <Box style={{ flex: 1 }}>
                                    <InputSearchComponent
                                        value={goal}
                                        setValue={(val) => handleChangeGoalInput(index, val)}
                                        placeholder={'Nhập mục tiêu'}
                                        isNoLabel
                                        showSearchIcon={false}
                                        style={{ height: 40 }}
                                    />
                                </Box>
                                {index > 0 && (
                                    <img
                                        src={icons?.iconClose2}
                                        alt='remove'
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => handleRemoveGoalInput(index)}
                                    />
                                )}
                            </Box>
                        ))}

                        <Button
                            onClick={handleAddGoalInput}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0',
                                background: 'transparent',
                                color: '#005FAF',
                                fontSize: '14px',
                                fontWeight: '500',
                                textTransform: 'math-auto',
                            }}
                        >
                            <img src={icons?.iconPlusBlue} alt='#' style={{ marginRight: '8px' }} />
                            Thêm mục tiêu
                        </Button>
                    </Box>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
