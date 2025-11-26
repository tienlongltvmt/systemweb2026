import React from 'react';
import { Dialog, DialogContent, } from '@material-ui/core';
import './index.scss';
import { kpiPopupDetailData } from '../../KPIReview/mockData';

export default function PopupOverview({ isOpen, onClose }) {
    const { columns, rows } = kpiPopupDetailData;
    const employeeColumnsCount = columns.length - 2;
    const gridStyle = {
        gridTemplateColumns: `minmax(300px, 25%) 80px repeat(${employeeColumnsCount}, 1fr)`,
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
                    margin: 16,
                },
            }}
        >
            <DialogContent dividers>
                <div className='kpi-popup-detail' style={gridStyle}>
                    {/* --- RENDER HEADER --- */}
                    {columns.map((col, index) => (
                        <div
                            key={col.key}
                            className={`grid-header ${
                                col.key === 'kpiName' ? 'text-left' : 'text-center'
                            }`}
                        >
                            {/* Render HTML nếu label có thẻ <br/> như trong mock data cũ, hoặc text thường */}
                            <span dangerouslySetInnerHTML={{ __html: col.label }} />
                        </div>
                    ))}

                    {/* --- RENDER ROWS --- */}
                    {rows.map((row, rowIndex) => (
                        <React.Fragment key={row.id}>
                            {columns.map((col) => {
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
