import React, { useState, useEffect } from 'react';
import { Box, TextField, IconButton, Typography, Tooltip } from '@material-ui/core';
import { ExpandMore, ChevronRight, Visibility } from '@material-ui/icons';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';
import { withStyles } from '@material-ui/core/styles';
import NumberTextField from './NumberTextField';
import './index.scss';

const CustomTooltip = withStyles({
    tooltip: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 12px',
        maxWidth: '800px',
        // height: '29px',
        background: 'rgba(0, 95, 175, 0.4)',
        borderRadius: '8px',
        fontSize: '14px',
        color: '#fff',
    },
    arrow: {
        '&::before': {
            backgroundColor: 'rgba(0, 95, 175, 0.4) !important',
            border: 'none',
        },
    },
})(Tooltip);

const DEPARTMENT = 'department';
const EMPLOYEE = 'employee';

const KPITable = ({
    data,
    columns,
    currentRound,
    showEvaluationSection = true,
    canEditEvaluation = true,
    baseColumnsCount = 9,
    evaluationColumnsCount = 0,
    expandedDeptItems,
    expandedMembers,
    expandedGroups,
    toggleDeptItems,
    toggleMember,
    toggleGroup,
    handleInputChange,
    handleViewReport,
    control,
    errors,
    clearErrors,
    watch
}) => {
    const [maxHeight, setMaxHeight] = useState('67vh');

    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const kpiReviewHeaderEl = document.querySelector('.kpi-review-header');
            const kpiReviewHeaderHeight = kpiReviewHeaderEl 
                ? kpiReviewHeaderEl.getBoundingClientRect().height
                : 0;

            const viewInfoEl = document.querySelector('.view-info');
            const viewInfoHeight = viewInfoEl
                ? viewInfoEl.getBoundingClientRect().height
                : 0;

            const kpiReviewFooterEl = document.querySelector('.kpi-review-footer');
            const kpiReviewFooterHeight = kpiReviewFooterEl
                ? kpiReviewFooterEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + kpiReviewHeaderHeight + viewInfoHeight + kpiReviewFooterHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 90;
            setMaxHeight(`${calculatedMaxHeight}px`);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const kpiReviewHeaderEl = document.querySelector('.kpi-review-header');
        const viewInfoEl = document.querySelector('.view-info');
        const kpiReviewFooterEl = document.querySelector('.kpi-review-footer');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (kpiReviewHeaderEl) resizeObserver.observe(kpiReviewHeaderEl);
        if (viewInfoEl) resizeObserver.observe(viewInfoEl);
        if (kpiReviewFooterEl) resizeObserver.observe(kpiReviewFooterEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);
    const baseColumns = columns.slice(0, baseColumnsCount);
    const evaluationColumns = columns.slice(baseColumnsCount, baseColumnsCount + evaluationColumnsCount);
    // Luôn tạo inputColumns khi showEvaluationSection là true để có thể disable input
    const inputColumns = showEvaluationSection ? columns.slice(baseColumnsCount + evaluationColumnsCount) : [];

    const renderEvaluationCells = (item) =>
        !showEvaluationSection
            ? null
            : evaluationColumns.map((col) => {
                  // Sử dụng roundIndex (index gốc trong assessment_rounds) để map đúng với data
                  const phaseIndex = col.roundIndex + 1;
                  const evaluatedValue = item[`phase${phaseIndex}Score`] ?? '';
                  const actualValue = item.actualValue;

                  // So sánh giá trị đánh giá với GT Thực hiện để xác định màu
                  let textColor = '#151515'; // Mặc định màu đen
                  const evalNum = evaluatedValue !== '' ? parseFloat(evaluatedValue) : null;
                  const actualNum = actualValue !== undefined && actualValue !== null ? parseFloat(actualValue) : null;
                  
                  if (evalNum !== null && !isNaN(evalNum) && actualNum !== null && !isNaN(actualNum)) {
                      if (evalNum < actualNum) {
                          textColor = '#EE0000'; // Đỏ nếu nhỏ hơn
                      } else if (evalNum > actualNum) {
                          textColor = '#005FAF'; // Xanh nếu lớn hơn
                      } else {
                          textColor = '#151515'; // Đen nếu bằng
                      }
                  }

                  return (
                      <Box
                          key={`${item.id}-${col.key}`}
                          style={{ width: col.width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                      >
                          <span
                              style={{
                                  color: textColor,
                                  fontWeight: 600,
                              }}
                          >
                              {evaluatedValue !== '' ? evaluatedValue : ''}
                          </span>
                          {
                            item[`phase${phaseIndex}Note`]?.length > 0 ? 
                            <CustomTooltip title={item[`phase${phaseIndex}Note`] || ''} placement='top' arrow>
                                <InfoOutlinedIcon style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }} />
                            </CustomTooltip>
                            : null
                          }
                      </Box>
                  );
              });

    const renderInputCells = (contextPath, item) => {
        if (!showEvaluationSection || inputColumns.length !== 2) return null;
        
        // Xác định giá trị mặc định dựa trên round hiện tại
        // Lần 1: lấy từ actualValue
        // Lần 2+: lấy từ đánh giá lần trước (phase[currentRound-1]Score)
        const getDefaultValue = () => {
            if (currentRound === 1) {
                return item.actualValue || '';
            }
            const previousPhaseScore = item[`phase${currentRound - 1}Score`];
            return previousPhaseScore || '';
        };
        
        return (
            <>
                <Box style={{ width: inputColumns[0].width, display: 'flex', flexDirection: 'column' }}>
                    <NumberTextField
                        name={`${contextPath}${item.id}.evaluatedValue`}
                        control={control}
                        error={errors[`${contextPath}${item.id}.evaluatedValue`]}
                        type='number'
                        center
                        placeholder='0'
                        disabled={!canEditEvaluation}
                        clearErrors={clearErrors}
                        watch={watch}
                        defaultValue={getDefaultValue()}
                    />
                </Box>
                <Box style={{ width: inputColumns[1].width, display: 'flex', flexDirection: 'column' }}>
                    <NumberTextField
                        name={`${contextPath}${item.id}.evaluatedNote`}
                        control={control}
                        error={errors[`${contextPath}${item.id}.evaluatedNote`]}
                        type='text'
                        placeholder='Ghi chú'
                        disabled={!canEditEvaluation}
                        clearErrors={clearErrors}
                    />
                </Box>
            </>
        );
    };

    const renderKPIRow = (item, isLastRow = false, contextPath = '') => {
        const cells = [
            item.kpiName,
            `${item.weight}%`,
            // Ẩn cột chỉ tiêu
            // item.targetValue,
            item.value,
            item.unit,
            `${item.progress}%`,
            item.systemValue,
            item.actualValue,
            `${item.completionRate}%`,
        ];

        return (
            <Box key={item.id} className='kpi-row' style={{ ...(minWidth ? { minWidth } : { width: '100%', minWidth: 0 }) }}>
                {cells.map((value, idx) => {
                    const column = baseColumns[idx];
                    const isBoldColumn = ['system', 'actual', 'completion'].includes(column.key);
                    // Ẩn cột "Giá trị" (value) và "ĐVT" (unit) nếu kpiType là qualitative
                    if ((column.key === 'value' || column.key === 'unit') && item.kpiType === 'qualitative') {
                        return (
                            <Box
                                key={column.key}
                                style={{
                                    width: column.width,
                                    flex: column.flex,
                                    minWidth: column.minWidth,
                                    maxWidth: column.maxWidth,
                                }}
                            />
                        );
                    }
                    
                    return (
                        <Box
                            key={column.key}
                            title={value}
                            style={{
                                width: column.width,
                                flex: column.flex,
                                minWidth: column.minWidth,
                                maxWidth: column.maxWidth,
                                fontWeight: isBoldColumn ? 600 : 400,
                            }}
                        >
                            <span style={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                display: 'block',
                                width: '100%'
                            }}>
                                {value}
                            </span>
                        </Box>
                    );
                })}
                {renderEvaluationCells(item)}
                {renderInputCells(contextPath, item)}
            </Box>
        );
    };

    const renderGroupSection = (group, isLastGroup = false, lastRowId = null, contextPath = '') => (
        <Box key={group.id}>
            <Box className='group-header' onClick={() => toggleGroup(group.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                <Box className='group-title'>
                    <IconButton size='small'>{expandedGroups[group.id] ? <ExpandMore /> : <ChevronRight />}</IconButton>
                    <Typography 
                        style={{ 
                            // marginLeft: 9,
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            flex: 1,
                            minWidth: 0
                        }} 
                        title={group.groupName}
                    >
                        {group.groupName}
                    </Typography>
                </Box>
            </Box>
            {expandedGroups[group.id] &&
                group.items.map((item, idx) => {
                    const isLastItem = idx === group.items.length - 1 && isLastGroup;
                    return renderKPIRow(item, isLastItem && item.id === lastRowId, contextPath);
                })}
        </Box>
    );

    const getAllRows = () => {
        const allRows = [];
        data.departments.forEach((dept) => {
            if (expandedDeptItems[dept.id]) {
                dept.directItems.forEach((item) => allRows.push({ item, deptId: dept.id }));
            }
            dept.members.forEach((member) => {
                if (expandedMembers[member.id]) {
                    member.groups.forEach((group) => {
                        if (expandedGroups[group.id]) {
                            group.items.forEach((item) => allRows.push({ item, deptId: dept.id, memberId: member.id, groupId: group.id }));
                        }
                    });
                }
            });
        });
        return allRows;
    };

    const allRows = getAllRows();
    const lastRowId = allRows.length > 0 ? allRows[allRows.length - 1].item.id : null;

    const renderMemberSection = (member, isLastMember = false, deptId = '') => (
        <Box key={member.id}>
            <Box className='member-header' onClick={() => toggleMember(member.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                <Box className='member-title'>
                    <IconButton size='small'>{expandedMembers[member.id] ? <ExpandMore /> : <ChevronRight />}</IconButton>
                    <Typography 
                        style={{
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            flex: 1,
                            minWidth: 0
                        }}
                        title={member.name}
                    >
                        {member.name}
                    </Typography>
                </Box>
                <Box className='member-stats'>
                    <Typography>Định mức giao: <strong>{member.totalAssignedQuota} giờ</strong></Typography>
                    <Typography>Định mức thực tế: <strong>{member.totalActualQuota} giờ</strong></Typography>
                    {member.hasReportLink && (
                        <Box className='report-link' onClick={(e) => { e.stopPropagation(); handleViewReport(member.reportId, EMPLOYEE); }}>
                            <Visibility />
                            <span>Xem báo cáo</span>
                        </Box>
                    )}
                </Box>
            </Box>
            {expandedMembers[member.id] &&
                member.groups.map((group, groupIdx) => {
                    const isLastGroup = isLastMember && groupIdx === member.groups.length - 1;
                    const contextPath = `${deptId}.members.${member.id}.groups.${group.id}.`;
                    return renderGroupSection(group, isLastGroup, lastRowId, contextPath);
                })}
        </Box>
    );

    const renderDepartment = (dept, deptIdx) => {
        const isLastDept = deptIdx === data.departments.length - 1;
        return (
            <Box key={dept.id}>
                <Box className='department-header' onClick={() => toggleDeptItems(dept.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    <Box className='department-title'>
                        <IconButton size='small'>{expandedDeptItems[dept.id] ? <ExpandMore /> : <ChevronRight />}</IconButton>
                        <Typography 
                            style={{
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                flex: 1,
                                minWidth: 0
                            }}
                            title={dept.code ? `[${dept.code}] - ${dept.name}` : dept.name}
                        >
                            {dept.code ? `[${dept.code}] - ${dept.name}` : dept.name}
                        </Typography>
                    </Box>
                    <Box className='department-stats'>
                        <Typography>Định mức giao: <strong>{dept.assignStandard} giờ</strong></Typography>
                        <Typography>Định mức thực tế: <strong>{dept.actualStandard} giờ</strong></Typography>
                        {dept.hasReportLink && (
                            <Box className='report-link' onClick={(e) => { e.stopPropagation(); handleViewReport(dept.reportId, DEPARTMENT);}}>
                                <Visibility />
                                <span>Xem báo cáo</span>
                            </Box>
                        )}
                    </Box>
                </Box>
                <>
                    {expandedDeptItems[dept.id] && dept.directItems && dept.directItems.length > 0 && dept.directItems.map((item, idx) => {
                        const isLastDirectItem = idx === dept.directItems.length - 1;
                        const hasMembers = dept.members && dept.members.length > 0;
                        const isLastRow = isLastDirectItem && !hasMembers && isLastDept && item.id === lastRowId;
                        const contextPath = `${dept.id}.directItems.`;
                        return renderKPIRow(item, isLastRow, contextPath);
                    })}
                    {expandedDeptItems[dept.id] && dept.members.map((member, memberIdx) => renderMemberSection(member, isLastDept && memberIdx === dept.members.length - 1, dept.id))}
                </>
            </Box>
        );
    };

    const headerColumns = baseColumns.concat(evaluationColumns);
    const headerWidth = headerColumns.reduce((sum, col) => {
        const colWidth = typeof col.width === 'number' ? col.width : 0;
        return sum + colWidth;
    }, 0);
    const inputWidth = showEvaluationSection ? inputColumns.reduce((sum, col) => sum + (col.width || 0), 0) : 0;
    const minWidth = showEvaluationSection ? `${headerWidth + inputWidth}px` : undefined;

    const groupTitle =
        showEvaluationSection
            ? `Đánh giá lần ${currentRound}`
            : '';

    return (
        <Box className='kpi-table-container' style={{ maxHeight }}>
            <Box className={`table-header ${showEvaluationSection ? 'table-header--fixed-width' : 'table-header--flex-width'}`}>
                <Box className='header-row-1' style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    {headerColumns.map((col) => (
                        <Box
                            key={col.key}
                            className='header-cell'
                            style={{
                                width: col.width,
                                flex: col.flex,
                                minWidth: col.minWidth,
                                maxWidth: col.maxWidth,
                                textAlign: col.key === 'name' ? 'left' : 'center'
                            }}
                        >
                            {col.label}
                        </Box>
                    ))}
                    {showEvaluationSection && inputColumns.length >= 2 && (
                        <Box className='header-group' style={{ width: inputWidth }}>
                            <Box className='group-title'>{groupTitle}</Box>
                            <Box className='group-children'>
                                {inputColumns.map((col) => (
                                    <Box key={col.key} style={{ width: col.width }}>{col.label}</Box>
                                ))}
                            </Box>
                        </Box>
                    )}
                </Box>
            </Box>

            <Box className='table-body' style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                {data.departments.map((dept, idx) => renderDepartment(dept, idx))}
            </Box>
        </Box>
    );
};

export default KPITable;
