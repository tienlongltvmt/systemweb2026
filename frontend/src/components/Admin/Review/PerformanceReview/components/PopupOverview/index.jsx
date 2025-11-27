import React from 'react';
import { Dialog, DialogContent, DialogTitle, IconButton } from '@material-ui/core';
import { Close } from '@material-ui/icons';
import './index.scss';
import { kpiPopupDetailData } from '../../KPIReview/mockData';

export default function PopupOverview({ isOpen, onClose }) {
    const { columns, rows } = kpiPopupDetailData;
    
    const fixedColumns = [
        { key: 'kpiName', label: 'Chỉ tiêu' },
        { key: 'total', label: '% Hoàn thành' },
        ...columns.filter(col => col.key !== 'kpiName' && col.key !== 'total')
    ];
    
    const employeeColumnsCount = fixedColumns.length - 2;
    const gridStyle = {
        gridTemplateColumns: `minmax(300px, 25%) 130px repeat(${employeeColumnsCount}, 0.8fr)`,
    };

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
                <div className='kpi-popup-detail' style={gridStyle}>
                    {/* --- RENDER HEADER --- */}
                    {fixedColumns.map((col, index) => (
                        <div
                            key={col.key}
                            className={`grid-header ${
                                col.key === 'kpiName' ? 'text-left' : 'text-center'
                            }`}
                        >
                            <span>{col.label}</span>
                        </div>
                    ))}

                    {/* --- RENDER ROWS --- */}
                    {rows.map((row, rowIndex) => (
                        <React.Fragment key={row.id}>
                            {fixedColumns.map((col) => {
                                const cellValue = row[col.key];
                                const displayValue =
                                    col.key === 'kpiName' ? cellValue : `${cellValue}%`;

                                let cellClass = 'grid-cell';
                                if (col.key === 'kpiName') cellClass += ' kpi-name';
                                if (col.key === 'total') cellClass += ' total-value';
                                if (col.key !== 'kpiName') cellClass += ' text-center';

                                return (
                                    <div key={`${row.id}-${col.key}`} className={cellClass}>
                                        {displayValue}
                                    </div>
                                );
                            })}
                        </React.Fragment>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}
