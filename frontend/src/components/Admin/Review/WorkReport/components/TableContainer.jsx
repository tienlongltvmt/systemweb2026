// TableContainer.jsx
import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TableContainer.scss';

const TableContainer = ({ 
    children,
    summary,
    headers 
}) => {
    const generateClamp = (widthStr) => {
        const value = parseFloat(widthStr);
        const min = value * 0.5;
        const mid = `calc(100vw * ${value} / 1920)`;
        const max = value;
        return `clamp(${min}px, ${mid}, ${max}px)`;
    };

    return (
        <Box className='table-container'>
            {children}
            
            {summary && headers && (
                <Box className='summary-row'>
                    {summary.map((item, idx) => {
                        const width = headers[idx]?.width;
                        return (
                            <Box 
                                key={idx} 
                                className={item.className}
                                style={{
                                    width: width ? generateClamp(width) : 'auto',
                                    flexShrink: 1,
                                    flexGrow: 0,
                                    boxSizing: 'border-box',
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    textOverflow: 'ellipsis'
                                }}
                            >
                                {item.content}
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