import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Box, Typography, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import MainLayout from '@commons/MainLayout';
import FilterVersions from './FilterVersions/index.';
import MainCreate from './MainCreate';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import InputSearchComponent from '@commons/InputSearchComponent';
import BoxStatus from '@helpers/BoxStatus';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import useToggle from '@newCommon/useToggle';
import { useParams } from 'react-router-dom';
import {
    getRequestTypesForObjective,
    getTargetMonth,
    addTargetForMonthAction,
    getDetailTargetAction,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, STATE } from '@components/GoalManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Overview from './Overview'

export default function CreateTarget() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();

    const DEFAULT_COMPONENT_TYPE = COMPONENT_TYPE.DETAIL;
    const componentType = location?.state?.componentType || DEFAULT_COMPONENT_TYPE;
    const dataTargetSubmenu = location?.state?.dataTargetSubmenu || null;
    const state = location?.state?.state || '';

    const [openOverview, setOpenOverview] = useState(false);
    const [openApplicableMonthModal, setOpenApplicableMonthModal] = useToggle();
    const [openCreateNewTaskModal, setOpenCreateNewTaskModal] = useState(false);
    const [selectedTargetId, setSelectedTargetId] = useState(null);
    const [selectedMonthItem, setSelectedMonthItem] = useState(null);
    const [newMonthGoals, setNewMonthGoals] = useState(['']);
    const [componentTypeNew, setComponentTypeNew] = useState(componentType || DEFAULT_COMPONENT_TYPE);

    const isReadOnly = [COMPONENT_TYPE.DETAIL, COMPONENT_TYPE.TARGET_SUBMENU].includes(
        componentTypeNew || state !== STATE.DRAFF
    );

    const listMissionFunction = useSelector((state) => state.targetList?.listMissionFunction);
    const isLoadingDetail = useSelector((state) => state?.targetList?.status?.isLoadingDetail);
    const isLoadingMission = useSelector((state) => state.targetList?.status?.isLoadingMission);
    const detailData = useSelector((state) => state?.targetList?.detailData);

    // Ref để đo chiều cao FilterVersions thực tế
    const filterVersionsRef = useRef(null);
    const { id } = useParams();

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
        handleSearchFunction();
        const params = {
            login: userInfo.login,
            id,
        };
        dispatch(getDetailTargetAction({ params }));
    }, []);

    //

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
                { label: isReadOnly ? 'Xem chi tiết' : 'Khai báo', path: PATH_ROUTE.createTarget },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET' });
        };
    }, []);

    const handleOpenOverview = () => {
        console.log('dataTargetSubmenu in CreateTarget:', dataTargetSubmenu);
        setOpenOverview(true);
    }

    const handleCloseOverview = () => {
        setOpenOverview(false);
    }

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

    // Áp dụng tháng
    const handleClickTargetYear = (id) => {
        setSelectedTargetId(id);
        setOpenApplicableMonthModal(!openApplicableMonthModal);
    };

    // Handler để load monthly data của target cũ
    const handleLoadTargetMonthlyData = (target) => {
        setSelectedTargetId(target.id);
        const params = {
            login: userInfo.login,
            params: {
                objective_year_id: target.id,
            },
        };
        dispatch(getTargetMonth(params));
    };

    // Handler để mở modal thêm mới mục tiêu tháng
    const handleCreateNewTask = (item) => {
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

        const params = {
            login: userInfo.login,
            params: {
                item_id: false,
                data: {
                    month: String(selectedMonthItem.month),
                    objective_year_id: selectedTargetId,
                    name_list: sanitizedGoals,
                },
            },
        };
        const callback = () => {
            handleCloseCreateNewTaskModal();
            const params = {
                login: userInfo.login,
                params: {
                    objective_year_id: selectedTargetId,
                },
            };
            dispatch(getTargetMonth(params));
        };
        dispatch(addTargetForMonthAction({ params, callback }));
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

    const renderTitle = () => {
        const isTarget = [COMPONENT_TYPE.TARGET_SUBMENU, COMPONENT_TYPE.DETAIL].includes(componentTypeNew);

        if (isTarget) {
            const { name } = detailData || {};
            return `${name ? `${name}` : ''}`;
        }

        return 'Khai báo mục tiêu';
    };

    const findBoxId = () => {
        if (componentTypeNew === COMPONENT_TYPE.TARGET_SUBMENU)
            return dataTargetSubmenu?.state;
        else return detailData?.state;
    };

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoadingMission || isLoadingDetail} />

            <Box style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '22px' }}>
                <Box>
                    <h1 className='page-title'>{renderTitle()}</h1>

                    <Box style={{ display: 'flex', gap: 16,  }}>
                        <Box>
                            <BoxStatus status={findBoxId()} />
                        </Box>

                        {detailData?.request_id?.id > 0 && (
                            <Box display="flex" alignItems="center">
                                <Typography
                                    style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}
                                >
                                    Mã tờ trình:
                                </Typography>
                                <Typography
                                    style={{
                                        color: '#005FAF',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                    }}
                                    onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${detailData?.request_id?.id}`, '_blank')}
                                >
                                    {detailData?.request_id?.name}
                                </Typography>
                            </Box>
                        )}
                    </Box>
                </Box>

                <ButtonContainer
                    styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                    style={{
                        backgroundColor: '#005FAF',
                        borderRadius: '50px',
                        padding: '10px 24px',
                        height: 'auto',
                        alignSelf: 'start',
                    }}
                    title='Tổng quan'
                    onClick={handleOpenOverview}
                />
            </Box>

            <FilterVersions componentType={componentTypeNew} dataTargetSubmenu={dataTargetSubmenu} />

            <MainCreate
                isReadOnly={isReadOnly}
                handleClickTargetYear={handleClickTargetYear}
                onSearchFunction={handleSearchFunction}
                onLoadTargetMonthlyData={handleLoadTargetMonthlyData}
                onCreateNewTask={handleCreateNewTask}
                listMissionFunction={listMissionFunction}
                // onTaskItemSelect={handleTaskItemSelect}
                // selectedTaskItem={selectedTaskItem}
                selectedTargetYearId={selectedTargetId}
                componentType={componentTypeNew}
                setComponentTypeNew={setComponentTypeNew}
                dataTargetSubmenu={dataTargetSubmenu}
                filterVersionsRef={filterVersionsRef}
                idFromUrl={id}
            />
            
            {/* Popup tổng quan */}
            <Overview 
                open={openOverview}
                onClose={handleCloseOverview}
                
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
                                {/* <Box display={'flex'} alignItems={'start'} style={{ gap: '12px' }}>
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
                                            style={{ height: f40 }}
                                        />
                                    </Box>
                                </Box> */}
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
