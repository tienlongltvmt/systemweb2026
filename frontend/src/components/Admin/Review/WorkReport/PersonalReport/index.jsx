import React, { useEffect, useState } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { mockData as initialMockData } from './mockData';
import './index.scss';
import TableContainer from '../components/TableContainer';
import TreeTable from '../components/TreeTable';
import PersonalPerformanceReport from '../PersonalPerformanceReport';
import { parseTimeToMinutes, formatMinutesToTimeString } from '../utils/timeUtils';

// ========== TABLE CONFIGURATION ONLY ==========
const TABLE_HEADERS = [
    { 
        key: 'work',
        label: 'Công việc', 
        width: '320px',
        align: 'left',
        dataKey: 'name',
        hasInput: false,
        marginLeft: '36px'
    },
    { 
        key: 'deadline',
        label: 'Deadline', 
        width: '120px',
        align: 'left',
        dataKey: 'deadline',
        hasInput: false
    },
    { 
        key: 'result',
        label: 'Kết quả cần đạt được', 
        width: '178px',
        align: 'left',
        dataKey: 'result',
        hasInput: false
    },
    { 
        key: 'progress',
        label: 'Tiến độ', 
        width: '100px',
        align: 'center',
        dataKey: 'progress',
        hasInput: false
    },
    { 
        key: 'estimate',
        label: 'Định mức giao', 
        width: '120px',
        align: 'center',
        dataKey: 'estimatedTime',
        hasInput: false,
    },
    { 
        key: 'actual',
        label: 'Định mức thực tế', 
        width: '135px',
        align: 'center',
        dataKey: 'actualTime',
        hasInput: false
    },
    { 
        key: 'note',
        label: 'Ghi chú/tham chiếu', 
        width: '385px',
        align: 'center',
        dataKey: 'note',
        hasInput: true,
        inputPlaceholder: 'Nhập lý do giải trình chậm',
        inputCenterText: true
    }
];

export default function PersonalReport() {
    const dispatch = useDispatch();
    const [activeTab, setActiveTab] = useState('work');
    const [mockData, setMockData] = useState(initialMockData);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Báo cáo công việc', path: PATH_ROUTE.planConfig },
                { label: 'Báo cáo công việc cá nhân' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const toggleMilestone = (section, milestoneId) => {
        setMockData(prev => ({
            ...prev,
            [section]: prev[section].map(milestone => 
                milestone.id === milestoneId 
                    ? { ...milestone, expanded: !milestone.expanded }
                    : milestone
            )
        }));
    };

    const handleInputChange = (section, milestoneId, taskId, dataKey, value) => {
        setMockData(prev => ({
            ...prev,
            [section]: prev[section].map(milestone =>
                milestone.id === milestoneId
                    ? {
                        ...milestone,
                        tasks: milestone.tasks.map(task =>
                            task.id === taskId
                                ? { ...task, [dataKey]: value }
                                : task
                        )
                    }
                    : milestone
            )
        }));
    };

    // Hàm tính tổng thời gian cho tất cả tasks
    const calculateTotalTime = (timeType) => {
        let totalMinutes = 0;
        
        // Duyệt qua tất cả sections
        Object.values(mockData).forEach(section => {
            if (Array.isArray(section)) {
                section.forEach(milestone => {
                    if (milestone.tasks && Array.isArray(milestone.tasks)) {
                        milestone.tasks.forEach(task => {
                            const timeValue = task[timeType];
                            if (timeValue && timeValue !== '0') {
                                totalMinutes += parseTimeToMinutes(timeValue);
                            }
                        });
                    }
                });
            }
        });
        
        return formatMinutesToTimeString(totalMinutes);
    };

    const tableSections = [
        { id: 'backlogTasks', title: 'Công việc tồn đọng kỳ trước', data: mockData.backlogTasks },
        { id: 'currentTasks', title: 'Công việc kỳ này', data: mockData.currentTasks },
        { id: 'futureTasks', title: 'Công việc kỳ sau', data: mockData.futureTasks }
    ];

    const summaryItems = [
        { className: 'summary-label', content: 'Tổng định mức' },
        { className: 'summary-spacer', content: null },
        { className: 'summary-result', content: null },
        { className: 'summary-progress', content: null },
        { className: 'summary-value', content: calculateTotalTime('estimatedTime') },
        { className: 'summary-actual', content: calculateTotalTime('actualTime') },
        { className: 'summary-note', content: null }
    ];

    return (
        <MainLayout showFooter={true}>
            <Box className='personal-report-wrapper'>
                <Box className='personal-report-header'>
                    <Box className='title'>Báo cáo công việc cá nhân Nguyễn Thị Diệu 1220</Box>
                </Box>

                <Box className='tabs-container'>
                    <Box 
                        className={`tab ${activeTab === 'work' ? 'active' : ''}`}
                        onClick={() => setActiveTab('work')}
                    >
                        Công việc
                    </Box>
                    <Box 
                        className={`tab ${activeTab === 'target' ? 'active' : ''}`}
                        onClick={() => setActiveTab('target')}
                    >
                        Chỉ tiêu
                    </Box>
                </Box>

                {activeTab === 'work' ? (
                    <>
                        <TableContainer 
                            summary={summaryItems}
                            headers={TABLE_HEADERS}
                        >
                            <TreeTable 
                                sections={tableSections}
                                headers={TABLE_HEADERS}
                                onToggleMilestone={toggleMilestone}
                                onInputChange={handleInputChange}
                                hideCode={true}
                            />
                        </TableContainer>
                        <Box className='footer-actions'>
                            <Box className='btn-cancel'>Đóng</Box>
                            <Box className='btn-draft'>Lưu nháp</Box>
                            <Box className='btn-submit'>Tiếp tục</Box>
                        </Box>
                    </>
                ) : (
                    <PersonalPerformanceReport isEmbedded={true} />
                )}
            </Box>
        </MainLayout>
    );
}