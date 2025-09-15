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
        onSearchTargetYearly 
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

    const handleSearch = () => {
        console.log('Searching for:', searchValue);
        onSearchFunction?.(searchValue);
    };

    const handleSearchTargetYearly = () => {
        console.log('Searching for targetYearly:', targetYearly);
        onSearchTargetYearly?.(targetYearly);
    }

    const handleAddNewTarget = (newTarget) => {
        console.log('handleAddNewTarget - newTarget:', newTarget);
        onAddNewTarget?.(newTarget);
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

    const handleCheckboxChange = (event) => {
        setShowFormName(event.target.checked);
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

    // Fake data để test monthly goals
    const fakeDataMonthly = [
        { 
            id: 1, 
            title: 'Tháng 1',
            tasks: [
                {
                    id: 1,
                    title: 'Đảm bảo vận hành hệ thống CNNT'
                },
                {
                    id: 2,
                    title: 'Hồ sơ mời thầu SUPPER APP'
                }
            ]
        },
        { id: 2, title: 'Tháng 2' },
        { id: 3, title: 'Tháng 3' },
        { id: 4, title: 'Tháng 4' },
        { id: 5, title: 'Tháng 5' },
        { id: 6, title: 'Tháng 6' },
        { id: 7, title: 'Tháng 7' },
        { id: 8, title: 'Tháng 8' },
        { id: 9, title: 'Tháng 9' },
        { id: 10, title: 'Tháng 10' },
        { id: 11, title: 'Tháng 11' },
        { id: 12, title: 'Tháng 12' },
    ];

    // Tính toán width của yearly-goal
    const shouldShowMonthly = fakeDataMonthly?.length > 0;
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
                        <TaskList />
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

                        <AddNewTarget
                            handleAddNewTarget={handleAddNewTarget}
                        />

                        <NewAdditionList
                            onEditTarget={handleEditTarget}
                            onDeleteTarget={handleDeleteTarget}
                            onApplicableMonth={handleApplicableMonth}
                            shouldTruncateText={shouldShowMonthly}
                        />
                    </Box>
                    
                    {
                        fakeDataMonthly?.length > 0 && (
                            <Box className='monthly-goals'>
                                <Box className='wrap-month'>
                                    {fakeDataMonthly.map((item) => (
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
                        title='Trinh hiệu lực'
                    />
                </Box>
            </Box>
        </Box>
    );
}
