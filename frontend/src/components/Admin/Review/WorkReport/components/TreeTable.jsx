import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TreeTable.scss';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import { formatTimeDisplay } from '../utils/timeUtils';

const CustomTooltip = styled(({ className, ...props }) => (
    <Tooltip {...props} arrow classes={{ popper: className }} />
))(() => ({
    [`& .${tooltipClasses.tooltip}`]: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#96BCE1',
        color: '#ffffff',
        padding: '8px 16px',
        borderRadius: '12px',
        fontSize: '13px',
        fontWeight: 400,
        filter: 'drop-shadow(0px 4px 6px rgba(0, 0, 0, 0.15))',
        boxShadow: 'none',
        maxWidth: 'none',
    },
    [`& .${tooltipClasses.arrow}`]: {
        color: '#96BCE1',
        fontSize: '20px !important',

        '&::before': {
            backgroundColor: '#96BCE1',
            borderRadius: '3px',
            border: 'none',
        },
    },
}));

const TreeTable = ({ sections, headers, onToggleMilestone, onInputChange, hideCode = false }) => {
    const generateClamp = (widthStr) => {
        const value = parseFloat(widthStr);
        const min = value * 0.5;
        const mid = `calc(100vw * ${value} / 1920)`;
        const max = value;
        return `clamp(${min}px, ${mid}, ${max}px)`;
    };

    const getColStyle = (width) => ({
        width: generateClamp(width),
        flexShrink: 1,
        flexGrow: 0,
        boxSizing: 'border-box',
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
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

    return (
        <Box className='tree-table-wrapper'>
            {/* Table Header */}
            <Box className='table-header'>
                {headers.map((header, idx) => (
                    <Box
                        key={idx}
                        className={`header-col ${getAlignClass(header.align)}`}
                        style={{
                            ...getColStyle(header.width),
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
                                    {hideCode ? milestone.name : `${milestone.code} - ${milestone.name}`}
                                </span>
                            </Box>

                            {/* Task Rows */}
                            {milestone.expanded &&
                                milestone.tasks &&
                                milestone.tasks.map((task) => (
                                    <Box key={task.id} className='task-row'>
                                        {headers.map((header, idx) => {
                                            let cellContent = header.key === 'work' 
                                                ? `${task.code} - ${task.name}`
                                                : task[header.dataKey];

                                            // Áp dụng format thời gian cho các cột thời gian
                                            if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                cellContent = formatTimeDisplay(cellContent);
                                            }

                                            return (
                                                <Box
                                                    key={idx}
                                                    className={getAlignClass(header.align)}
                                                    style={{
                                                        ...getColStyle(header.width),
                                                        marginLeft: idx === 0 && header.marginLeft ? generateClamp(header.marginLeft) : undefined
                                                    }}
                                                >
                                                    {header.hasInput ? (
                                                        <input
                                                            type='text'
                                                            placeholder={
                                                                header.inputPlaceholder || ''
                                                            }
                                                            value={task[header.dataKey] || ''}
                                                            onChange={(e) =>
                                                                onInputChange &&
                                                                onInputChange(
                                                                    section.id,
                                                                    milestone.id,
                                                                    task.id,
                                                                    header.dataKey,
                                                                    e.target.value
                                                                )
                                                            }
                                                            className={`task-input ${header.inputCenterText
                                                                    ? 'center-text'
                                                                    : ''
                                                                }`}
                                                        />
                                                    ) : (
                                                        <span className='cell-wrapper' title={typeof cellContent === 'string' ? cellContent : ''}>
                                                            {header.key === 'work' ? (
                                                                <>
                                                                    <span className='task-code'>
                                                                        {task.code}
                                                                    </span>
                                                                    {' - '}
                                                                    {task.name}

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
                                                                                marginLeft: '8px',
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
                                                                                cx='0.6'
                                                                                cy='0.6'
                                                                                r='0.6'
                                                                                transform='matrix(1 0 0 -1 8.40039 7.2002)'
                                                                                fill='#005FAF'
                                                                            />
                                                                        </svg>
                                                                    </CustomTooltip>
                                                                </>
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