// TableContainer.jsx
import React from 'react';
import PropTypes from 'prop-types';
import { Box } from '@material-ui/core';
import './TableContainer.scss';
import { formatTimeDisplay } from '../utils/timeUtils';

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

const TableContainer = ({ 
    children,
    summary,
    headers 
}) => {
    const [maxHeight, setMaxHeight] = React.useState('560px');

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl ? headerPageEl.getBoundingClientRect().height : 0;
            
            const workReportHeaderEl = document.querySelector('.work-report-header');
            const workReportHeaderHeight = workReportHeaderEl ? workReportHeaderEl.getBoundingClientRect().height : 0;

            const footerActionsEl = document.querySelector('.footer-actions');
            const footerActionsHeight = footerActionsEl ? footerActionsEl.getBoundingClientRect().height : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + workReportHeaderHeight + footerActionsHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 130;
            
            setMaxHeight(`${calculatedMaxHeight}px`);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const workReportHeaderEl = document.querySelector('.work-report-header');
        const footerActionsEl = document.querySelector('.footer-actions');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (workReportHeaderEl) resizeObserver.observe(workReportHeaderEl);
        if (footerActionsEl) resizeObserver.observe(footerActionsEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <Box className='table-container a' style={{ maxHeight, overflowY: 'auto' }}>
            {children}
            
            {summary && headers && (
                <Box className='summary-row'>
                    {summary.map((item, idx) => {
                        const width = headers[idx]?.width;
                        const header = headers[idx];
                        const useClamp = header?.useClamp !== false;
                        
                        // Áp dụng format thời gian cho các cột thời gian trong summary
                        let displayContent = item.content;
                        if (header && (header.dataKey === 'estimatedTime' || header.dataKey === 'actualTime')) {
                            displayContent = `${item.content}h`;
                        }
                        
                        return (
                            <Box 
                                key={idx} 
                                className={item.className}
                                style={{
                                    width: width ? (useClamp ? generateClamp(parseInt(width)) : width) : 'auto',
                                    flexShrink: 0,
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
