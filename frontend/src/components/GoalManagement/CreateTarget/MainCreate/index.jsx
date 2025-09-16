import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import {icons} from '@assets/index';
import InputSearchOutline from '@commons/InputSearchOutline';
import TaskList from './TaskList';
import AddNewTarget from './AddNewTarget'
import NewAdditionList from './NewAdditionList'
import InputSearchComponent from "@commons/InputSearchComponent";

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from "@commons/Button/ButtonContainer";
import { Button } from '@mui/material';
import Checkbox from '@newCommon/Checkbox';


export default function MainCreate(props) {
    const {
        onAddNewTarget, 
        onEditTarget, 
        onDeleteTarget, 
        onApplicableMonth,
        onSearchFunction,
        onSearchTargetYearly,
        monthlyGoalsData = [],
        onClearMonthlyData,
        onLoadTargetMonthlyData,
        onCreateNewTask,
        activeFromTargetCode
    } = props;

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const [searchValue, setSearchValue] = useState('');
    const [targetYearly, setTargetYearly] = useState('');
    const [formName, setFormName] = useState('');
    const [showFormName, setShowFormName] = useState(true);
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [fakeDataMonthly, setFakeDataMonthly] = useState([]);
    const [listTarget, setListTarget] = useState([]);

    // Clear data khi component mount
    React.useEffect(() => {
        setSelectedTasks([]);
        setFakeDataMonthly([]);
        setListTarget([]);
    }, []);

    const handleSearch = () => {
        console.log('Searching for:', searchValue);
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        console.log('Searching for targetYearly:', targetYearly);
        onSearchTargetYearly?.(targetYearly);
    }

    const handleAddNewTarget = (targetCode, nameTarget) => {
        console.log('handleAddNewTarget - targetCode:', targetCode);
        console.log('handleAddNewTarget - nameTarget:', nameTarget);
        onAddNewTarget?.(targetCode, nameTarget);
    }

    const handleEditTarget = (targetId) => {
        console.log('handleEditTarget - targetId:', targetId);
        onEditTarget?.(targetId);
    }

    const handleDeleteTarget = (targetId) => {
        console.log('handleDeleteTarget - targetId:', targetId);
        onDeleteTarget?.(targetId);
    }

    const handleApplicableMonth = (targetId) => {
        console.log('handleApplicableMonth - targetId:', targetId);
        onApplicableMonth?.(targetId);
    }

    const handleTargetClick = (target) => {
        console.log('handleTargetClick - target:', target);
        // Load monthly data của target này (nếu có)
        onLoadTargetMonthlyData?.(target);
    }

    const handleCreateNewTask = (monthId) => {
        console.log('handleCreateNewTask - monthId:', monthId);
        // Gọi handler để mở modal thêm mới mục tiêu tháng
        onCreateNewTask?.(monthId);
    }

    // Preselect target if navigated from list via target code click
    React.useEffect(() => {
        if (activeFromTargetCode?.rowId) {
            setListTarget([{
                id: String(activeFromTargetCode.rowId),
                title: `#${activeFromTargetCode.rowId} - Đang chọn từ danh sách`, // tạm để khi gọi handleClickTargetCode ở ChildrenColumns
                isExistingTarget: true,
            }]);
        }
    }, [activeFromTargetCode]);

    // Không cần handler này nữa vì monthlyGoalsData được truyền từ props

    const handleCheckboxChange = (event) => {
        setShowFormName(event.target.checked);
    }

    // Handler cho TaskList khi click sub item
    const handleSubItemClick = (subItemId, subItemData) => {
        console.log('TaskList - Sub item clicked:', subItemId, subItemData);
        
        // Tạo task mới
        const newTask = {
            id: subItemId,
            title: subItemData.title,
            count: subItemData.count
        };
        
        // Replace selectedTasks với task mới (không push)
        setSelectedTasks([newTask]);
        
        // Replace listTarget với target mới (không push)
        const newTarget = {
            id: subItemId,
            title: subItemData.title,
            isExistingTarget: false // Đánh dấu đây là target mới
        };
        setListTarget([newTarget]);
        
        // Clear monthly data khi chọn task mới
        onClearMonthlyData?.();
    }

    const handCancel = () => {
        console.log('handCancel');
    }

    const handSaveDraft = () => {
        console.log('handSaveDraft');
    }

    const handSave = () => {
        console.log('handSave');
    }

    // Sử dụng fakeDataMonthly từ state (được tạo từ TaskList hoặc handApplicableMonth)

    // Tính toán width của yearly-goal - chỉ hiển thị khi có tháng được chọn từ modal
    const shouldShowMonthly = monthlyGoalsData?.length > 0;
    const yearlyGoalWidth = shouldShowMonthly ? '469px' : '100%';

    return (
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
                        <TaskList onSubItemClick={handleSubItemClick} />
                    </Box>
                </Box>

                <Box className='wrap-goal'>
                    <Box 
                        className='yearly-goal'
                        style={{
                            width: yearlyGoalWidth
                        }}
                    >
                        <Box className='search-crtl'>
                            <InputSearchOutline
                                value={targetYearly}
                                setValue={setTargetYearly}
                                placeholder='Mục tiêu năm'
                                handleSearch={handleSearchTargetYearly} 
                            />
                        </Box>

                        {/* Nếu là bản nháp sẽ ẩn đi, hiển thị lại  chỉnh sửa*/}
                        <AddNewTarget
                            handleAddNewTarget={handleAddNewTarget}
                        />

                        <NewAdditionList
                            onEditTarget={handleEditTarget}
                            onDeleteTarget={handleDeleteTarget}
                            onApplicableMonth={handleApplicableMonth}
                            shouldTruncateText={monthlyGoalsData?.length > 0}
                            listTarget={listTarget}
                            onTargetClick={handleTargetClick}
                        />
                    </Box>
                    
                    {
                        monthlyGoalsData?.length > 0 && (
                            <Box className='monthly-goals'>
                                <Box className='wrap-month'>
                                    {monthlyGoalsData.map((item) => (
                                        <Box 
                                            className='month-item' 
                                            key={item.id}
                                        >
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
                                                        textTransform: 'capitalize'
                                                    }}
                                                >
                                                    <img src={icons?.iconPlusBlue} alt="#" />
                                                </Button>
                                            </Box>

                                            {
                                                item?.tasks?.length ? (
                                                    <Box 
                                                        className='tasks'
                                                        display={'flex'}
                                                        flexDirection={'column'}
                                                        style={{
                                                            gap: '16px',
                                                            maxHeight: '400px',
                                                            overflowY: 'auto'
                                                        }}
                                                    >
                                                        {item?.tasks?.map((task) => (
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
                                                                    textTransform: 'capitalize'
                                                                }}
                                                                onClick={() => handleCreateNewTask(item.id)}
                                                            >
                                                                Tạo ngay
                                                            </Button>
                                                        </Typography>
                                                    </Box>
                                                )
                                            }
                                        </Box>
                                    ))}
                                </Box>
                            </Box>
                        )
                    }
                </Box>
            </Box>

            <Box className='zone-bottom'>
                <Box className='footer-left'>
                    <Checkbox 
                        checked={showFormName}
                        onChange={handleCheckboxChange}
                    />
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
                    {/* Trường hợp bản nháp */}
                    <Box className='footer-right' style={{display: 'none'}}>
                        <Button
                            style={{
                                padding: '0',
                                background: 'transparent',
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                                minWidth: 'unset',
                                textTransform: 'capitalize'
                            }}
                        >
                            Đóng
                        </Button>

                        <ButtonIconText
                            // onClick={handEditTarget}
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 24px',
                                background: 'transparent',
                                borderRadius: '50px',
                                border: '1px solid #005FAF'
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Chỉnh sửa'
                        />
                    </Box>
                    
                    {/* Tạo mới */}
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
                                textTransform: 'capitalize'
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
                                border: '1px solid #005FAF'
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
                            styleTitle={{fontWeight: 600, fontSize: '16px', color: '#fff'}}
                            style={{ backgroundColor: '#005FAF',  borderRadius: '50px', padding: '10px 24px', height: 'auto',}}
                            title='Trình hiệu lực'
                        />
                    </Box>
            </Box>
        </Box>
    );
}
