// TableContainer.jsx
import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TableContainer.scss';
import { formatTimeDisplay } from '../utils/timeUtils';

const TableContainer = ({ 
    children,
    summary,
    headers 
}) => {

    return (
        <Box className='table-container'>
            {children}
            
            {summary && headers && (
                <Box className='summary-row'>
                    {summary.map((item, idx) => {
                        const width = headers[idx]?.width;
                        const header = headers[idx];
                        
                        // Áp dụng format thời gian cho các cột thời gian trong summary
                        let displayContent = item.content;
                        if (header && (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime')) {
                            displayContent = formatTimeDisplay(item.content);
                        }
                        
                        return (
                            <Box 
                                key={idx} 
                                className={item.className}
                                style={{
                                    width: width,
                                    flexShrink: 1,
                                    flexGrow: 0,
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    textOverflow: 'ellipsis'
                                }}
                            >
                                {displayContent}
                            </Box>
                        );
                    })}
                </Box>
            )}
        </Box>
    );
};

TableContainer.propTypes = {
    children: PropTypes.node.isRequired,
    summary: PropTypes.array,
    headers: PropTypes.array
};

export default TableContainer;