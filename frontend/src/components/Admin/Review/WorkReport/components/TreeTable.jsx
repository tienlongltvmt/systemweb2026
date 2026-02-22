import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TreeTable.scss';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import { formatTimeDisplay } from '../utils/timeUtils';
import { PATH_ROUTE } from '@constants/pathRoute';

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip 
        {...props} 
        arrow={false}
        classes={{ popper: className }} 
    />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: '#96BCE1',
        color: '#ffffff',
        padding: '8px 16px',
        fontSize: '13px',
        fontWeight: 400,
        borderRadius: '12px',
        borderTopLeftRadius: 0, 
        marginTop: '12px !important', 
        
        position: 'relative',
        overflow: 'visible',
        filter: 'drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.15))',
    },
    
    [`& .${tooltipClasses.tooltip}::before`]: {
        content: '""',
        position: 'absolute',
        bottom: '100%',
        left: 0,
        width: '18px',
        height: '14px',
        backgroundColor: '#96BCE1',
        clipPath: 'path("M 0 0 Q 2 14 18 14 L 0 14 Z")',
    },
}));

const parseProgress = (task) => {
    const p = task?.progress;
    if (p == null || p === '') return 0;
    const s = typeof p === 'string' ? String(p).replace(/%/g, '').trim() : String(p);
    const n = Number(s);
    return Number.isFinite(n) ? n : 0;
};

const sortByProgressDesc = (a, b) => parseProgress(b) - parseProgress(a);

