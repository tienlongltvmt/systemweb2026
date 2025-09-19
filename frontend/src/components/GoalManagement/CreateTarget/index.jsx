import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Typography, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import MainLayout from '@commons/MainLayout';
import FilterVersions from './FilterVersions/index.';
import MainCreate from './MainCreate';
import CommonDialog from '@newCommon/Dialog';
import Checkbox from '@newCommon/Checkbox';
import { icons } from '@assets/index';
import InputSearchComponent from '@commons/InputSearchComponent';
import BoxStatus from '@helpers/BoxStatus';
import { TextFieldDefault } from '@helpers/index';

import './index.scss';
import useToggle from '@newCommon/useToggle';

import { getRequestTypesForObjective, createObjective } from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function CreateTarget() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const { targetIdFromState, activeFromTargetCode, componentType, yearlyGoal } = location?.state;
  
    // State quản lý modal
    // const [openApplicableMonthModal, setOpenApplicableMonthModal] = useState(false);
    const [openApplicableMonthModal, setOpenApplicableMonthModal] = useToggle();

    const [openCreateNewTaskModal, setOpenCreateNewTaskModal] = useState(false);
    const [openEditTargetModal, setOpenEditTargetModal] = useState(false);
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useState(false);
    const [selectedTargetId, setSelectedTargetId] = useState(null);
    const [selectedMonthId, setSelectedMonthId] = useState(null);
    const [editingTarget, setEditingTarget] = useState(null);
    const [deletingTarget, setDeletingTarget] = useState(null);
    // Inputs for "Thêm mới mục tiêu tháng"
    const [newMonthGoals, setNewMonthGoals] = useState(['']);

    const listMissionFunction = useSelector((state) => state.targetList?.listMissionFunction);
    const targetId = useSelector((state) => state.targetList?.targetId);
    console.log('targetId', targetId)

    // Form for edit target modal
    const {
        control: editControl,
        handleSubmit: handleEditSubmit,
        reset: resetEditForm,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            targetCode: '',
            nameTarget: '',
        },
    });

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

    // Get list chức năng nhiệm vụ
    useEffect(() => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: '',
                },
            },
        };
        dispatch(getRequestTypesForObjective(params));
    }, [dispatch]);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: '/home-page' },
            { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
            { label: 'Khai báo', path: PATH_ROUTE.createTarget }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    // Auto create objective when arriving from CREATE flow
    useEffect(() => {
        if (componentType === COMPONENT_TYPE.CREATE && yearlyGoal) {
            const params = {
                login: userInfo.login,
                params: {
                    data: {
                        year: Number(yearlyGoal),
                        department_id: userInfo.department_id,
                    }
                },
            };
            dispatch(createObjective(params));
        }
    }, [componentType, yearlyGoal, dispatch]);

    // Search chức năng nhiệm vụ
    const handleSearchFunction = (searchValue) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: (searchValue || '').trim(),
                },
            },
        };
        dispatch(getRequestTypesForObjective(params));
    };

    // State lưu dữ liệu tháng được chọn
    const [monthlyGoalsData, setMonthlyGoalsData] = useState([]);

    // State để track item được chọn từ TaskList
    const [selectedTaskItem, setSelectedTaskItem] = useState(null);

    // Hàm xử lý search từ FilterVersions
    const handleFilterSearch = (searchParams) => {
        console.log('CreateTarget received search params:', searchParams);
    };

    // Hàm xử lý các sự kiện từ MainCreate
    const handleAddNewTarget = (targetCode, nameTarget) => {
        console.log('CreateTarget - Add new target - targetCode:', targetCode);
        console.log('CreateTarget - Add new target - nameTarget:', nameTarget);
    };

    // Handler để xử lý khi chọn item từ TaskList
    const handleTaskItemSelect = (itemId, itemData) => {
        console.log('CreateTarget - Task item selected:', itemId, itemData);
        setSelectedTaskItem(itemData);
    };

    const handleEditTarget = (targetId) => {
        console.log('CreateTarget - Edit target:', targetId);
        const targetData = { id: targetId, targetCode: 'MT.2025.001', nameTarget: 'Mục tiêu mẫu' }; // Fake data
        setEditingTarget(targetData);
        resetEditForm({
            targetCode: targetData.targetCode,
            nameTarget: targetData.nameTarget,
        });
        setOpenEditTargetModal(true);
    };

    const handleDeleteTarget = (targetId) => {
        console.log('CreateTarget - Delete target:', targetId);
        setDeletingTarget({ id: targetId, name: 'Mục tiêu mẫu' }); // Fake data
        setOpenDeleteTargetModal(true);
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

    // Handler để đóng modal sửa mục tiêu
    const handleCloseEditTargetModal = () => {
        setOpenEditTargetModal(false);
        setEditingTarget(null);
    };

    // Handler để đóng modal xóa mục tiêu
    const handleCloseDeleteTargetModal = () => {
        setOpenDeleteTargetModal(false);
        setDeletingTarget(null);
    };

    // Handler để xác nhận xóa mục tiêu
    const handleConfirmDeleteTarget = () => {
        console.log('CreateTarget - Confirm delete target:', deletingTarget?.id);
        handleCloseDeleteTargetModal();
    };

    // Handler để lưu mục tiêu đã sửa
    const handleSaveEditTarget = (targetCode, nameTarget) => {
        console.log('CreateTarget - Save edited target:', {
            targetCode,
            nameTarget,
            id: editingTarget?.id,
        });
        handleCloseEditTargetModal();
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
            <FilterVersions 
                isDetail={targetIdFromState} 
                yearlyGoal={yearlyGoal} 
                onSearch={handleFilterSearch}
                disabled={
                    componentType === COMPONENT_TYPE.CREATE
                }
            />

            <MainCreate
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
                listMissionFunction={listMissionFunction}
                onTaskItemSelect={handleTaskItemSelect}
                selectedTaskItem={selectedTaskItem}
                componentType={componentType}
            />

            {/* Popup áp dụng tháng */}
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

            {/* Popup thêm mới mục tiêu tháng */}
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

            {/* Popup sửa mục tiêu năm */}
            <CommonDialog
                open={openEditTargetModal}
                onClose={handleCloseEditTargetModal}
                nameDialog='Sửa mục tiêu năm'
                title=''
                maxWidth='sm'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Lưu',
                    variant: 'contained',
                    onClick: handleEditSubmit((data) => {
                        handleSaveEditTarget(data.targetCode, data.nameTarget);
                    }),
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: handleCloseEditTargetModal,
                    width: '128px',
                }}
            >
                <Box>
                    <Box display={'flex'} alignItems={'start'} style={{ gap: '12px' }}>
                        <Box
                            style={{
                                maxWidth: '172px',
                                gap: '12px',
                            }}
                        >
                            <TextFieldDefault
                                title='Mã mục tiêu'
                                placeholder='Mã mục tiêu'
                                control={editControl}
                                name='targetCode'
                                labelMarginBottom={8}
                                error=''
                                disabled
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                titleWrapperStyle={{ marginBottom: 8 }}
                            />
                        </Box>

                        <Box flex={1}>
                            <TextFieldDefault
                                title='Tên mục tiêu'
                                placeholder='Tên mục tiêu'
                                control={editControl}
                                name='nameTarget'
                                labelMarginBottom={8}
                                error=''
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                titleWrapperStyle={{ marginBottom: 8 }}
                            />
                        </Box>
                    </Box>
                </Box>
            </CommonDialog>

            {/* Modal xác nhận xóa mục tiêu */}
            <CommonDialog
                open={openDeleteTargetModal}
                onClose={handleCloseDeleteTargetModal}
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
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeleteTarget,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCloseDeleteTargetModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có muốn xóa mục tiêu này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
