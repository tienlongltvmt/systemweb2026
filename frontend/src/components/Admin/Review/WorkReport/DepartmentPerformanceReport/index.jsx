import React, { useState } from 'react';
import { Box, Typography, TextField } from '@material-ui/core';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import MainLayout from '@commons/MainLayout';
import { departmentReportData } from './mockData';
import './index.scss';

const generateClamp = (value) => {
  const min = value * 0.5;
  const mid = `calc(100vw * ${value} / 1920)`;
  const max = value;
  return `clamp(${min}px, ${mid}, ${max}px)`;
};

const DepartmentPerformanceReport = ({ isEmbedded = false }) => {
    const [data, setData] = useState(departmentReportData);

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
            minWidth: 330,
            width: generateClamp(330),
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
            key: 'measurementMethod',
            title: 'Cách đo lường',
            minWidth: 130,
            width: generateClamp(130),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.measurementMethod || ''}</Typography>;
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
            title: 'Giá trị',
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
            title: 'Giải trình/ghi chú',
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
        measurementMethod: '',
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
        <Box className="department-performance-report">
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

        </Box>
    );

    return isEmbedded ? content : (
        <MainLayout showFooter={true}>
            <Box className="department-performance-report">
                <Box className="report-header">
                    <Typography variant="h5" style={{ fontWeight: 600, fontSize: 24, marginBottom: 8 }}>
                        {data.reportTitle}
                    </Typography>
                </Box>

                <Box className="tabs-container" style={{ marginBottom: 16 }}>
                    <Box className="tab">Công việc</Box>
                    <Box className="tab active">Chỉ tiêu</Box>
                </Box>

                {content}

                <Box className="report-footer" style={{ 
                    marginTop: 28, 
                    padding: '20px', 
                    borderTop: '1px solid #E3E3E3',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <Box>
                        <Typography style={{ fontSize: 16, marginBottom: 4 }}>
                            Tổng định mức giao: <span style={{ color: '#005FAF', fontWeight: 600, fontSize: 18 }}>{data.totalAssignedQuota}%</span>
                        </Typography>
                        <Typography style={{ fontSize: 16 }}>
                            Tổng định mức thực tế: <span style={{ color: '#151515', fontWeight: 500, fontSize: 18 }}>{data.totalActualQuota}%</span>
                        </Typography>
                    </Box>
                    <Box style={{ display: 'flex', gap: 18 }}>
                        <button className="btn-secondary">Đóng</button>
                        <button className="btn-outlined">Lưu nháp</button>
                        <button className="btn-primary">Trình duyệt</button>
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    );
};

export default DepartmentPerformanceReport;
