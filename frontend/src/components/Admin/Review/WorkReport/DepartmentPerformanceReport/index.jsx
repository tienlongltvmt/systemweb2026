import React, { useState, useEffect } from 'react';
import { Box, Typography, TextField } from '@material-ui/core';
import Checkbox from '@newCommon/Checkbox';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import MainLayout from '@commons/MainLayout';
import WorkListPopup from '../PopupWorkReportList/WorkListPopup';
import './index.scss';

const generateClamp = (value) => {
  const min = value * 0.5;
  const mid = `calc(100vw * ${value} / 1920)`;
  const max = value;
  return `clamp(${min}px, ${mid}, ${max}px)`;
};

const DepartmentPerformanceReport = ({
    isEmbedded = false,
    kpiData,
    reportData,
    kpiFormData = [],
    onKpiDataChange,
    onCancel,
    onSaveDraft,
    onEdit,
    onSubmit,
    onApprove,
    onDeny,
    onCancelReport,
    onDelete,
    loading = false,
    isFromDetail = false,
    isNewVersion = false,
    reportState = null,
    reportWorkData = null,
    totalKpiReportPercent = 0
}) => {
    const [data, setData] = useState({ groups: [], totalAssignedQuota: 0, totalActualQuota: 0 });
    const [popupOpen, setPopupOpen] = useState(false);
    const [popupWorkData, setPopupWorkData] = useState([]);
    const [maxHeight, setMaxHeight] = useState('67vh');

    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl
                ? headerPageEl.getBoundingClientRect().height
                : 0;

            const workReportHeaderEl = document.querySelector('.work-report-header');
            const workReportHeaderHeight = workReportHeaderEl
                ? workReportHeaderEl.getBoundingClientRect().height
                : 0;

            const reportFooterEl = document.querySelector('.report-footer');
            const reportFooterHeight = reportFooterEl
                ? reportFooterEl.getBoundingClientRect().height
                : 0;

            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + workReportHeaderHeight + reportFooterHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 130;
            setMaxHeight(`${calculatedMaxHeight}px`);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);

        const headerPageEl = document.querySelector('.header-page');
        const workReportHeaderEl = document.querySelector('.work-report-header');
        const reportFooterEl = document.querySelector('.report-footer');

        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });

        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (workReportHeaderEl) resizeObserver.observe(workReportHeaderEl);
        if (reportFooterEl) resizeObserver.observe(reportFooterEl);

        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);
    const POSITIVE = 'positive';
    const NEGATIVE = 'negative';
    const QUALITATIVE = 'qualitative';

    const toNumber = (value) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : 0;
    };

    const displayCompletionRate = (data) => {
        const actual = toNumber(data?.actualValue ?? data?.actual_amount ?? 0);
        const assign = toNumber(data?.assign_amount ?? data?.value ?? 0);
        const kpiType = (data?.kpi_type || '').toLowerCase();

        // Định tính: Đạt = 100%, Không đạt = 0% (không phụ thuộc chỉ tiêu giao)
        if (kpiType === QUALITATIVE) {
            return actual > 0 ? 100 : 0;
        }

        // Không có giá trị giao => 0%
        if (assign === 0) return 0;
        // TH.2.1: Nếu Loại KPI = Thuận: thì % hoàn thành = (giá trị thực hiện/ giá trị giao) * 100% 
        if (kpiType === POSITIVE) {
            return (actual / assign) * 100;
        } else if (kpiType === NEGATIVE) {
            // TH.2.2: Nếu Loại KPI = Nghịch: thì % hoàn thành = [(1 - giá trị thực tế / giá trị giao) + 1] *100%
           return ((1 - (actual / assign)) + 1) * 100;
        }

        return 0;
    }

    // Transform KPI data từ API thành table format
    const transformKpiDataToTableFormat = (kpiData, reportData, existingFormData = [], isNewVersion = false) => {
        // Lấy phần trăm từ reportData
        const professionalPercent = reportData?.checkResponseData?.kpi_professional_percent || 0;
        const personalPercent = reportData?.checkResponseData?.kpi_personal_percent || 0;
        const managementPercent = reportData?.checkResponseData?.kpi_management_percent || 0;

        const groups = [];

        // Helper function để lấy existing data
        const getExistingData = (id) => {
            const fromFormData = existingFormData.find(item => item.id === id) || {};
            return fromFormData;
        };

        // Map professional KPI
        if (kpiData?.professional?.length > 0) {
            groups.push({
                id: 'professional',
                groupName: `Chỉ tiêu chuyên môn (${professionalPercent}%)`,
                items: kpiData.professional.map(item => {
                    const existing = getExistingData(item.id);
                    const actualValue = (existing.actualValue !== undefined && !isNewVersion) ? existing.actualValue : (isNewVersion ? 0 : (item.actual_amount || 0));
                    const assignAmount = item.assign_amount ?? 0;
                    const kpiType = item.kpi_type || '';
                    const isKpiAssigned = item.is_kpi_assigned ?? false;
                    return {
                        id: item.id,
                        kpiName: item.name,
                        measurementMethod: item.measurement_method || '',
                        weight: item.assign_ratio || 0,
                        is_kpi_assigned: isKpiAssigned,
                        // targetValue: item.target_amount || item.assign_amount || 0,
                        value: assignAmount,
                        unit: item.uom?.name || '',
                        progress: item.progress || 0,
                        systemValue: item.system_amount || 0,
                        actualValue,
                        kpi_type: kpiType,
                        completionRate: displayCompletionRate({ actualValue, assign_amount: assignAmount, kpi_type: kpiType }),
                        explanation: (existing.explanation !== undefined && !isNewVersion) ? existing.explanation : (isNewVersion ? '' : (item.note || '')),
                        item_id: item.item_id || null
                    };
                })
            });
        }

        // Map personal KPI
        if (kpiData?.personal?.length > 0) {
            groups.push({
                id: 'personal',
                groupName: `Chỉ tiêu Cá nhân (${personalPercent}%)`,
                items: kpiData.personal.map(item => {
                    const existing = getExistingData(item.id);
                    const actualValue = (existing.actualValue !== undefined && !isNewVersion) ? existing.actualValue : (isNewVersion ? 0 : (item.actual_amount || 0));
                    const assignAmount = item.assign_amount ?? 0;
                    const kpiType = item.kpi_type || '';
                    const isKpiAssigned = item.is_kpi_assigned ?? false;
                    return {
                        id: item.id,
                        kpiName: item.name,
                        measurementMethod: item.measurement_method || '',
                        weight: item?.ratio || 0,
                        // targetValue: item.target_amount || item.assign_amount || 0,
                        value: assignAmount,
                        unit: item.uom?.name || '',
                        progress: item.progress || 0,
                        systemValue: item.system_amount || 0,
                        actualValue,
                        kpi_type: kpiType,
                        is_kpi_assigned: isKpiAssigned,
                        completionRate: displayCompletionRate({ actualValue, assign_amount: assignAmount, kpi_type: kpiType }),
                        explanation: (existing.explanation !== undefined && !isNewVersion) ? existing.explanation : (isNewVersion ? '' : (item.note || '')),
                        item_id: item.item_id || null
                    };
                })
            });
        }

        // Map management KPI
        if (kpiData?.management?.length > 0) {
            groups.push({
                id: 'management',
                groupName: `Chỉ tiêu Quản lý (${managementPercent}%)`,
                items: kpiData.management.map(item => {
                    const existing = getExistingData(item.id);
                    const actualValue = (existing.actualValue !== undefined && !isNewVersion) ? existing.actualValue : (isNewVersion ? 0 : (item.actual_amount || 0));
                    const assignAmount = item.assign_amount ?? 0;
                    const kpiType = item.kpi_type || '';
                    const isKpiAssigned = item.is_kpi_assigned ?? false;
                    return {
                        id: item.id,
                        kpiName: item.name,
                        measurementMethod: item.measurement_method || '',
                        weight: item?.ratio || 0,
                        // targetValue: item.target_amount || item.assign_amount || 0,
                        value: assignAmount,
                        unit: item.uom?.name || '',
                        progress: item.progress || 0,
                        systemValue: item.system_amount || 0,
                        actualValue,
                        kpi_type: kpiType,
                        is_kpi_assigned: isKpiAssigned,
                        completionRate: displayCompletionRate({ actualValue, assign_amount: assignAmount, kpi_type: kpiType }),
                        explanation: (existing.explanation !== undefined && !isNewVersion) ? existing.explanation : (isNewVersion ? '' : (item.note || '')),
                        item_id: item.item_id || null
                    };
                })
            });
        }

        // Tính tổng định mức
        let totalAssignedQuota = reportData?.detailData?.assigned_standard_percentage;
        let totalActualQuota = reportData?.detailData?.actual_efficiency_percentage;

        // Lấy thông tin nhân viên từ reportData
        let departmentName = `${reportData?.formData?.department_name || ''}`;

        return {
            reportTitle: 'Báo cáo công việc đơn vị',
            departmentName,
            totalAssignedQuota,
            totalActualQuota,
            groups
        };
    };

    // Transform dữ liệu khi nhận props
    useEffect(() => {
        if (kpiData) {
            const transformedData = transformKpiDataToTableFormat(kpiData, reportData, kpiFormData, isNewVersion);
            setData(transformedData);

            // Gọi callback ngay sau khi transform data nếu cần thiết
            if (onKpiDataChange && transformedData.groups.length > 0) {
                const kpiFormDataResult = [];
                transformedData.groups.forEach(group => {
                    group.items.forEach(item => {
                        kpiFormDataResult.push({
                            id: item.id,
                            kpi_id: item.id,
                            actualValue: item.actualValue || 0,
                            explanation: item.explanation || '',
                            groupId: group.id,
                            item_id: item.item_id || null,
                            completion_rate: item.completionRate,
                            assign_ratio: item.weight,
                            // target_amount: item.targetValue,
                            assign_amount: item.value,
                            system_amount: item.systemValue,
                            is_kpi_assigned: item.is_kpi_assigned || false
                        });
                    });
                });

                // Chỉ gọi callback nếu dữ liệu thay đổi so với kpiFormData hiện tại
                const hasChanges = kpiFormDataResult.some((newItem, index) => {
                    const currentItem = kpiFormData[index];
                    return !currentItem ||
                           newItem.actualValue !== currentItem.actualValue ||
                           newItem.explanation !== currentItem.explanation ||
                           newItem.is_kpi_assigned !== currentItem.is_kpi_assigned;
                });

                if (hasChanges || kpiFormData.length === 0) {
                    onKpiDataChange(kpiFormDataResult);
                }
            }
        }
    }, [kpiData, reportData]);

    const handleInputChange = (groupId, itemId, field, value) => {
        // Validation cho field actualValue - chỉ cho phép số
        if (field === 'actualValue') {
            // Cho phép số thập phân, số nguyên, số âm
            const numericRegex = /^-?\d*\.?\d*$/;
            if (value !== '' && !numericRegex.test(value)) {
                return; // Không update nếu không phải số
            }
        }

        setData(prev => {
            const updatedGroups = prev.groups.map(group =>
                group.id === groupId
                    ? {
                        ...group,
                        items: group.items.map(item => {
                            if (item.id !== itemId) return item;
                            if (field === 'actualValue') {
                                const completionRate = displayCompletionRate({
                                    actualValue: value,
                                    assign_amount: item.value ?? item.assign_amount ?? 0,
                                    kpi_type: item.kpi_type || item.kpiType
                                });
                                return { ...item, actualValue: value, completionRate };
                            }
                            return { ...item, [field]: value };
                        })
                    }
                    : group
            );

            const totalAssignedQuota = updatedGroups.reduce((groupAcc, group) => {
                return groupAcc + group.items.reduce((itemAcc, item) => itemAcc + (Number(item.weight) || 0), 0);
            }, 0);

            const totalActualQuota = updatedGroups.reduce((groupAcc, group) => {
                return groupAcc + group.items.reduce((itemAcc, item) => itemAcc + (Number(item.completionRate) || 0), 0);
            }, 0);

            const newData = {
                ...prev,
                groups: updatedGroups,
                totalAssignedQuota,
                totalActualQuota
            };

            // Gọi callback để truyền dữ liệu về parent component
            if (onKpiDataChange) {
                const kpiFormData = [];
                newData.groups.forEach(group => {
                    group.items.forEach(item => {
                        kpiFormData.push({
                            id: item.id,
                            kpi_id: item.id,
                            actualValue: item.actualValue || 0,
                            explanation: item.explanation || '',
                            groupId: group.id,
                            item_id: item.item_id || null,
                            completion_rate: item.completionRate,
                            assign_ratio: item.weight,
                            // target_amount: item.targetValue,
                            assign_amount: item.value,
                            system_amount: item.systemValue,
                            is_kpi_assigned: item.is_kpi_assigned || false
                        });
                    });
                });
                onKpiDataChange(kpiFormData);
            }

            return newData;
        });
    };

    const columns = [
        {
            key: 'kpiName',
            title: 'Chỉ tiêu',
            minWidth: 330,
            width: generateClamp(330),
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                const hasWork = !isParent && hasWorkForKpi(row.id);
                return (
                    <Typography style={{ 
                        fontSize: 14, 
                        fontWeight: 600, 
                        color: isParent ? '#151515' : (hasWork ? '#005FAF' : '#151515'),
                        cursor: hasWork ? 'pointer' : 'default'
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
                if (isParent) return null;
                if (row.weight === null || row.weight === undefined) {
                    return <Typography style={{ fontSize: 14 }}></Typography>;
                }
                const num = Number(row.weight);
                const rounded = Math.round(num * 100) / 100;
                return (
                    <Typography style={{ fontSize: 14 }}>
                        {rounded % 1 === 0 ? `${rounded}%` : `${rounded.toFixed(2)}%`}
                    </Typography>
                );
            }
        },
        // {
        //     key: 'targetValue',
        //     title: 'Chỉ tiêu',
        //     minWidth: 100,
        //     width: generateClamp(100),
        //     align: 'center',
        //     render: (row) => {
        //         const isParent = data.groups.some(g => g.id === row.id);
        //         return isParent ? null : <Typography style={{ fontSize: 14 }}>{row.targetValue}%</Typography>;
        //     }
        // },
        {
            key: 'value',
            title: 'Giá trị',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            hasAction: true,
            render: (row) => {
              const isParent = data.groups.some(g => g.id === row.id);
              if (isParent) return null;

              const kpiType = (row.kpi_type || row.kpiType || '').toLowerCase();
              if (kpiType === QUALITATIVE) {
                const isChecked = row.is_kpi_assigned ?? false;
                const groupId = data.groups.find(g => g.items.some(i => i.id === row.id))?.id;
                return (
                    <Checkbox
                        checked={isChecked}
                        disabled
                        onChange={(e) => {
                            if (isFromDetail) return;
                            const newValue = e?.target?.checked ?? false;
                            handleInputChange(groupId, row.id, 'is_kpi_assigned', newValue);
                        }}
                    />
                );
            }

              if ((row.value === null || row.value === undefined) && row.type_group == 'professional') {
                  return <Typography style={{ fontSize: 14 }}></Typography>;
              }
              const num = Number(row.value);
              const rounded = Math.round(num * 100) / 100;
              return (
                  <Typography style={{ fontSize: 14 }}>
                    {
                      row.type_group == 'professional' ?
                        rounded % 1 === 0 ? rounded : rounded.toFixed(2)
                      :
                        row.weight
                    }
                  </Typography>
              );
          }
        },
        {
            key: 'unit',
            title: 'ĐVT',
            minWidth: 80,
            width: generateClamp(80),
            align: 'center',
            render: (row) => {
                const isParent = data.groups.some(g => g.id === row.id);
                if (isParent) return null;
                
                const kpiType = (row.kpi_type || row.kpiType || '').toLowerCase();
                if (kpiType === QUALITATIVE) {
                    return <Typography style={{ fontSize: 14 }}></Typography>;
                }
                
                return <Typography style={{ fontSize: 14 }}>{row.unit || ''}</Typography>;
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
                if (isParent) return null;
                if (row.progress === null || row.progress === undefined) {
                    return <Typography style={{ fontSize: 14 }}></Typography>;
                }
                const num = Number(row.progress);
                const rounded = Math.round(num * 100) / 100;
                return (
                  row.type_group == 'professional' ?
                    <Typography style={{ fontSize: 14 }}>
                        {rounded % 1 === 0 ? `${rounded}%` : `${rounded.toFixed(2)}%`}
                    </Typography> : null
              );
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
                return row.type_group == 'professional' ?
                  (isParent ? null : <Typography style={{ fontSize: 14 }}>{row.systemValue !== null ? row.systemValue : ''}</Typography>)
                : null;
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
                const kpiType = (row.kpi_type || row.kpiType || '').toLowerCase();

                if (kpiType === QUALITATIVE) {
                    const isChecked = Number(row.actualValue ?? 0) > 0;
                    return (
                        <Checkbox
                            checked={isChecked}
                            disabled={isFromDetail}
                            onChange={(e) => {
                                if (isFromDetail) return;
                                const newValue = e?.target?.checked ? 100 : 0;
                                handleInputChange(groupId, row.id, 'actualValue', newValue);
                            }}
                        />
                    );
                }

                const formatActualValue = (val) => {
                    if (val === null || val === undefined || val === '') return '';
                    const num = Number(val);
                    if (isNaN(num)) return val;
                    const rounded = Math.round(num * 100000) / 100000;
                    return rounded % 1 === 0 ? rounded.toString() : rounded.toFixed(5);
                };

                return (
                    <TextField
                        value={formatActualValue(row.actualValue)}
                        onChange={(e) => {
                            if (!isFromDetail) {
                                handleInputChange(groupId, row.id, 'actualValue', e.target.value);
                            }
                        }}
                        variant="outlined"
                        size="small"
                        disabled={isFromDetail}
                        style={{
                            width: '100%',
                            fontSize: 14,
                            backgroundColor: isFromDetail ? '#f5f5f5' : 'white'
                        }}
                        inputProps={{
                            style: {
                                textAlign: 'center',
                                fontSize: 14,
                                color: isFromDetail ? '#999' : 'inherit'
                            }
                        }}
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
                const kpiType = (row.kpi_type || row.kpiType || '').toLowerCase();
                if (isParent) return null;

                if(row.type_group == 'professional') {
                  const num = Number(row.completionRate);
                  const rounded = Math.round(num * 100) / 100;
                  return (
                      <Typography style={{ fontSize: 14 }}>
                          {rounded % 1 === 0 ? rounded : rounded.toFixed(2)}
                      </Typography>
                  );
                } else {
                  let num = Number(row.completionRate);

                  if(kpiType == QUALITATIVE) {
                    num = Number(row.completionRate / 100);
                  } else if(kpiType == POSITIVE) {
                      num = Number((Number(row.actualValue) / Number(row.weight)));
                  } else {
                      num = Number([1 - (Number(row.actualValue) / Number(row.weight)) + 1]);
                  }
                  const rounded = Math.round(num * 100);

                  return (
                    <Typography style={{ fontSize: 14 }}>
                        {rounded % 1 === 0 ? rounded : rounded.toFixed(2)}
                    </Typography>
                );
                }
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
                        onChange={(e) => {
                            if (!isFromDetail) {
                                handleInputChange(groupId, row.id, 'explanation', e.target.value);
                            }
                        }}
                        variant="outlined"
                        size="small"
                        disabled={isFromDetail}
                        style={{
                            width: '100%',
                            backgroundColor: isFromDetail ? '#f5f5f5' : 'white'
                        }}
                        inputProps={{
                            style: {
                                textAlign: 'center',
                                fontSize: 14,
                                color: isFromDetail ? '#999' : 'inherit'
                            }
                        }}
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
        completionRate: null,
        explanation: '',
        children: group.items.map(item => ({
          ...item,
          type_group: group.id
        }))
    }));

    const hasWorkForKpi = (kpiId) => {
        if (!reportWorkData) return false;
        return Object.values(reportWorkData).some(section => 
            Array.isArray(section) && section.some(milestone => 
                milestone.tasks && Array.isArray(milestone.tasks) && 
                milestone.tasks.some(task => task.kpi_id === kpiId)
            )
        );
    };

    const handleRowClick = (row) => {
        const isParent = data.groups.some(g => g.id === row);
        if (isParent || !reportWorkData) return;

        const workData = [];
        Object.values(reportWorkData).forEach(section => {
            if (Array.isArray(section)) {
                section.forEach(milestone => {
                    if (milestone.tasks && Array.isArray(milestone.tasks)) {
                        milestone.tasks.forEach(task => {
                            if (task.kpi_id === row) {
                                workData.push({
                                    name: task.code,
                                    assignee: task.assignee,
                                    deadline: task.deadline,
                                    progress: task.progress,
                                    request_name: task.name,
                                    requestId: task.requestId || task.id,
                                    kpi_id: task.kpi_id,
                                    task_og: task
                                });
                            }
                        });
                    }
                });
            }
        });

        if (workData.length === 0) return;

        setPopupWorkData(workData);
        setPopupOpen(true);
    };

    const content = (
        <Box className="department-performance-report">
            <CustomizedGroupTable
                    columns={columns}
                    dataSource={tableData}
                    defaultCollapse={false}
                    hideExpandIcon={true}
                    childrenColumns={columns}
                    disableResize={true}
                    handleClickRow={handleRowClick}
                    styleScrollX={{
                        overflowX: 'auto',
                        overflowY: 'auto'
                    }}
                    maxHeight={maxHeight}
                />

            <Box className="report-footer" style={{
                marginTop: 28,
                padding: '0 20px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <Box>
                    <Typography style={{ fontSize: 16, marginBottom: 4, color: '#000000' }}>
                        Tổng KPI <span style={{ color: '#EE0000', fontWeight: 600, fontSize: 18, marginLeft: 24 }}>{totalKpiReportPercent}%</span>
                    </Typography>
                </Box>

                {isEmbedded && (onCancel || onSaveDraft || onSubmit || onApprove || onDeny || onCancelReport) && (
                    <Box className='performance-footer-actions'>
                        {onCancel && (
                            <Box
                                className={`btn-cancel ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onCancel}
                            >
                                Đóng
                            </Box>
                        )}
                        {!isFromDetail && onSaveDraft && (
                            <Box
                                className={`btn-draft ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onSaveDraft}
                            >
                                Lưu nháp
                            </Box>
                        )}
                        {(isFromDetail && reportState === 'draft') && onEdit && (
                            <Box
                                className={`btn-edit ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onEdit}
                                style={{
                                    padding: '8px 28px',
                                    borderRadius: '50px',
                                    border: '1px solid #005FAF',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    color: '#005FAF',
                                }}
                            >
                                Chỉnh sửa
                            </Box>
                        )}
                        {isFromDetail && reportState !== 'draft' && onCancelReport && (
                            <Box
                                className={`btn-cancel-report ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onCancelReport}
                            >
                                Hủy
                            </Box>
                        )}
                        {(!isFromDetail || reportState === 'draft') && onSubmit && (
                            <Box
                                className={`btn-submit ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onSubmit}
                            >
                                Gửi duyệt
                            </Box>
                        )}
                        {(isFromDetail && reportState === 'draft') && onDelete && (
                            <Box
                                className={`btn-delete ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onDelete}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '50px',
                                    border: '1px solid #EE0000',
                                    cursor: loading ? 'not-allowed' : 'pointer',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                    color: '#EE0000',
                                }}
                            >
                                Xoá
                            </Box>
                        )}
                        {isFromDetail && onDeny && (
                            <Box
                                className={`btn-deny ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onDeny}
                            >
                                Từ chối
                            </Box>
                        )}
                        {isFromDetail && onApprove && (
                            <Box
                                className={`btn-approve ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : onApprove}
                            >
                                Duyệt
                            </Box>
                        )}
                    </Box>
                )}
            </Box>
        </Box>
    );

    return isEmbedded ? (
        <>
            {content}
            <WorkListPopup 
                open={popupOpen} 
                onClose={() => setPopupOpen(false)} 
                workData={popupWorkData} 
            />
        </>
    ) : (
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
                        <Typography style={{ fontSize: 16, marginBottom: 4, color: '#000000' }}>
                            Tổng KPI <span style={{ color: '#EE0000', fontWeight: 600, fontSize: 18, marginLeft: 24 }}>{totalKpiReportPercent}%</span>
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
