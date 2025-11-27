import React, { useState, useEffect } from 'react';
import { Box, Typography, Button } from '@material-ui/core';
import { useDispatch } from 'react-redux';
import MainLayout from '@commons/MainLayout';
import { evaluationResultData } from './mockData';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import './index.scss';
import EvaluationTable, { CustomTooltip } from '../components/EvaluationTable';
import { generateClamp } from '../utils';

const PersonalReview = () => {
    const dispatch = useDispatch();
    const [data] = useState(evaluationResultData);
    const [expandedGroups, setExpandedGroups] = useState(data.groups.map((g) => g.id));

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Đánh giá', path: PATH_ROUTE.planConfig },
                { label: 'Đánh giá chi tiết' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const toggleGroup = (groupId) => {
        setExpandedGroups((prev) =>
            prev.includes(groupId) ? prev.filter((id) => id !== groupId) : [...prev, groupId]
        );
    };

    const handleExportExcel = () => {
        console.log('Xuất excel clicked');
    };

    const handleCancel = () => {
        console.log('Hủy clicked');
    };

    const handleSubmit = () => {
        console.log('Phản hồi clicked');
    };

    const columns = [
        {
            key: 'kpiName',
            title: 'Chỉ tiêu',
            minWidth: 400,
            width: generateClamp(400),
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return (
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: generateClamp(8),
                            maxWidth: isParent ? 'none' : generateClamp(324),
                        }}
                    >
                        {isParent && (
                            <Box
                                onClick={() => row.onToggle && row.onToggle()}
                                style={{
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    transform: row.expanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                                    transition: 'transform 0.2s',
                                    flexShrink: 0,
                                }}
                            >
                                <svg
                                    width={generateClamp(20)}
                                    height={generateClamp(20)}
                                    viewBox='0 0 20 20'
                                    fill='none'
                                    xmlns='http://www.w3.org/2000/svg'
                                >
                                    <path
                                        d='M14.6673 8L10.0007 12L5.33398 8'
                                        stroke='#151515'
                                        strokeWidth='1.5'
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                    />
                                </svg>
                            </Box>
                        )}
                        <Typography
                            style={{
                                fontSize: generateClamp(14),
                                fontWeight: 600,
                                color: isParent ? '#151515' : '#005FAF',
                                wordWrap: 'break-word',
                                whiteSpace: 'normal',
                            }}
                        >
                            {row.kpiName}
                        </Typography>
                    </Box>
                );
            },
        },
        {
            key: 'weight',
            title: 'Trọng số',
            minWidth: 85,
            width: generateClamp(85),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.weight}%
                    </Typography>
                );
            },
        },
        {
            key: 'targetValue',
            title: 'Chỉ tiêu',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.targetValue || ''}
                    </Typography>
                );
            },
        },
        {
            key: 'value',
            title: 'Giá trị',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.value !== null ? row.value : ''}
                    </Typography>
                );
            },
        },
        {
            key: 'unit',
            title: 'DVT',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.unit || ''}
                    </Typography>
                );
            },
        },
        {
            key: 'progress',
            title: 'Tiến độ CV',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.progress !== null ? `${row.progress}%` : ''}
                    </Typography>
                );
            },
        },
        {
            key: 'systemValue',
            title: 'Giá trị Hệ thống',
            minWidth: 140,
            width: generateClamp(140),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 600, color: '#151515' }}>
                        {row.systemValue !== null ? row.systemValue : ''}
                    </Typography>
                );
            },
        },
        {
            key: 'actualValue',
            title: 'Giá trị thực hiện',
            minWidth: 140,
            width: generateClamp(140),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 600, color: '#151515' }}>
                        {row.actualValue !== null ? row.actualValue : ''}
                    </Typography>
                );
            },
        },
        {
            key: 'completionRate',
            title: '% Hoàn thành',
            minWidth: 130,
            width: generateClamp(130),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                return isParent ? null : (
                    <Typography style={{ fontSize: generateClamp(14), fontWeight: 400, color: '#151515' }}>
                        {row.completionRate}%
                    </Typography>
                );
            },
        },
        {
            key: 'evalRound1',
            title: 'ĐG. Lần 1',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                if (isParent) return null;
                const color =
                    row.evalRound1 < 50 ? '#EA2727' : row.evalRound1 < 80 ? '#FF9500' : '#005FAF';
                return (
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: generateClamp(4),
                        }}
                    >
                        <Typography style={{ fontSize: generateClamp(14), fontWeight: 600, color }}>
                            {row.evalRound1}%
                        </Typography>
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: generateClamp(16), color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                );
            },
        },
        {
            key: 'evalRound2',
            title: 'ĐG. Lần 2',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                if (isParent) return null;
                const color =
                    row.evalRound2 < 50 ? '#EA2727' : row.evalRound2 < 80 ? '#FF9500' : '#005FAF';
                return (
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: generateClamp(4),
                        }}
                    >
                        <Typography style={{ fontSize: generateClamp(14), fontWeight: 600, color }}>
                            {row.evalRound2}%
                        </Typography>
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: generateClamp(16), color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                );
            },
        },
        {
            key: 'approved',
            title: 'Phê duyệt',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some((g) => g.id === row.id);
                if (isParent) return null;
                const color =
                    row.approved < 50 ? '#EA2727' : row.approved < 80 ? '#FF9500' : '#005FAF';
                return (
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: generateClamp(4),
                        }}
                    >
                        <Typography style={{ fontSize: generateClamp(14), fontWeight: 600, color }}>
                            {row.approved}%
                        </Typography>
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: generateClamp(16), color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                );
            },
        },
    ];

    const tableData = data.groups.map((group) => ({
        id: group.id,
        groupName: group.groupName,
        kpiName: group.groupName,
        weight: '',
        targetValue: '',
        value: '',
        unit: '',
        progress: '',
        systemValue: '',
        actualValue: '',
        completionRate: '',
        evalRound1: '',
        evalRound2: '',
        approved: '',
        expanded: expandedGroups.includes(group.id),
        onToggle: () => toggleGroup(group.id),
        children: group.items,
    }));

    return (
        <MainLayout showFooter={true}>
            <Box className='personal-review'>
                <Box className='review-header'>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: generateClamp(24),
                            fontWeight: 600,
                            wordWrap: 'break-word',
                        }}
                    >
                        {data.reportTitle}
                    </Typography>
                    <Button className='btn-export' onClick={handleExportExcel}>
                        <svg width='20' height='20' viewBox='0 0 20 20' fill='none' xmlns='http://www.w3.org/2000/svg'>
                            <path d='M12.0358 4.70211L11.5054 5.23244L12.0358 4.70211ZM14.411 7.07737L13.8807 7.6077H13.8807L14.411 7.07737ZM15.7924 8.76907L15.0962 9.04811V9.04811L15.7924 8.76907ZM4.70294 15.8853L5.26041 15.3836H5.26041L4.70294 15.8853ZM15.2971 15.8853L14.7396 15.3836L14.7396 15.3836L15.2971 15.8853ZM11.2 16.6663V15.9163H8.8V16.6663V17.4163H11.2V16.6663ZM4 11.333H4.75V8.66634H4H3.25V11.333H4ZM16 11.0416H15.25V11.333H16H16.75V11.0416H16ZM12.0358 4.70211L11.5054 5.23244L13.8807 7.6077L14.411 7.07737L14.9414 6.54704L12.5661 4.17178L12.0358 4.70211ZM16 11.0416H16.75C16.75 9.93301 16.7627 9.17394 16.4886 8.49003L15.7924 8.76907L15.0962 9.04811C15.2373 9.40006 15.25 9.81073 15.25 11.0416H16ZM14.411 7.07737L13.8807 7.6077C14.7053 8.43229 14.9588 8.70514 15.0962 9.04811L15.7924 8.76907L16.4886 8.49003C16.2108 7.79714 15.6818 7.28748 14.9414 6.54704L14.411 7.07737ZM8.81788 3.33301V4.08301C9.79448 4.08301 10.0696 4.09685 10.3114 4.19993L10.6055 3.51002L10.8997 2.82011C10.3111 2.56916 9.67127 2.58301 8.81788 2.58301V3.33301ZM12.0358 4.70211L12.5661 4.17178C11.9335 3.53922 11.4801 3.06758 10.8997 2.82011L10.6055 3.51002L10.3114 4.19993C10.5613 4.30648 10.7846 4.51156 11.5054 5.23244L12.0358 4.70211ZM8.8 16.6663V15.9163C7.64514 15.9163 6.8627 15.9144 6.27736 15.8269C5.72239 15.744 5.45376 15.5984 5.26041 15.3836L4.70294 15.8853L4.14547 16.387C4.65507 16.9532 5.3036 17.1981 6.05574 17.3105C6.7775 17.4183 7.69211 17.4163 8.8 17.4163V16.6663ZM4 11.333H3.25C3.25 12.571 3.24871 13.5674 3.3433 14.3492C3.43961 15.1451 3.64606 15.8321 4.14547 16.387L4.70294 15.8853L5.26041 15.3836C5.05689 15.1574 4.91186 14.8254 4.83244 14.169C4.75129 13.4984 4.75 12.6092 4.75 11.333H4ZM11.2 16.6663V17.4163C12.3079 17.4163 13.2225 17.4183 13.9443 17.3105C14.6964 17.1981 15.3449 16.9532 15.8545 16.387L15.2971 15.8853L14.7396 15.3836C14.5462 15.5984 14.2776 15.744 13.7226 15.8269C13.1373 15.9144 12.3549 15.9163 11.2 15.9163V16.6663ZM16 11.333H15.25C15.25 12.6092 15.2487 13.4984 15.1676 14.169C15.0881 14.8254 14.9431 15.1574 14.7396 15.3836L15.2971 15.8853L15.8545 16.387C16.3539 15.8321 16.5604 15.1451 16.6567 14.3492C16.7513 13.5674 16.75 12.571 16.75 11.333H16ZM4 8.66634H4.75C4.75 7.39013 4.75129 6.50096 4.83244 5.83038C4.91186 5.17397 5.05689 4.84192 5.26041 4.61578L4.70294 4.11406L4.14547 3.61233C3.64606 4.16724 3.43961 4.85426 3.3433 5.65019C3.24871 6.43194 3.25 7.42839 3.25 8.66634H4ZM8.81788 3.33301V2.58301C7.70395 2.58301 6.78514 2.58107 6.0607 2.6888C5.30645 2.80096 4.65568 3.04543 4.14547 3.61233L4.70294 4.11406L5.26041 4.61578C5.45315 4.40163 5.72252 4.25558 6.28133 4.17248C6.86995 4.08495 7.65714 4.08301 8.81788 4.08301V3.33301Z' fill='#005FAF'/>
                            <path d='M6.66602 10.667L10.4373 14.4382' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round'/>
                            <path d='M10.4375 10.667L6.66626 14.4382' stroke='#005FAF' strokeWidth='1.5' strokeLinecap='round'/>
                            <path d='M10.666 3.33301V5.11079C10.666 6.78689 10.666 7.62494 11.0999 8.14564C11.5338 8.66634 12.2322 8.66634 13.629 8.66634H15.9993' stroke='#005FAF' strokeWidth='1.5'/>
                        </svg>
                        <p style={{marginLeft: generateClamp(8)}}>Xuất excel</p>
                    </Button>
                </Box>

                <Box className='review-info'>
                    <Typography style={{ fontSize: generateClamp(14), color: '#000000' }}>
                        Ngày đánh giá:{' '}
                        <span style={{ fontWeight: 600, color: '#000000', fontSize: generateClamp(14) }}>
                            {data.evaluationDate}
                        </span>
                    </Typography>
                    <div
                        style={{
                            width: generateClamp(1),
                            height: generateClamp(20),
                            background: '#E3E3E3',
                            marginLeft: generateClamp(20),
                            marginRight: generateClamp(20),
                        }}
                    ></div>
                    <Typography style={{ fontSize: generateClamp(14) }}>
                        Kỳ đánh giá:{' '}
                        <span style={{ fontWeight: 600, color: '#000000', fontSize: generateClamp(14) }}>
                            {data.evaluationPeriod}
                        </span>
                    </Typography>
                </Box>

                <EvaluationTable columns={columns} tableData={tableData} />

                <Box className='review-footer'>
                    <Box className='summary-section'>
                        <Box className='summary-info'>
                            <Typography style={{ fontSize: generateClamp(16) }}>Tổng định mức giao</Typography>
                            <Typography style={{ fontSize: generateClamp(18), fontWeight: 600, color: '#005FAF' }}>
                                {data.totalAssignedQuota}%
                            </Typography>
                        </Box>
                        <Box className='summary-info'>
                            <Typography style={{ fontSize: generateClamp(16) }}>Tổng định mức thực tế</Typography>
                            <Typography style={{ fontSize: generateClamp(18), fontWeight: 500, color: '#151515' }}>
                                {data.totalActualQuota}%
                            </Typography>
                        </Box>
                    </Box>
                    <Box className='footer-actions'>
                        <Button className='btn-cancel' onClick={handleCancel}>Hủy</Button>
                        <Button className='btn-submit' onClick={handleSubmit}>Phản hồi</Button>
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    );
};

export default PersonalReview;
