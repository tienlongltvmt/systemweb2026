import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { icons } from '@assets/index';
import InputSearchOutline from '@commons/InputSearchOutline';
import TaskList from './TaskList';
import AddNewTarget from './AddNewTarget';
import NewAdditionList from './NewAdditionList';
import InputSearchComponent from '@commons/InputSearchComponent';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Button } from '@mui/material';
import Checkbox from '@newCommon/Checkbox';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useDispatch, useSelector } from 'react-redux';
import { LoadingHelper } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import { getChildTargetAction } from '@services/actions/targetList';

export default function MainCreate(props) {
    const {
        onEditTarget,
        onDeleteTarget,
        onApplicableMonth,
        onSearchFunction,
        onSearchTargetYearly,
        monthlyGoalsData = [],
        onClearMonthlyData,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        activeFromTargetCode,
        listMissionFunction,
        onTaskItemSelect,
        selectedTaskItem,
        componentType,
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

    const [searchValue, setSearchValue] = useState('');
    const [targetYearly, setTargetYearly] = useState('');
    const [formName, setFormName] = useState('');
    const [showFormName, setShowFormName] = useState(true);
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [fakeDataMonthly, setFakeDataMonthly] = useState([]);

    const [selectedTarget, setSelectedTarget] = useState();
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const isLoadingDetail = useSelector((state) => state?.targetList?.status.isLoadingDetail);
    const isLoadingChild = useSelector((state) => state?.targetList?.status.isLoadingChild);
    const childData = useSelector((state) => state?.targetList?.childData);

    // Clear data khi component mount
    React.useEffect(() => {
        setSelectedTasks([]);
        setFakeDataMonthly([]);
    }, []);

    const handleSearch = () => {
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        console.log('Searching for targetYearly:', targetYearly);
        onSearchTargetYearly?.(targetYearly);
    };

    const handleEditTarget = (targetId) => {
        console.log('handleEditTarget - targetId:', targetId);
        onEditTarget?.(targetId);
    };

    const handleDeleteTarget = (targetId) => {
        console.log('handleDeleteTarget - targetId:', targetId);
        onDeleteTarget?.(targetId);
    };

    const handleApplicableMonth = (targetId) => {
        console.log('handleApplicableMonth - targetId:', targetId);
        onApplicableMonth?.(targetId);
    };

    const handleTargetClick = (target) => {
        console.log('handleTargetClick - target:', target);
        // Load monthly data của target này (nếu có)
        onLoadTargetMonthlyData?.(target);
    };

    const handleCreateNewTask = (monthId) => {
        console.log('handleCreateNewTask - monthId:', monthId);
        // Gọi handler để mở modal thêm mới mục tiêu tháng
        onCreateNewTask?.(monthId);
    };

    // Không cần handler này nữa vì monthlyGoalsData được truyền từ props

    const handleCheckboxChange = (event) => {
        setShowFormName(event.target.checked);
    };

    const getChildTarget = (subItemId) => {
        const params = {
            login: userInfo.login,
            params: {
                type_id: subItemId,
                objective_id: detailData?.id,
            },
        };
        dispatch(getChildTargetAction(params));
    };

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
        console.log('TaskList - Sub item clicked:', subItemId, subItemData);
        setSelectedTarget(subItemData);

        //call api o day detailData
        getChildTarget(subItemId);
        // Tạo task mới
        const newTask = {
            id: subItemId,
            title: subItemData.title,
            count: subItemData.count,
        };

        // Replace selectedTasks với task mới (không push)
        setSelectedTasks([newTask]);

        // Clear monthly data khi chọn task mới
        onClearMonthlyData?.();

        // Gọi callback để notify parent component
        onTaskItemSelect?.(subItemId, subItemData);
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

    // Sử dụng fakeDataMonthly từ state (được tạo từ TaskList hoặc handApplicableMonth)

    // Tính toán width của yearly-goal - chỉ hiển thị khi có tháng được chọn từ modal
    const shouldShowMonthly = monthlyGoalsData?.length > 0;
    const yearlyGoalWidth = shouldShowMonthly ? '469px' : '100%';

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
                            background: shouldShowMonthly ? '#F6F6F6' : '#fff',
                            borderTopLeftRadius: '16px',
                            borderTopRightRadius: '16px',
                        }}
                    >
                        <Box
                            className='yearly-goal'
                            style={{
                                width: yearlyGoalWidth,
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
                                className={shouldShowMonthly ? 'with-monthly-goals' : ''}
                                selectedTarget={selectedTarget}
                                disabled={!selectedTaskItem}
                                getChildTarget={getChildTarget}
                            />

                            <NewAdditionList
                                onEditTarget={handleEditTarget}
                                onDeleteTarget={handleDeleteTarget}
                                onApplicableMonth={handleApplicableMonth}
                                listTarget={childData}
                                selectedTarget={selectedTarget}
                                onTargetClick={handleTargetClick}
                                getChildTarget={getChildTarget}
                            />
                        </Box>

                        {monthlyGoalsData?.length > 0 && (
                            <Box className='monthly-goals'>
                                <Box className='wrap-month'>
                                    {monthlyGoalsData.map((item) => (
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
                                                    {item.title}
                                                </Typography>
                                                <Button
                                                    onClick={() => handleCreateNewTask(item.id)}
                                                    style={{
                                                        padding: '0',
                                                        background: 'transparent',
                                                        color: '#005FAF',
                                                        fontSize: '14px',
                                                        fontWeight: '500',
                                                        minWidth: 'unset',
                                                        textTransform: 'capitalize',
                                                    }}
                                                >
                                                    <img src={icons?.iconPlusBlue} alt='#' />
                                                </Button>
                                            </Box>

                                            {item?.tasks?.length ? (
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
                                                    {item?.tasks?.map((task) => (
                                                        <Box className='task-item' key={task.id}>
                                                            <Typography
                                                                className='task-title'
                                                                style={{
                                                                    color: '#000000',
                                                                }}
                                                            >
                                                                {task.title}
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
                                                            style={{
                                                                padding: '0',
                                                                background: 'transparent',
                                                                color: '#005FAF',
                                                                fontSize: '12px',
                                                                fontWeight: '400',
                                                                minWidth: 'unset',
                                                                textTransform: 'capitalize',
                                                            }}
                                                            onClick={() =>
                                                                handleCreateNewTask(item.id)
                                                            }
                                                        >
                                                            Tạo ngay
                                                        </Button>
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Box>

                <Box className='zone-bottom'>
                    <Box className='footer-left'>
                        <Checkbox checked={showFormName} onChange={handleCheckboxChange} />
                        {showFormName && (
                            <InputSearchComponent
                                name='formName'
                                error=''
                                control={control}
                                placeholder='Tên biểu mẫu'
                                value={formName}
                                setValue={setFormName}
                                showSearchIcon={false}
                                isNoLabel
                                style={{
                                    paddingLeft: '20px',
                                }}
                            />
                        )}
                    </Box>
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
                            >
                                Đóng
                            </Button>
                        </Box>
                    )}

                    {/* Tạo mới */}
                    {['CREATE', 'EDIT', 'COPPY'].includes(componentType) && (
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
