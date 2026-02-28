import React from 'react';
import { Dialog, DialogContent, IconButton } from '@material-ui/core';
import { Close } from '@material-ui/icons';
import './index.scss';

export default function PopupOverview({ isOpen, onClose, data }) {
    const columns = data?.columns || [];
    const departments = data?.departments || [];
    const hasData = columns.length > 0 && departments.length > 0;
    const firstColumnWidth = 320;
    const secondColumnWidth = 140;

    const formatCellValue = (colKey, value) => {
        if (colKey === 'kpiName') {
            return value || '--';
        }
        if (value === null || value === undefined || value === '') {
            return '--';
        }
        return `${value}%`;
    };

    const renderRow = (row) =>
        columns.map((col, index) => {
            const cellValue = formatCellValue(col.key, row[col.key]);
            const isFirst = index === 0;
            const isSecond = index === 1;
            const stickyClass = isFirst || isSecond ? 'sticky-col' : '';
            const stickyStyle = isFirst
                ? { left: 0, minWidth: firstColumnWidth, maxWidth: firstColumnWidth }
                : isSecond
                ? { left: firstColumnWidth, minWidth: secondColumnWidth, maxWidth: secondColumnWidth }
                : {};
            let cellClass = 'body-cell';
            if (col.key === 'kpiName') cellClass += ' kpi-name';
            if (col.key === 'total') cellClass += ' total-value';
            if (col.key !== 'kpiName') cellClass += ' text-center';
            return (
                <td key={`${row.id}-${col.key}`} className={`${cellClass} ${stickyClass}`} style={stickyStyle}>
                    {cellValue}
                </td>
            );
        });

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth='lg'
            fullWidth
            PaperProps={{
                style: {
                    maxWidth: '90vw',
                    width: 'auto',
                },
            }}
        >
            <DialogContent dividers>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
                    <IconButton onClick={onClose} size="small">
                        <Close />
                    </IconButton>
                </div>
                {hasData ? (
                    <div className='kpi-popup-scroll'>
                        <table className='kpi-popup-table'>
                            <thead>
                                <tr>
                                    {columns.map((col, index) => {
                                        const isFirst = index === 0;
                                        const isSecond = index === 1;
                                        const stickyClass = isFirst || isSecond ? 'sticky-col' : '';
                                        const stickyStyle = isFirst
                                            ? { left: 0, minWidth: firstColumnWidth, maxWidth: firstColumnWidth }
                                            : isSecond
                                            ? { left: firstColumnWidth, minWidth: secondColumnWidth, maxWidth: secondColumnWidth }
                                            : {};

                                        return (
                                            <th
                                                key={col.key}
                                                className={`header-cell ${col.key === 'kpiName' ? 'text-left' : 'text-center'} ${stickyClass}`}
                                                style={stickyStyle}
                                            >
                                                {col.label}
                                            </th>
                                        );
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {departments.map((dept) => (
                                    <React.Fragment key={dept.id}>
                                        <tr className='dept-header-row'>
                                            <td
                                                colSpan={columns.length}
                                                className='dept-header-cell'
                                            >
                                                {dept.code
                                                    ? `[${dept.code}] - ${dept.name || ''}`
                                                    : (dept.name || '')}
                                            </td>
                                        </tr>
                                        {dept.rows.map((row) => (
                                            <tr key={row.id}>
                                                {renderRow(row)}
                                            </tr>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '16px 0', color: '#6B7280' }}>
                        Không có dữ liệu tổng quan
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
