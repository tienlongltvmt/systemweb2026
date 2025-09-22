import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { icons } from '@assets/index';
import InputSearchOutline from '@commons/InputSearchOutline';
import TaskList from './TaskList';
import AddNewTarget from './AddNewTarget';
import NewAdditionList from './NewAdditionList';
import InputSearchComponent from '@commons/InputSearchComponent';
import { useHistory } from 'react-router-dom';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Button } from '@mui/material';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import { getChildTargetAction } from '@services/actions/targetList';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function MainCreate(props) {
    const {
        handleClickTargetYear,
        onSearchFunction,
        onSearchTargetYearly,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        activeFromTargetCode,
        listMissionFunction,
        // onTaskItemSelect,
        // selectedTaskItem,
        componentType,
        // dataTargetSubmenu,
    } = props;

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const history = useHistory();

    const [searchValue, setSearchValue] = useState('');
    const [targetYearly, setTargetYearly] = useState('');
    const [selectedTaskItem, setSelectedTaskItem] = useState(null);

    const [selectedTarget, setSelectedTarget] = useState();
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const isLoadingDetail = useSelector((state) => state?.targetList?.status.isLoadingDetail);
    const isLoadingChild = useSelector((state) => state?.targetList?.status.isLoadingChild);
    const childData = useSelector((state) => state?.targetList?.childData);
    const targetMonthList = useSelector((state) => state?.targetList?.targetMonthList);
    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);

    const handleSearch = () => {
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        console.log('Searching for targetYearly:', targetYearly);
        onSearchTargetYearly?.(targetYearly);
    };

    const handleTargetClick = (target) => {
        console.log('handleTargetClick - target:', target);
        onLoadTargetMonthlyData?.(target);
    };

    const handleCreateNewTask = (item) => {
        onCreateNewTask?.(item);
    };

    const getChildTarget = (subItemId) => {
        console.log('detailData, ', detailData);

        const params = {
            login: userInfo.login,
            params: {
                type_id: subItemId,
                objective_id:
                    componentType === COMPONENT_TYPE.CREATE
                        ? targetObjectCaseAdd.id
                        : detailData?.id,
            },
        };
        dispatch(getChildTargetAction(params));
    };

    // console.log('dataTargetSubmenu:', dataTargetSubmenu);

    // useEffect(() => {
    //     if (componentType === COMPONENT_TYPE.TARGET_SUBMENU) {
    //         setSelectedTaskItem(dataTargetSubmenu);
    //     }
    // }, [dataTargetSubmenu]);

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
        console.log('xxxx');

        setSelectedTarget(subItemData);

        //call api o day detailData
        getChildTarget(subItemId);

        // Gọi callback để notify parent component
        // onTaskItemSelect?.(subItemId, subItemData);
        setSelectedTaskItem(subItemData);
    };

    const handCancel = () => {
        console.log('handCancel');
    };

    const handSaveDraft = () => {
        console.log('handSaveDraft');
    };

    const handSave = () => {
        console.log('handSave');
    };

    const handleClose = () => {
        history.push({
            pathname: PATH_ROUTE.targetList,
        });
    };

    return (
        <>
            <LoadingHelper openDialog={isLoadingDetail || isLoadingChild} />
            <Box className='main-create'>
                <Box className='zone-content'>
                    <Box className='func-task'>
                        <Box className='search-crtl'>
                            <InputSearchOutline
                                value={searchValue}
                                setValue={setSearchValue}
                                placeholder='Chức năng - Nhiệm vụ'
                                handleSearch={handleSearch}
                            />
                        </Box>
                        <Box className='list-func'>
                            <TaskList
                                dataSrc={listMissionFunction}
                                onSubItemClick={handleSubItemClick}
                            />
                        </Box>
                    </Box>

                    <Box
                        className='wrap-goal'
                        style={{
                            background: targetMonthList?.length > 0 ? '#F6F6F6' : '#fff',
                            borderTopLeftRadius: '16px',
                            borderTopRightRadius: '16px',
                        }}
                    >
                        <Box
                            className='yearly-goal'
                            style={{
                                width: targetMonthList?.length > 0 ? '469px' : '100%',
                            }}
                        >
                            <Box className='search-crtl'>
                                <InputSearchOutline
                                    value={targetYearly}
                                    setValue={setTargetYearly}
                                    placeholder='Mục tiêu năm'
                                    handleSearch={handleSearchTargetYearly}
                                    disabled={!selectedTaskItem}
                                />
                            </Box>

                            {/* Nếu là bản nháp sẽ ẩn đi, hiển thị lại  chỉnh sửa*/}
                            <AddNewTarget
                                className={targetMonthList?.length > 0 ? 'with-monthly-goals' : ''}
                                selectedTarget={selectedTarget}
                                disabled={!selectedTaskItem}
                                getChildTarget={getChildTarget}
                                componentType={componentType}
                            />

                            <NewAdditionList
                                handleClickTargetYear={handleClickTargetYear}
                                componentType={componentType}
                                listTarget={childData}
                                selectedTarget={selectedTarget}
                                onTargetClick={handleTargetClick}
                                getChildTarget={getChildTarget}
                            />
                        </Box>
                        {targetMonthList?.length > 0 && (
                            <Box className='monthly-goals'>
                                <Box className='wrap-month'>
                                    {targetMonthList.map((item) => {
                                        const { month } = item;
                                        const yearByDetail =
                                            componentType === COMPONENT_TYPE.CREATE
                                                ? targetObjectCaseAdd.year
                                                : detailData.year;
                                        const now = new Date();
                                        const currentMonth = now.getMonth(); // 0-based
                                        const currentYear = now.getFullYear();
                                        const isPast =
                                            Number(yearByDetail) < currentYear ||
                                            (Number(yearByDetail) === currentYear &&
                                                Number(month) - 1 < currentMonth);

                                        const disabled = isPast;
                                        return (
                                            <Box className='month-item' key={item.id}>
                                                <Box
                                                    display={'flex'}
                                                    alignItems={'center'}
                                                    justifyContent={'space-between'}
                                                    mb={3}
                                                >
                                                    <Typography
                                                        className='month-title'
                                                        style={{
                                                            fontWeight: '500',
                                                            color: '#151515',
                                                        }}
                                                    >
                                                        {item.month}
                                                    </Typography>
                                                    <Button
                                                        onClick={() => handleCreateNewTask(item)}
                                                        disabled={disabled}
                                                        style={{
                                                            padding: '0',
                                                            background: 'transparent',
                                                            color: '#005FAF',
                                                            fontSize: '14px',
                                                            fontWeight: '500',
                                                            minWidth: 'unset',
                                                            textTransform: 'capitalize',
                                                            cursor: disabled ? 'none' : 'pointer',
                                                        }}
                                                    >
                                                        <img src={icons?.iconPlusBlue} alt='#' />
                                                    </Button>
                                                </Box>

                                                {item?.detailMonth?.length ? (
                                                    <Box
                                                        className='tasks'
                                                        display={'flex'}
                                                        flexDirection={'column'}
                                                        style={{
                                                            gap: '16px',
                                                            maxHeight: '400px',
                                                            overflowY: 'auto',
                                                        }}
                                                    >
                                                        {item?.detailMonth?.map((task) => (
                                                            <Box
                                                                className='task-item'
                                                                key={task.id}
                                                            >
                                                                <Typography
                                                                    className='task-title'
                                                                    style={{
                                                                        color: '#000000',
                                                                    }}
                                                                >
                                                                    {task.month_objective_name}
                                                                </Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                ) : (
                                                    <Box>
                                                        <Typography
                                                            className='task-title'
                                                            style={{
                                                                color: '#677383',
                                                                fontSize: '12px',
                                                            }}
                                                        >
                                                            Bạn chưa tạo mục tiêu tháng.
                                                            <Button
                                                                disabled={disabled}
                                                                style={{
                                                                    padding: '0',
                                                                    background: 'transparent',
                                                                    color: '#005FAF',
                                                                    fontSize: '12px',
                                                                    fontWeight: '400',
                                                                    minWidth: 'unset',
                                                                    textTransform: 'capitalize',
                                                                    cursor: disabled
                                                                        ? 'none'
                                                                        : 'pointer',
                                                                }}
                                                                onClick={() =>
                                                                    handleCreateNewTask(item)
                                                                }
                                                            >
                                                                Tạo ngay
                                                            </Button>
                                                        </Typography>
                                                    </Box>
                                                )}
                                            </Box>
                                        );
                                    })}
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Box>

                <Box className='zone-bottom'>
                    {/* Trường hợp chi tiết */}
                    {componentType === COMPONENT_TYPE.DETAIL && (
                        <Box className='footer-right'>
                            <Button
                                style={{
                                    padding: '0',
                                    background: 'transparent',
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    minWidth: 'unset',
                                    textTransform: 'capitalize',
                                }}
                                onClick={handleClose}
                            >
                                Đóng
                            </Button>
                        </Box>
                    )}

                    {/* Tạo mới */}
                    {[COMPONENT_TYPE.CREATE, COMPONENT_TYPE.EDIT, COMPONENT_TYPE.COPPY].includes(
                        componentType
                    ) && (
                        <Box className='footer-right'>
                            <Button
                                onClick={handCancel}
                                style={{
                                    padding: '0',
                                    background: 'transparent',
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    minWidth: 'unset',
                                    textTransform: 'capitalize',
                                }}
                            >
                                Huỷ
                            </Button>

                            <ButtonIconText
                                onClick={handSaveDraft}
                                style={{
                                    alignTtems: 'center',
                                    width: 'unset',
                                    height: 'unset',
                                    padding: '9px 24px',
                                    background: 'transparent',
                                    borderRadius: '50px',
                                    border: '1px solid #005FAF',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                }}
                                title='Lưu nháp'
                            />

                            <ButtonContainer
                                onClick={handSave}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 24px',
                                    height: 'auto',
                                }}
                                title='Trình hiệu lực'
                            />
                        </Box>
                    )}
                </Box>
            </Box>
        </>
    );
}
