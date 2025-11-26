import React, { useEffect, useState } from 'react';
import { Box } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { mockDataDepartment } from './mockData';
import './index.scss';
import TableContainer from '../components/TableContainer';
import TreeTable from '../components/TreeTable';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import DepartmentPerformanceReport from '../DepartmentPerformanceReport';
import { parseTimeToMinutes, formatMinutesToTimeString } from '../utils/timeUtils';

const TABLE_HEADERS = [
    {
        key: 'work',
        label: 'Công việc',
        width: '375px',
        align: 'left',
        dataKey: 'name',
        hasInput: false,
        marginLeft: '36px'
    },
    {
        key: 'assignee',
        label: 'Người nhận việc',
        width: '178px',
        align: 'left',
        dataKey: 'assignee',
        hasInput: false,
        noMarginLeft: true,
    },
    {
        key: 'estimate',
        label: 'Định mức giao',
        width: '126px',
        align: 'center',
        dataKey: 'estimatedTime',
        hasInput: false,
    },
    {
        key: 'deadline',
        label: 'Deadline',
        width: '120px',
        align: 'center',
        dataKey: 'deadline',
        hasInput: false,
    },
    {
        key: 'result',
        label: 'Kết quả cần đạt được',
        width: '178px',
        align: 'center',
        dataKey: 'result',
        hasInput: false,
    },
    {
        key: 'progress',
        label: 'Tiến độ',
        width: '100px',
        align: 'center',
        dataKey: 'progress',
        hasInput: false,
    },
    {
        key: 'actual',
        label: 'Định mức thực tế',
        width: '147px',
        align: 'center',
        dataKey: 'actualTime',
        hasInput: false,
    },
    {
        key: 'note',
        label: 'Ghi chú/tham chiếu',
        width: '330px',
        align: 'center',
        dataKey: 'note',
        hasInput: true,
        inputPlaceholder: 'Nhập lý do giải trình chậm',
        inputCenterText: true,
    },
];

const personalOptions = [
    { value: 1, label: 'Nguyễn Văn A' },
    { value: 2, label: 'Trần Thị B' },
    { value: 3, label: 'Lê Văn C' },
    { value: 4, label: 'Phạm Thị D' },
    { value: 5, label: 'Hoàng Văn E' },
];

export default function DepartmentReport() {
    const dispatch = useDispatch();
    const { control } = useForm();
    const [activeTab, setActiveTab] = useState('work');
    const [mockData, setMockData] = useState(mockDataDepartment);
    const [selectedPerson, setSelectedPerson] = useState(null);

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
        setMockData((prev) => ({
            ...prev,
            [section]: prev[section].map((milestone) =>
                milestone.id === milestoneId
                    ? { ...milestone, expanded: !milestone.expanded }
                    : milestone
            ),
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
        { id: 'futureTasks', title: 'Công việc kỳ sau', data: mockData.futureTasks },
    ];

    const summaryItems = [
        { className: 'summary-label', content: 'Tổng định mức' },
        { className: 'summary-spacer', content: null },
        { className: 'summary-value', content: calculateTotalTime('estimatedTime') },
        { className: 'summary-spacer', content: null },
        { className: 'summary-result', content: null },
        { className: 'summary-progress', content: null },
        { className: 'summary-actual', content: calculateTotalTime('actualTime') },
        { className: 'summary-note', content: null },
    ];

    return (
        <MainLayout showFooter={true}>
            <Box className='department-report-wrapper'>
                <Box className='department-report-header'>
                    <Box className='title'>Báo cáo công việc Bp Hạ tầng</Box>
                </Box>

                <Box className='tabs-container'>
                    <Box>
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
                    <Box className='personal-select-container'>
                        <Box className='select-label'>Xem báo cáo của cá nhân</Box>
                        <Box className='select-wrapper'>
                            <SelectWithPagination
                                name='personal-select'
                                control={control}
                                value={selectedPerson}
                                setValue={setSelectedPerson}
                                placeholder='Chọn cá nhân'
                                isNoLabel={true}
                                isClearable={false}
                                isDisable={false}
                                isMulti={false}
                                menuPosition='absolute'
                                apiConfig={{
                                    transformData: () => personalOptions,
                                    buildParams: () => ({}),
                                    customApi: async () => ({
                                        data: {
                                            result: {
                                                DATA: {
                                                    records: personalOptions,
                                                    total_record: personalOptions.length,
                                                },
                                            },
                                        },
                                    }),
                                }}
                            />
                        </Box>
                    </Box>
                </Box>

                {activeTab === 'work' && (
                    <TableContainer summary={summaryItems} headers={TABLE_HEADERS}>
                        <TreeTable
                            sections={tableSections}
                            headers={TABLE_HEADERS}
                            onToggleMilestone={toggleMilestone}
                        />
                    </TableContainer>
                )}

                {activeTab === 'target' && (
                    <DepartmentPerformanceReport isEmbedded={true} />
                )}

                <Box className='footer-actions'>
                    <Box className='btn-cancel'>Đóng</Box>
                    <Box className='btn-draft'>Lưu nháp</Box>
                    <Box className='btn-submit'>Tiếp tục</Box>
                </Box>
            </Box>
        </MainLayout>
    );
}
