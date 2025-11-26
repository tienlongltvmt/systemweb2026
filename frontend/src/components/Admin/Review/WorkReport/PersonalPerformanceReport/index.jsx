import React, { useState } from 'react';
import { Box, Typography, TextField } from '@material-ui/core';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import MainLayout from '@commons/MainLayout';
import { kpiReportData } from './mockData';
import './styles.scss';

const generateClamp = (value) => {
  const min = value * 0.5;
  const mid = `calc(100vw * ${value} / 1920)`;
  const max = value;

  return `clamp(${min}px, ${mid}, ${max}px)`;
};

const PersonalPerformanceReport = ({ isEmbedded = false }) => {
    const [data, setData] = useState(kpiReportData);

    const handleInputChange = (groupId, itemId, field, value) => {
        setData(prev => ({
            ...prev,
            groups: prev.groups.map(group => 
                group.id === groupId 
                    ? {
                        ...group,
                        items: group.items.map(item =>
                            item.id === itemId ? { ...item, [field]: value } : item
                        )
                    }
                    : group
            )
        }));
    };

    const columns = [
        {
            key: 'kpiName',
            title: 'Chỉ tiêu',
            minWidth: 400,
            width: generateClamp(400),
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return (
                    <Typography style={{ 
                        fontSize: 14, 
                        fontWeight: 600, 
                        color: isParent ? '#151515' : '#005FAF'
                    }}>
                        {row.kpiName}
                    </Typography>
                );
            }
        },
        {
            key: 'weight',
            title: 'Trọng số',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.weight}%</Typography>;
            }
        },
        {
            key: 'targetValue',
            title: 'Chỉ tiêu',
            minWidth: 100,
            width: generateClamp(100),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.targetValue || ''}</Typography>;
            }
        },
        {
            key: 'value',
            title: 'Giá trị giao',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.value !== null ? row.value : ''}</Typography>;
            }
        },
        {
            key: 'unit',
            title: 'DVT',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.unit || ''}</Typography>;
            }
        },
        {
            key: 'progress',
            title: 'Tiến độ CV',
            minWidth: 120,
            width: generateClamp(120),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.progress !== null ? `${row.progress}%` : ''}</Typography>;
            }
        },
        {
            key: 'systemValue',
            title: 'Giá trị hệ thống',
            minWidth: 130,
            width: generateClamp(130),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.systemValue !== null ? row.systemValue : ''}</Typography>;
            }
        },
        {
            key: 'actualValue',
            title: 'Giá trị thực hiện',
            minWidth: 130,
            width: generateClamp(130),
            align: 'center',
            hasAction: true,
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                if (isParent) return null;
                const groupId = data.groups.find(g => g.items.some(i => i.id === row.id))?.id;
                return (
                    <TextField
                        value={row.actualValue || ''}
                        onChange={(e) => handleInputChange(groupId, row.id, 'actualValue', e.target.value)}
                        variant="outlined"
                        size="small"
                        style={{ width: '100%' }}
                        inputProps={{ style: { textAlign: 'center', fontSize: 14 } }}
                    />
                );
            }
        },
        {
            key: 'completionRate',
            title: '% hoàn thành',
            minWidth: 120,
            width: generateClamp(120),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.completionRate}</Typography>;
            }
        },
        {
            key: 'explanation',
            title: 'Giải trình',
            minWidth: 130,
            width: generateClamp(130),
            align: 'center',
            hasAction: true,
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                if (isParent) return null;
                const groupId = data.groups.find(g => g.items.some(i => i.id === row.id))?.id;
                return (
                    <TextField
                        value={row.explanation || ''}
                        onChange={(e) => handleInputChange(groupId, row.id, 'explanation', e.target.value)}
                        variant="outlined"
                        size="small"
                        style={{ width: '100%' }}
                        inputProps={{ style: { textAlign: 'center', fontSize: 14 } }}
                    />
                );
            }
        }
    ];

    const tableData = data.groups.map(group => ({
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
        explanation: '',
        children: group.items
    }));

    const content = (
        <Box className="personal-performance-report">
            {!isEmbedded && (
                <>
                    <Box className="report-header">
                        <Typography variant="h5" style={{ fontWeight: 600, fontSize: 24, marginBottom: 8 }}>
                            {data.reportTitle} {data.employeeName}
                        </Typography>
                    </Box>

                    <Box className="tabs-container" style={{ marginBottom: 16 }}>
                        <Box className="tab">Công việc</Box>
                        <Box className="tab active">Chỉ tiêu</Box>
                    </Box>
                </>
            )}

            <CustomizedGroupTable
                    columns={columns}
                    dataSource={tableData}
                    defaultCollapse={false}
                    hideExpandIcon={true}
                    childrenColumns={columns}
                    disableResize={true}
                    styleScrollX={{
                        overflowX: 'auto',
                        overflowY: 'auto'
                    }}
                />

            <Box className="report-footer" style={{ 
                marginTop: 28, 
                padding: '20px', 
                borderTop: '1px solid #E3E3E3',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Box>
                    <Typography style={{ fontSize: generateClamp(16), marginBottom: generateClamp(4) }}>
                        Tổng định mức giao <span style={{ color: '#005FAF', fontWeight: 600, fontSize: generateClamp(18) }}>{data.totalAssignedQuota}%</span>
                    </Typography>
                    <Typography style={{ fontSize: generateClamp(16) }}>
                        Tổng định mức thực tế <span style={{ color: '#EE0000', fontWeight: 500, fontSize: generateClamp(18) }}>{data.totalActualQuota}%</span>
                    </Typography>
                </Box>
                <Box style={{ display: 'flex', gap: generateClamp(18) }}>
                    <button className="btn-secondary">Đóng</button>
                    <button className="btn-outlined">Lưu nháp</button>
                    <button className="btn-primary">Gửi duyệt</button>
                </Box>
            </Box>
        </Box>
    );

    return isEmbedded ? content : <MainLayout showFooter={true}>{content}</MainLayout>;
};

export default PersonalPerformanceReport;
