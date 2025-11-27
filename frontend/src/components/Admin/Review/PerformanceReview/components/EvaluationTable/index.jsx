import React from 'react';
import { Box, Typography, Tooltip, TextField } from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';

const CustomTooltip = withStyles({
    tooltip: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 12px',
        width: '210px',
        height: '29px',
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

const EvaluationTable = ({ columns, tableData, onInputChange }) => {
    const renderCell = (col, item, isChild = false) => {
        if (col.hasInput && isChild) {
            return (
                <TextField
                    value={item[col.dataKey] || ''}
                    onChange={(e) => onInputChange?.(item.id, col.dataKey, e.target.value)}
                    placeholder={col.inputPlaceholder}
                    variant='outlined'
                    size='small'
                    fullWidth
                    InputProps={{
                        style: {
                            textAlign: col.inputCenterText ? 'center' : 'left',
                        },
                    }}
                />
            );
        }
        return col.render ? col.render(item) : item[col.key];
    };

    return (
        <Box className='custom-table-wrapper'>
            <Box className='table-header'>
                {columns.map((col) => (
                    <Box
                        key={col.key}
                        className='header-cell'
                        style={{
                            width: col.width,
                            minWidth: col.minWidth,
                            flex: `0 0 ${col.width}`,
                            textAlign: col.align || 'left',
                        }}
                    >
                        <Typography style={{ fontSize: 14, fontWeight: 600 }}>
                            {col.title || col.label}
                        </Typography>
                    </Box>
                ))}
            </Box>
            {tableData.map((group) => (
                <Box key={group.id}>
                    <Box className='group-row'>
                        {columns.map((col) => (
                            <Box
                                key={col.key}
                                className='group-cell'
                                style={{
                                    width: col.width,
                                    minWidth: col.minWidth,
                                    flex: `0 0 ${col.width}`,
                                    justifyContent:
                                        col.align === 'center' ? 'center' : 'flex-start',
                                }}
                            >
                                {renderCell(col, group, false)}
                            </Box>
                        ))}
                    </Box>
                    {group.expanded &&
                        group.children.map((child) => (
                            <Box key={child.id} className='child-row'>
                                {columns.map((col) => (
                                    <Box
                                        key={col.key}
                                        className='child-cell'
                                        style={{
                                            width: col.width,
                                            minWidth: col.minWidth,
                                            flex: `0 0 ${col.width}`,
                                            justifyContent:
                                                col.align === 'center' ? 'center' : 'flex-start',
                                        }}
                                    >
                                        {renderCell(col, child, true)}
                                    </Box>
                                ))}
                            </Box>
                        ))}
                </Box>
            ))}
        </Box>
    );
};

export { CustomTooltip };
export default EvaluationTable;
