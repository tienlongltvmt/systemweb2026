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

import {
    getRequestTypesForObjective,
    createObjective,
    applyWithMonthAction,
    getTargetMonth,
    addTargetForMonthAction,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function CreateTarget() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const {
        targetIdFromState,
        activeFromTargetCode,
        componentType,
        yearlyGoal,
        dataTargetSubmenu,
    } = location?.state;

    const [openApplicableMonthModal, setOpenApplicableMonthModal] = useToggle();

    const [openCreateNewTaskModal, setOpenCreateNewTaskModal] = useState(false);
    const [selectedTargetId, setSelectedTargetId] = useState(null);
    const [selectedMonthItem, setSelectedMonthItem] = useState(null);
    const [newMonthGoals, setNewMonthGoals] = useState(['']);

    // State để track item được chọn từ TaskList
    // const [selectedTaskItem, setSelectedTaskItem] = useState(null);

    const listMissionFunction = useSelector((state) => state.targetList?.listMissionFunction);
    const targetId = useSelector((state) => state.targetList?.targetId);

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
    }, []);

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
                    },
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

    // Hàm xử lý search từ FilterVersions
    const handleFilterSearch = (searchParams) => {
        console.log('CreateTarget received search params:', searchParams);
    };

    // Handler để xử lý khi chọn item từ TaskList
    // const handleTaskItemSelect = (itemId, itemData) => {
    //     console.log('CreateTarget - Task item selected:', itemId, itemData);
    //     setSelectedTaskItem(itemData);
    // };

    // Áp dụng tháng
    const handleClickTargetYear = (id) => {
        console.log('CreateTarget - Apply month:', id);
        setSelectedTargetId(id);
        setOpenApplicableMonthModal(!openApplicableMonthModal);
    };

    // Handler để load monthly data của target cũ
    const handleLoadTargetMonthlyData = (target) => {
        console.log('target, ', target);

        if (target.isExistingTarget) {
            const params = {
                login: userInfo.login,
                params: {
                    objective_year_id: target.id,
                },
            };
            dispatch(getTargetMonth(params));
        }
    };

    // Handler để mở modal thêm mới mục tiêu tháng
    const handleCreateNewTask = (item) => {
        console.log('item, ', item);

        setSelectedMonthItem(item);
        setOpenCreateNewTaskModal(true);
    };

    // Handler để đóng modal thêm mới mục tiêu tháng
    const handleCloseCreateNewTaskModal = () => {
        setOpenCreateNewTaskModal(false);
        setSelectedMonthItem(null);
        setNewMonthGoals(['']);
    };

    // Xác nhận lưu mục tiêu mới cho tháng đã chọn
    const handleConfirmCreateNewTask = () => {
        const sanitizedGoals = newMonthGoals
            .map((g) => (g || '').trim())
            .filter((g) => g.length > 0);
        console.log('CreateTarget - Confirm new month goals:', {
            monthId: selectedMonthItem,
            goals: sanitizedGoals,
        });

        console.log('sanitizedGoals, ', sanitizedGoals);

        sanitizedGoals.forEach((element) => {});

        // TODO: Append to monthlyGoalsData[selectedMonthItem] tasks, or call API
        // Không đóng modal để tiếp tục chỉnh sửa nếu cần
        const params = {
            login: userInfo.login,
            params: {
                detail_id: false,
                data: [
                    {
                        month_objective_code: 'muc tieu thang cua muc tieu thang 2-  5',
                        month_objective_name: 'muc tieu thang cua muc tieu thang 2-nam 5',
                        kpi_objective_request_type_month_id: selectedMonthItem.id,
                        month: selectedMonthItem.month,
                        year: selectedMonthItem.year,
                    },
                    {
                        month_objective_code: 'muc tieu thang cua muc tieu thang 2-  6',
                        month_objective_name: 'muc tieu thang cua muc tieu thang 2-nam 6',
                        kpi_objective_request_type_month_id: selectedMonthItem.id,
                        month: selectedMonthItem.month,
                        year: selectedMonthItem.year,
                    },
                ],
            },
        };
        const callback = () => {};
        // dispatch(addTargetForMonthAction({ params, callback }));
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

    return (
        <MainLayout>
            <Box style={{ marginBottom: '22px' }}>
                <h1 className='page-title'>
                    {targetIdFromState ? 'Mục tiêu năm 2025' : 'Khai báo mục tiêu'}
                </h1>

                {targetIdFromState && <BoxStatus status={'0'} />}
            </Box>

            {/* đang fake điều kiện là isDetail để ẩn hiện nội dung  */}
            <FilterVersions
                isDetail={targetIdFromState}
                yearlyGoal={yearlyGoal}
                onSearch={handleFilterSearch}
                disabled={componentType === COMPONENT_TYPE.CREATE}
            />

            <MainCreate
                handleClickTargetYear={handleClickTargetYear}
                onSearchFunction={handleSearchFunction}
                onSearchTargetYearly={handleSearchTargetYearly}
                onLoadTargetMonthlyData={handleLoadTargetMonthlyData}
                onCreateNewTask={handleCreateNewTask}
                activeFromTargetCode={activeFromTargetCode}
                listMissionFunction={listMissionFunction}
                // onTaskItemSelect={handleTaskItemSelect}
                // selectedTaskItem={selectedTaskItem}
                componentType={componentType}
                dataTargetSubmenu={dataTargetSubmenu}
            />

            {/* Popup thêm mới mục tiêu tháng */}
            <CommonDialog
                open={openCreateNewTaskModal}
                onClose={handleCloseCreateNewTaskModal}
                nameDialog={`Thêm mới mục tiêu tháng ${selectedMonthItem?.month}`}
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
                                <Box display={'flex'} alignItems={'start'} style={{ gap: '12px' }}>
                                    <Box style={{ width: '200px' }}>
                                        <InputSearchComponent
                                            value={goal}
                                            setValue={(val) => handleChangeGoalInput(index, val)}
                                            placeholder={'Mã mục tiêu'}
                                            isNoLabel
                                            showSearchIcon={false}
                                            style={{ height: 40 }}
                                        />
                                    </Box>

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
