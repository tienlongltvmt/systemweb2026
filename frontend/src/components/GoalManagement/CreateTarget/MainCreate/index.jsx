import React, { useState, useRef } from 'react';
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
import { COMPONENT_TYPE, DELETE_TYPE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import {
    createRequestTarget,
    deleteTargetAction,
    getChildTargetAction,
    getTargetMonthFalse,
} from '@services/actions/targetList';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function MainCreate(props) {
    const {
        handleClickTargetYear,
        onSearchFunction,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        listMissionFunction,
        isReadOnly,
        componentType,
        dataTargetSubmenu,
        filterVersionsRef,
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
    const isLoadingChild = useSelector((state) => state?.targetList?.status.isLoadingChild);
    const childData = useSelector((state) => state?.targetList?.childData);
    const targetMonthList = useSelector((state) => state?.targetList?.targetMonthList);
    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);
    const cloneData = useSelector((state) => state.targetList?.cloneData);
   
    // Ref để đo chiều cao zone-bottom thực tế
    const zoneBottomRef = useRef(null);

    const handleSearch = () => {
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        const recordId =
            componentType === COMPONENT_TYPE.CREATE
                ? targetObjectCaseAdd?.id
                : componentType === COMPONENT_TYPE.TARGET_SUBMENU
                ? dataTargetSubmenu?.nodeRootId
                : detailData?.id;
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    type_id: selectedTarget?.id,
                    keyword: targetYearly,
                    objective_id: recordId,
                },
            },
        };
        dispatch(getChildTargetAction(params));
    };

    const handleTargetClick = (target) => {
        onLoadTargetMonthlyData?.(target);
    };

    const handleCreateNewTask = (item) => {
        onCreateNewTask?.(item);
    };

    const getChildTarget = (subItemId) => {
        const recordId =
            componentType === COMPONENT_TYPE.CREATE
                ? targetObjectCaseAdd?.id
                : componentType === COMPONENT_TYPE.TARGET_SUBMENU
                ? dataTargetSubmenu?.nodeRootId
                : detailData?.id;

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    type_id: subItemId,
                    keyword: searchValue,
                    objective_id: recordId,
                },
            },
        };
        dispatch(getChildTargetAction(params));

        //reset targetMonth
        dispatch(getTargetMonthFalse(''));
    };

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
        setSelectedTarget(subItemData);

        //call api o day detailData
        getChildTarget(subItemId);

        setSelectedTaskItem(subItemData);
    };

    const handCancel = () => {
        if (componentType === COMPONENT_TYPE.CREATE) {
            const params = {
                login: userInfo.login,
                params: {
                    ids: [Number(targetObjectCaseAdd?.id)],
                    model_env: DELETE_TYPE.TARGET_NODE,
                },
            };

            const callback = () => {
                history.push({
                    pathname: PATH_ROUTE.targetList,
                });
            };

            dispatch(deleteTargetAction({ params, callback }));
        }
    };

    const handSave = () => {
        const targetId = componentType === COMPONENT_TYPE.CREATE ? targetObjectCaseAdd?.id : componentType === COMPONENT_TYPE.COPPY
            ? cloneData?.id
            : detailData?.id;

        const params = {
            login: userInfo.login,
            id: targetId,
        };

        const callback = (data) => {
             history.push(`${PATH_ROUTE.detailRequestNew}/${data}`);
        };
        
        dispatch(createRequestTarget({ params, callback }));
    };

    const handleClose = () => {
        history.push({
            pathname: PATH_ROUTE.targetList,
        });
    };

    return (
        <>
            <LoadingHelper openDialog={isLoadingChild} />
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
                                componentType={componentType}
                                selectedSubItemId={dataTargetSubmenu?.type_id?.id}
                                selectedParentId={dataTargetSubmenu?.parent_type_id?.id}
                                dataTargetSubmenu={dataTargetSubmenu}
                                onSubItemClick={handleSubItemClick}
                                footerRef={zoneBottomRef}
                                filterVersionsRef={filterVersionsRef}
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
                            {!isReadOnly && 
                                <AddNewTarget
                                    isReadOnly={isReadOnly}
                                    className={targetMonthList?.length > 0 ? 'with-monthly-goals' : ''}
                                    selectedTarget={selectedTarget}
                                    disabled={!selectedTaskItem}
                                    getChildTarget={getChildTarget}
                                    componentType={componentType}
                                />
                            }

                            <NewAdditionList
                                isReadOnly={isReadOnly}
                                handleClickTargetYear={handleClickTargetYear}
                                componentType={componentType}
                                listTarget={childData}
                                selectedTarget={selectedTarget}
                                onTargetClick={handleTargetClick}
                                getChildTarget={getChildTarget}
                                dataTargetSubmenu={dataTargetSubmenu}
                            />
                        </Box>

                        

                        {targetMonthList?.length > 0 && Array.isArray(targetMonthList) && (
                            <Box className='monthly-goals'>
                                <Typography className='task-title' style={{ color: '#677383', fontWeight: '500', fontSize: '12px'}}>Mục tiêu tháng</Typography>
                                <Box className='wrap-month'>
                                    {targetMonthList.map((item) => {
                                        const { month } = item;
                                        const yearByDetail =
                                            componentType === COMPONENT_TYPE.CREATE
                                                ? targetObjectCaseAdd?.year
                                                : detailData?.year;
                                        const now = new Date();
                                        const currentMonth = now.getMonth(); // 0-based
                                        const currentYear = now.getFullYear();
                                        const isPast =
                                            Number(yearByDetail) < currentYear ||
                                            (Number(yearByDetail) === currentYear &&
                                                Number(month) - 1 < currentMonth);

                                        const disabled = isPast;
                                        return (
                                            <Box className='month-item' key={month}>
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
                                                        Tháng {item.month}
                                                    </Typography>
                                                    <Button
                                                        onClick={() => handleCreateNewTask(item)}
                                                        disabled={disabled || isReadOnly}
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
                                                                disabled={disabled || isReadOnly}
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

                <Box ref={zoneBottomRef} className='zone-bottom'>
                    {/* Trường hợp chi tiết */}
                    {isReadOnly && (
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
                    {!isReadOnly && (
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

                            {/* <ButtonIconText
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
                            /> */}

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