const TreeTable = ({ sections, headers, onToggleMilestone, onInputChange, hideCode = false, isFromDetail = false }) => {
    const [parentExpanded, setParentExpanded] = React.useState({});

    const generateClamp = (widthStr) => {
        const value = parseFloat(widthStr);
        const min = value * 0.5;
        const mid = `calc(100vw * ${value} / 1920)`;
        const max = value;
        return `clamp(${min}px, ${mid}, ${max}px)`;
    };

    const getColStyle = (width, useClamp = true) => ({
        width: useClamp ? generateClamp(width) : width,
        flexShrink: 0,
        flexGrow: 0,
        boxSizing: 'border-box',
        minWidth: 0,
    });

    const getAlignClass = (align) => {
        switch (align) {
            case 'center':
                return 'col-center';
            case 'right':
                return 'col-right';
            default:
                return 'col-left';
        }
    };

    const toggleParent = (parentId) => {
        setParentExpanded(prev => ({
            ...prev,
            [parentId]: !prev[parentId]
        }));
    };

    return (
        <Box className='tree-table-wrapper'>
            {/* Table Header */}
            <Box className='table-header'>
                {headers.map((header, idx) => (
                    <Box
                        key={idx}
                        className={`header-col ${getAlignClass(header.align)}`}
                        style={{
                            ...getColStyle(header.width, header.useClamp !== false),
                            ...(header.marginLeft ? { marginLeft: header.marginLeft } : {})
                        }}
                    >
                        {header.label}
                    </Box>
                ))}
            </Box>

            {/* Sections */}
            {sections.map((section) => (
                <React.Fragment key={section.id}>
                    <Box className='section-header'>{section.title}</Box>
                    {section.data.map((milestone) => (
                        <Box key={milestone.id} className='milestone-group'>
                            {/* Milestone Header */}
                            <Box
                                className='milestone-header'
                                onClick={() => onToggleMilestone(section.id, milestone.id)}
                                title={hideCode ? milestone.name : `${milestone.code} - ${milestone.name}`}
                            >
                                <svg
                                    width='20'
                                    height='20'
                                    viewBox='0 0 20 20'
                                    fill='none'
                                    style={{
                                        transform: milestone.expanded
                                            ? 'rotate(0deg)'
                                            : 'rotate(-90deg)',
                                        transition: 'transform 0.2s ease',
                                    }}
                                >
                                    <path
                                        d='M5.33 8L10 12.67L14.67 8'
                                        stroke='#151515'
                                        strokeWidth='1.5'
                                        strokeLinecap='round'
                                        strokeLinejoin='round'
                                    />
                                </svg>
                                <span>
                                    {/* SUAP-2112 */}
                                    {milestone.name}
                                </span>
                            </Box>

                            {/* Task Rows */}
                            {milestone.expanded &&
                                milestone.tasks &&
                                (() => {
                                    const parentTasksMap = {}; // Map of parent request_id.id to parent task (parent exists in list)
                                    const virtualParentsMap = {}; // Map of parent_id.id to virtual parent (parent NOT in list)
                                    const childrenMap = {}; // Map of parent_id.id to children array
                                    const standaloneTasks = [];
                                    
                                    // Get all task IDs in this list
                                    const taskIds = new Set(milestone.tasks.map(t => t.id));
                                    
                                    // First pass: identify parent-child relationships
                                    milestone.tasks.forEach(task => {
                                        const parentId = task.parent_id?.id || 0;
                                        if (parentId > 0) {
                                            if (!childrenMap[parentId]) {
                                                childrenMap[parentId] = [];
                                            }
                                            childrenMap[parentId].push(task);
                                        }
                                    });

                                    // Second pass: categorize tasks
                                    milestone.tasks.forEach(task => {
                                        const taskId = task.id;
                                        const parentId = task.parent_id?.id || 0;
                                        
                                        if (childrenMap[taskId] && childrenMap[taskId].length > 0 && taskIds.has(taskId)) {
                                            // This task is a parent (has children in the same list)
                                            parentTasksMap[taskId] = {
                                                parentTask: task,
                                                children: childrenMap[taskId]
                                            };
                                            if (parentExpanded[taskId] === undefined) {
                                                setParentExpanded(prev => ({ ...prev, [taskId]: true }));
                                            }
                                        } else if (parentId > 0 && !taskIds.has(parentId)) {
                                            // Parent exists but NOT in the current list - use virtual parent
                                            if (!virtualParentsMap[parentId]) {
                                                virtualParentsMap[parentId] = {
                                                    parentName: task.parent_id?.name_request || '',
                                                    parentId: parentId,
                                                    children: []
                                                };
                                                if (parentExpanded[`virtual-${parentId}`] === undefined) {
                                                    setParentExpanded(prev => ({ ...prev, [`virtual-${parentId}`]: true }));
                                                }
                                            }
                                            virtualParentsMap[parentId].children.push(task);
                                        } else if (!(parentId > 0 && taskIds.has(parentId))) {
                                            // This is a standalone task (no parent relationship or already handled)
                                            standaloneTasks.push(task);
                                        }
                                        // If parentId > 0 && taskIds.has(parentId), it's a child rendered under its parent
                                    });

                                    // Sắp xếp theo % tiến độ từ lớn đến bé (ưu tiên 2)
                                    Object.values(parentTasksMap).forEach(group => {
                                        group.children.sort(sortByProgressDesc);
                                    });
                                    Object.values(virtualParentsMap).forEach(group => {
                                        group.children.sort(sortByProgressDesc);
                                    });
                                    standaloneTasks.sort(sortByProgressDesc);

                                    const parentGroups = Object.values(parentTasksMap)
                                        .sort((a, b) => parseProgress(b.parentTask) - parseProgress(a.parentTask));
                                    const virtualGroups = Object.values(virtualParentsMap)
                                        .sort((a, b) => {
                                            const maxA = Math.max(0, ...(a.children || []).map(parseProgress));
                                            const maxB = Math.max(0, ...(b.children || []).map(parseProgress));
                                            return maxB - maxA;
                                        });

                                    return (
                                        <>
                                            {parentGroups.map((group) => (
                                                <React.Fragment key={`parent-${group.parentTask.id}`}>
                                                    {/* Parent Task Row */}
                                                    <Box 
                                                        className='task-row parent-task-row'
                                                        style={{ backgroundColor: '#E6EFF7' }}
                                                    >
                                                        {headers.map((header, idx) => {
                                                            let cellContent = group.parentTask[header.dataKey];

                                                            if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                                cellContent = `${group.parentTask[header.dataKey]}h`;
                                                            }

                                                            return (
                                                                <Box
                                                                    key={idx}
                                                                    className={getAlignClass(header.align)}
                                                                    style={{
                                                                        ...getColStyle(header.width, header.useClamp !== false),
                                                                    }}
                                                                >
                                                                    {header.hasInput ? (
                                                                        <input
                                                                            type='text'
                                                                            placeholder={isFromDetail ? '' : (header.inputPlaceholder || '')}
                                                                            value={group.parentTask[header.dataKey] || ''}
                                                                            onChange={(e) => {
                                                                                if (!isFromDetail && onInputChange) {
                                                                                    onInputChange(
                                                                                        section.id,
                                                                                        milestone.id,
                                                                                        group.parentTask.id,
                                                                                        header.dataKey,
                                                                                        e.target.value
                                                                                    );
                                                                                }
                                                                            }}
                                                                            disabled={isFromDetail}
                                                                            className={`task-input ${header.inputCenterText ? 'center-text' : ''} ${isFromDetail ? 'disabled' : ''}`}
                                                                            style={{
                                                                                backgroundColor: isFromDetail ? '#f5f5f5' : 'white',
                                                                                color: isFromDetail ? '#999' : 'inherit',
                                                                                cursor: isFromDetail ? 'not-allowed' : 'text'
                                                                            }}
                                                                        />
                                                                    ) : (
                                                                        <span
                                                                            className='cell-wrapper'
                                                                            title={header.key === 'work' ? (hideCode ? group.parentTask.name : `${group.parentTask.code} - ${group.parentTask.name}`) : (typeof cellContent === 'string' ? cellContent : '')}
                                                                        >
                                                                            {header.key === 'work' ? (
                                                                                <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                                                                    <svg
                                                                                        width='20'
                                                                                        height='20'
                                                                                        viewBox='0 0 20 20'
                                                                                        fill='none'
                                                                                        onClick={(e) => {
                                                                                            e.stopPropagation();
                                                                                            toggleParent(group.parentTask.id);
                                                                                        }}
                                                                                        style={{
                                                                                            transform: parentExpanded[group.parentTask.id] ? 'rotate(0deg)' : 'rotate(-90deg)',
                                                                                            transition: 'transform 0.2s ease',
                                                                                            marginRight: '8px',
                                                                                            cursor: 'pointer',
                                                                                            flexShrink: 0,
                                                                                        }}
                                                                                    >
                                                                                        <path
                                                                                            d='M5.33 8L10 12.67L14.67 8'
                                                                                            stroke='#151515'
                                                                                            strokeWidth='1.5'
                                                                                            strokeLinecap='round'
                                                                                            strokeLinejoin='round'
                                                                                        />
                                                                                    </svg>
                                                                                    <div style={{
                                                                                        overflow: 'hidden',
                                                                                        textOverflow: 'ellipsis',
                                                                                        whiteSpace: 'nowrap',
                                                                                        flex: 1,
                                                                                        minWidth: 0,
                                                                                        color: '#005FAF',
                                                                                        cursor: 'pointer',
                                                                                    }}
                                                                                    onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${group.parentTask?.id}`, '_blank')}
                                                                                    >
                                                                                        {group.parentTask.name}
                                                                                    </div>
                                                                                    {group.parentTask.unplanned && (
                                                                                        <CustomTooltip
                                                                                            title='Công việc ngoài kế hoạch'
                                                                                            placement='bottom-start'
                                                                                        >
                                                                                            <svg
                                                                                                width='18'
                                                                                                height='18'
                                                                                                viewBox='0 0 18 18'
                                                                                                fill='none'
                                                                                                xmlns='http://www.w3.org/2000/svg'
                                                                                                style={{
                                                                                                    marginLeft: '4px',
                                                                                                    flexShrink: 0,
                                                                                                    cursor: 'pointer',
                                                                                                    marginBottom: '-4px',
                                                                                                }}
                                                                                            >
                                                                                                <circle
                                                                                                    cx='9'
                                                                                                    cy='9'
                                                                                                    r='6'
                                                                                                    stroke='#005FAF'
                                                                                                    strokeWidth='1.5'
                                                                                                />
                                                                                                <path
                                                                                                    d='M9 12V8.4'
                                                                                                    stroke='#005FAF'
                                                                                                    strokeWidth='1.5'
                                                                                                    strokeLinecap='round'
                                                                                                />
                                                                                                <circle
                                                                                                    cx='9'
                                                                                                    cy='6'
                                                                                                    r='0,6'
                                                                                                    fill='#005FAF'
                                                                                                />
                                                                                            </svg>
                                                                                        </CustomTooltip>
                                                                                    )}
                                                                                </div>
                                                                            ) : (
                                                                                cellContent
                                                                            )}
                                                                        </span>
                                                                    )}
                                                                </Box>
                                                            );
                                                        })}
                                                    </Box>
                                                    {/* Child Task Rows */}
                                                    {parentExpanded[group.parentTask.id] && group.children.map((task) => (
                                                        <Box key={task.id} className='task-row child-task-row' style={{ paddingLeft: '24px', backgroundColor: '#F2F6FA' }}>
                                                            {headers.map((header, idx) => {
                                                                let cellContent = task[header.dataKey];

                                                                if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                                    cellContent = `${task[header.dataKey]}h`;
                                                                }

                                                                return (
                                                                    <Box
                                                                        key={idx}
                                                                        className={getAlignClass(header.align)}
                                                                        style={{
                                                                            ...getColStyle(header.width, header.useClamp !== false),
                                                                        }}
                                                                    >
                                                                        {header.hasInput ? (
                                                                            <input
                                                                                type='text'
                                                                                placeholder={isFromDetail ? '' : (header.inputPlaceholder || '')}
                                                                                value={task[header.dataKey] || ''}
                                                                                onChange={(e) => {
                                                                                    if (!isFromDetail && onInputChange) {
                                                                                        onInputChange(
                                                                                            section.id,
                                                                                            milestone.id,
                                                                                            task.id,
                                                                                            header.dataKey,
                                                                                            e.target.value
                                                                                        );
                                                                                    }
                                                                                }}
                                                                                disabled={isFromDetail}
                                                                                className={`task-input ${header.inputCenterText ? 'center-text' : ''} ${isFromDetail ? 'disabled' : ''}`}
                                                                                style={{
                                                                                    backgroundColor: isFromDetail ? '#f5f5f5' : 'white',
                                                                                    color: isFromDetail ? '#999' : 'inherit',
                                                                                    cursor: isFromDetail ? 'not-allowed' : 'text'
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <span
                                                                                className='cell-wrapper'
                                                                                title={header.key === 'work' ? (hideCode ? task.name : `${task.code} - ${task.name}`) : (typeof cellContent === 'string' ? cellContent : '')}
                                                                            >
                                                                                {header.key === 'work' ? (
                                                                                    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                                                                        <div style={{
                                                                                            overflow: 'hidden',
                                                                                            textOverflow: 'ellipsis',
                                                                                            whiteSpace: 'nowrap',
                                                                                            flex: 1,
                                                                                            minWidth: 0,
                                                                                            color: '#005FAF',
                                                                                            cursor: 'pointer',
                                                                                        }}
                                                                                        onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${task?.id}`, '_blank')}
                                                                                        >
                                                                                            {task.name}
                                                                                        </div>
                                                                                        {task.unplanned && (
                                                                                            <CustomTooltip
                                                                                                title='Công việc ngoài kế hoạch'
                                                                                                placement='bottom-start'
                                                                                            >
                                                                                                <svg
                                                                                                    width='18'
                                                                                                    height='18'
                                                                                                    viewBox='0 0 18 18'
                                                                                                    fill='none'
                                                                                                    xmlns='http://www.w3.org/2000/svg'
                                                                                                    style={{
                                                                                                        marginLeft: '4px',
                                                                                                        flexShrink: 0,
                                                                                                        cursor: 'pointer',
                                                                                                        marginBottom: '-4px',
                                                                                                    }}
                                                                                                >
                                                                                                    <circle
                                                                                                        cx='9'
                                                                                                        cy='9'
                                                                                                        r='6'
                                                                                                        stroke='#005FAF'
                                                                                                        strokeWidth='1.5'
                                                                                                    />
                                                                                                    <path
                                                                                                        d='M9 12V8.4'
                                                                                                        stroke='#005FAF'
                                                                                                        strokeWidth='1.5'
                                                                                                        strokeLinecap='round'
                                                                                                    />
                                                                                                    <circle
                                                                                                        cx='9'
                                                                                                        cy='6'
                                                                                                        r='0,6'
                                                                                                        fill='#005FAF'
                                                                                                    />
                                                                                                </svg>
                                                                                            </CustomTooltip>
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    cellContent
                                                                                )}
                                                                            </span>
                                                                        )}
                                                                    </Box>
                                                                );
                                                            })}
                                                        </Box>
                                                    ))}
                                                </React.Fragment>
                                            ))}
                                            {/* Virtual Parents (parent not in list, only name_request available) */}
                                            {virtualGroups.map((group) => (
                                                <React.Fragment key={`virtual-${group.parentId}`}>
                                                    {/* Virtual Parent Header Row */}
                                                    <Box 
                                                        className='task-row parent-task-row'
                                                        onClick={() => toggleParent(`virtual-${group.parentId}`)}
                                                        style={{ cursor: 'pointer', backgroundColor: '#E6EFF7' }}
                                                    >
                                                        <Box style={{ display: 'flex', alignItems: 'center', ...getColStyle(headers[0].width, headers[0].useClamp !== false) }}>
                                                            <svg
                                                                width='20'
                                                                height='20'
                                                                viewBox='0 0 20 20'
                                                                fill='none'
                                                                style={{
                                                                    transform: parentExpanded[`virtual-${group.parentId}`] ? 'rotate(0deg)' : 'rotate(-90deg)',
                                                                    transition: 'transform 0.2s ease',
                                                                    marginRight: '8px',
                                                                    flexShrink: 0,
                                                                }}
                                                            >
                                                                <path
                                                                    d='M5.33 8L10 12.67L14.67 8'
                                                                    stroke='#151515'
                                                                    strokeWidth='1.5'
                                                                    strokeLinecap='round'
                                                                    strokeLinejoin='round'
                                                                />
                                                            </svg>
                                                            <span style={{ fontWeight: '500' }}>{group.parentName}</span>
                                                        </Box>
                                                    </Box>
                                                    {/* Virtual Parent's Child Rows */}
                                                    {parentExpanded[`virtual-${group.parentId}`] && group.children.map((task) => (
                                                        <Box key={task.id} className='task-row child-task-row' style={{ paddingLeft: '24px', backgroundColor: '#F2F6FA' }}>
                                                            {headers.map((header, idx) => {
                                                                let cellContent = task[header.dataKey];

                                                                if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                                    cellContent = `${task[header.dataKey]}h`;
                                                                }

                                                                return (
                                                                    <Box
                                                                        key={idx}
                                                                        className={getAlignClass(header.align)}
                                                                        style={{
                                                                            ...getColStyle(header.width, header.useClamp !== false),
                                                                        }}
                                                                    >
                                                                        {header.hasInput ? (
                                                                            <input
                                                                                type='text'
                                                                                placeholder={isFromDetail ? '' : (header.inputPlaceholder || '')}
                                                                                value={task[header.dataKey] || ''}
                                                                                onChange={(e) => {
                                                                                    if (!isFromDetail && onInputChange) {
                                                                                        onInputChange(
                                                                                            section.id,
                                                                                            milestone.id,
                                                                                            task.id,
                                                                                            header.dataKey,
                                                                                            e.target.value
                                                                                        );
                                                                                    }
                                                                                }}
                                                                                disabled={isFromDetail}
                                                                                className={`task-input ${header.inputCenterText ? 'center-text' : ''} ${isFromDetail ? 'disabled' : ''}`}
                                                                                style={{
                                                                                    backgroundColor: isFromDetail ? '#f5f5f5' : 'white',
                                                                                    color: isFromDetail ? '#999' : 'inherit',
                                                                                    cursor: isFromDetail ? 'not-allowed' : 'text'
                                                                                }}
                                                                            />
                                                                        ) : (
                                                                            <span
                                                                                className='cell-wrapper'
                                                                                title={header.key === 'work' ? (hideCode ? task.name : `${task.code} - ${task.name}`) : (typeof cellContent === 'string' ? cellContent : '')}
                                                                            >
                                                                                {header.key === 'work' ? (
                                                                                    <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                                                                        <div style={{
                                                                                            overflow: 'hidden',
                                                                                            textOverflow: 'ellipsis',
                                                                                            whiteSpace: 'nowrap',
                                                                                            flex: 1,
                                                                                            minWidth: 0,
                                                                                            color: '#005FAF',
                                                                                            cursor: 'pointer',
                                                                                        }}
                                                                                        onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${task?.id}`, '_blank')}
                                                                                        >
                                                                                            {task.name}
                                                                                        </div>
                                                                                        {task.unplanned && (
                                                                                            <CustomTooltip
                                                                                                title='Công việc ngoài kế hoạch'
                                                                                                placement='bottom-start'
                                                                                            >
                                                                                                <svg
                                                                                                    width='18'
                                                                                                    height='18'
                                                                                                    viewBox='0 0 18 18'
                                                                                                    fill='none'
                                                                                                    xmlns='http://www.w3.org/2000/svg'
                                                                                                    style={{
                                                                                                        marginLeft: '4px',
                                                                                                        flexShrink: 0,
                                                                                                        cursor: 'pointer',
                                                                                                        marginBottom: '-4px',
                                                                                                    }}
                                                                                                >
                                                                                                    <circle
                                                                                                        cx='9'
                                                                                                        cy='9'
                                                                                                        r='6'
                                                                                                        stroke='#005FAF'
                                                                                                        strokeWidth='1.5'
                                                                                                    />
                                                                                                    <path
                                                                                                        d='M9 12V8.4'
                                                                                                        stroke='#005FAF'
                                                                                                        strokeWidth='1.5'
                                                                                                        strokeLinecap='round'
                                                                                                    />
                                                                                                    <circle
                                                                                                        cx='9'
                                                                                                        cy='6'
                                                                                                        r='0,6'
                                                                                                        fill='#005FAF'
                                                                                                    />
                                                                                                </svg>
                                                                                            </CustomTooltip>
                                                                                        )}
                                                                                    </div>
                                                                                ) : (
                                                                                    cellContent
                                                                                )}
                                                                            </span>
                                                                        )}
                                                                    </Box>
                                                                );
                                                            })}
                                                        </Box>
                                                    ))}
                                                </React.Fragment>
                                            ))}
                                            {standaloneTasks.map((task) => (
                                                <Box key={task.id} className='task-row'>
                                                    {headers.map((header, idx) => {
                                                        let cellContent = task[header.dataKey];

                                                        if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                            cellContent = `${task[header.dataKey]}h`;
                                                        }

                                                        return (
                                                            <Box
                                                                key={idx}
                                                                className={getAlignClass(header.align)}
                                                                style={{
                                                                    ...getColStyle(header.width, header.useClamp !== false),
                                                                }}
                                                            >
                                                                {header.hasInput ? (
                                                                    <input
                                                                        type='text'
                                                                        placeholder={isFromDetail ? '' : (header.inputPlaceholder || '')}
                                                                        value={task[header.dataKey] || ''}
                                                                        onChange={(e) => {
                                                                            if (!isFromDetail && onInputChange) {
                                                                                onInputChange(
                                                                                    section.id,
                                                                                    milestone.id,
                                                                                    task.id,
                                                                                    header.dataKey,
                                                                                    e.target.value
                                                                                );
                                                                            }
                                                                        }}
                                                                        disabled={isFromDetail}
                                                                        className={`task-input ${header.inputCenterText ? 'center-text' : ''} ${isFromDetail ? 'disabled' : ''}`}
                                                                        style={{
                                                                            backgroundColor: isFromDetail ? '#f5f5f5' : 'white',
                                                                            color: isFromDetail ? '#999' : 'inherit',
                                                                            cursor: isFromDetail ? 'not-allowed' : 'text'
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <span
                                                                        className='cell-wrapper'
                                                                        title={header.key === 'work' ? (hideCode ? task.name : `${task.code} - ${task.name}`) : (typeof cellContent === 'string' ? cellContent : '')}
                                                                    >
                                                                        {header.key === 'work' ? (
                                                                            <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                                                                                <div style={{
                                                                                    overflow: 'hidden',
                                                                                    textOverflow: 'ellipsis',
                                                                                    whiteSpace: 'nowrap',
                                                                                    flex: 1,
                                                                                    minWidth: 0,
                                                                                    color: '#005FAF',
                                                                                    cursor: 'pointer',
                                                                                }}
                                                                                onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${task?.id}`, '_blank')}
                                                                                >
                                                                                    {task.name}
                                                                                </div>
                                                                                {task.unplanned && (
                                                                                    <CustomTooltip
                                                                                        title='Công việc ngoài kế hoạch'
                                                                                        placement='bottom-start'
                                                                                    >
                                                                                        <svg
                                                                                            width='18'
                                                                                            height='18'
                                                                                            viewBox='0 0 18 18'
                                                                                            fill='none'
                                                                                            xmlns='http://www.w3.org/2000/svg'
                                                                                            style={{
                                                                                                marginLeft: '4px',
                                                                                                flexShrink: 0,
                                                                                                cursor: 'pointer',
                                                                                                marginBottom: '-4px',
                                                                                            }}
                                                                                        >
                                                                                            <circle
                                                                                                cx='9'
                                                                                                cy='9'
                                                                                                r='6'
                                                                                                stroke='#005FAF'
                                                                                                strokeWidth='1.5'
                                                                                            />
                                                                                            <path
                                                                                                d='M9 12V8.4'
                                                                                                stroke='#005FAF'
                                                                                                strokeWidth='1.5'
                                                                                                strokeLinecap='round'
                                                                                            />
                                                                                            <circle
                                                                                                cx='9'
                                                                                                cy='6'
                                                                                                r='0,6'
                                                                                                fill='#005FAF'
                                                                                            />
                                                                                        </svg>
                                                                                    </CustomTooltip>
                                                                                )}
                                                                            </div>
                                                                        ) : (
                                                                            cellContent
                                                                        )}
                                                                    </span>
                                                                )}
                                                            </Box>
                                                        );
                                                    })}
                                                </Box>
                                            ))}
                                        </>
                                    );
                                })()}
                        </Box>
                    ))}
                </React.Fragment>
            ))}
        </Box>
    );
};

TreeTable.propTypes = {
    sections: PropTypes.array.isRequired,
    headers: PropTypes.array.isRequired,
    onToggleMilestone: PropTypes.func.isRequired,
    onInputChange: PropTypes.func,
    hideCode: PropTypes.bool,
};

export default TreeTable;
