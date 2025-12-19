import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TreeTable.scss';
import Tooltip, { tooltipClasses } from '@mui/material/Tooltip';
import { styled } from '@mui/material/styles';
import { formatTimeDisplay } from '../utils/timeUtils';
import { PATH_ROUTE } from '@constants/pathRoute';

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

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
        fontSize: generateClamp(13),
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
        width: generateClamp(18), 
        height: generateClamp(14), 
        backgroundColor: '#96BCE1',
        clipPath: 'path("M 0 0 Q 2 14 18 14 L 0 14 Z")',
    },
}));

const TreeTable = ({ sections, headers, onToggleMilestone, onInputChange, hideCode = false, isFromDetail = false }) => {
    const generateClamp = (widthStr) => {
        const value = parseFloat(widthStr);
        const min = value * 0.5;
        const mid = `calc(100vw * ${value} / 1920)`;
        const max = value;
        return `clamp(${min}px, ${mid}, ${max}px)`;
    };

    const getColStyle = (width) => ({
        width: generateClamp(width),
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

    return (
        <Box className='tree-table-wrapper'>
            {/* Table Header */}
            <Box className='table-header'>
                {headers.map((header, idx) => (
                    <Box
                        key={idx}
                        className={`header-col ${getAlignClass(header.align)}`}
                        style={getColStyle(header.width)}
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
                                milestone.tasks.map((task) => (
                                    <Box key={task.id} className='task-row'>
                                        {headers.map((header, idx) => {
                                            let cellContent = task[header.dataKey];

                                            if (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime') {
                                                cellContent = formatTimeDisplay(cellContent);
                                            }

                                            return (
                                                <Box
                                                    key={idx}
                                                    className={getAlignClass(header.align)}
                                                    style={{
                                                        ...getColStyle(header.width),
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
                                                                        {/* SUAP-2112 */}
                                                                        {task.name}
                                                                    </div>
                                                                    {task.unplanned && (
                                                                        <CustomTooltip
                                                                            title='Công việc ngoài kế hoạch'
                                                                            placement='bottom-start'
                                                                        >
                                                                            <svg
                                                                                width={generateClamp(18)}
                                                                                height={generateClamp(18)}
                                                                                viewBox='0 0 18 18'
                                                                                fill='none'
                                                                                xmlns='http://www.w3.org/2000/svg'
                                                                                style={{
                                                                                    marginLeft: generateClamp(4),
                                                                                    flexShrink: 0,
                                                                                    cursor: 'pointer',
                                                                                    marginBottom: '-4px',
                                                                                }}
                                                                            >
                                                                                <circle
                                                                                    cx={generateClamp(9)}
                                                                                    cy={generateClamp(9)}
                                                                                    r={generateClamp(6)}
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
                                                                                    cx={generateClamp(9)}
                                                                                    cy={generateClamp(6)}
                                                                                    r={generateClamp(0.6)}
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