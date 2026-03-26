import React from 'react';
import { Dialog, DialogContent, IconButton, Box } from '@material-ui/core';
import { Close } from '@material-ui/icons';
import CheckedBangGiaoIcon from '@assets/icon/checked_bang_giao.svg';
import './PopupOverview.scss';

export default function PopupOverview({ isOpen, onClose, data }) {
    if (!data || !data.columns || !data.rows) {
        return null;
    }

    const { columns, rows } = data;

    // Hàm helper để kiểm tra và trả về message warning
    // columns: [{key, label, ...}], rows: [{...}]
    // Helper để parse số
    const parseValue = (val) => {
        if (!val || val === '') return 0;
        const cleanVal = String(val).replace(/%/g, '').trim();
        const num = parseFloat(cleanVal);
        return Number.isNaN(num) ? 0 : num;
    };

    // Gắn thông tin employee vào columns
    const fixedColumns = [
        { key: 'kpiName', label: 'Chỉ tiêu' },
        { key: 'total', label: 'Tổng giá trị' },
        ...columns.map(col => {
            if (col.key === 'kpiName' || col.key === 'total') return null;
            if (col.key.startsWith('emp_') && Array.isArray(data.employees)) {
                const empId = col.key.replace('emp_', '');
                const emp = data.employees.find(e => String(e.id) === empId || String(e.code) === empId);
                return { ...col, employeeData: emp };
            }
            return col;
        }).filter(Boolean)
    ];

    // Kiểm tra có nhân viên không phải trưởng phòng
    const hasNonManagerEmployee = () => {
        if (!Array.isArray(data.employees)) return false;
        const result = data.employees.some(emp => emp.is_manager_role !== true);
        return result;
    };

    // Tính tổng của trưởng phòng
    const calcTotalManager = (row) => {
        let sum = 0;
        fixedColumns.forEach(col => {
            if (col.key.startsWith('emp_')) {
                // Tìm thông tin employee từ col
                const emp = col.employeeData || {};
                if (emp.is_manager_role === true) {
                    const v = row[col.key];
                    if (typeof v === 'number' && !isNaN(v)) sum += v;
                    if (v === true) sum += 1;
                }
            }
        });
        return sum;
    };

    // Tính tổng của nhân viên thường (không phải trưởng phòng)
    const calcTotalNonManager = (row) => {
        let sum = 0;
        fixedColumns.forEach(col => {
            if (col.key.startsWith('emp_')) {
                const emp = col.employeeData || {};
                if (emp.is_manager_role !== true) {
                    const v = row[col.key];
                    if (typeof v === 'number' && !isNaN(v)) sum += v;
                }
            }
        });
        return sum;
    };

    // Kiểm tra xem có nên dùng giá trị của trưởng phòng không
    // - Không có nhân viên thường, hoặc
    // - Có nhân viên thường nhưng tất cả đều có giá trị = 0
    const shouldUseManagerValue = (row) => {
        const hasNonManager = hasNonManagerEmployee();
        if (!hasNonManager) return true;
        const totalNonManager = calcTotalNonManager(row);
        return totalNonManager === 0;
    };

    // Hàm helper để kiểm tra và trả về message warning
    const getWarningMessage = (targetValue, totalValue, kpiType) => {
      const parseValue = (val) => {
          if (!val || val === '') return 0;
          const cleanVal = String(val).replace(/%/g, '').trim();
          const num = parseFloat(cleanVal);
          return Number.isNaN(num) ? 0 : num;
      };

      const targetValueNum = parseValue(targetValue);
      const totalValueNum = parseValue(totalValue);

      if (targetValueNum > 0 && totalValueNum >= 0) {
          // KPI thuận (positive): giá trị càng cao càng tốt
          if (kpiType === 'positive') {
              if (totalValueNum < targetValueNum) {
                  return 'Giá trị hiện tại đang thấp hơn Giá trị giao';
              }
          }
          // KPI nghịch (negative): giá trị càng thấp càng tốt
          else if (kpiType === 'negative') {
              if (totalValueNum > targetValueNum) {
                  return 'Giá trị hiện tại đang cao hơn Giá trị giao';
              }
          }
      }

      return null;
  };

    // Hàm helper để kiểm tra nếu có warning
    const shouldShowWarning = (targetValue, totalValue, kpiType) => {
      return getWarningMessage(targetValue, totalValue, kpiType) !== null;
  };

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
                    width: '1800px',
                    height: '900px',
                    maxWidth: '100%'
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
                    {fixedColumns.map((col) => (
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
                    {rows.map((row) => (
                        <React.Fragment key={row.id}>
                            {fixedColumns.map((col) => {
                                const cellValue = row[col.key];
                                
                                let displayValue = '';
                                const isQualitativeKpiParentRow =
                                    row?.kpiType === 'qualitative' &&
                                    typeof row?.id === 'string' &&
                                    !row.id.includes('_p');
                                if (col.key === 'kpiName') {
                                    displayValue = cellValue || '';
                                } else if (col.key === 'total') {
                                    if (row.kpiType === 'qualitative') {
                                        // KPI định tính hiển thị giá trị KPI (amount) thay vì để trống
                                        displayValue =
                                            row.amount !== undefined && row.amount !== null
                                                ? String(row.amount)
                                                : '';
                                    } else {
                                        // Nếu không có nhân viên thường hoặc tất cả nhân viên thường đều có giá trị = 0 thì dùng data trưởng phòng
                                        if (shouldUseManagerValue(row)) {
                                            const managerTotal = calcTotalManager(row);
                                            displayValue = managerTotal > 0 ? String(managerTotal) : (cellValue ? String(cellValue) : '');
                                        } else {
                                            displayValue = (cellValue !== '' && cellValue !== null && cellValue !== undefined) ? String(cellValue) : '';
                                        }
                                    }
                                } else {
                                    // Employee columns
                                    if (cellValue === true) {
                                        displayValue = isQualitativeKpiParentRow ? '' : '✓';
                                    } else if (
                                        cellValue === false || 
                                        cellValue === null || 
                                        cellValue === undefined || 
                                        cellValue === ''
                                    ) {
                                        displayValue = '';
                                    } else {
                                        displayValue = `${cellValue}`;
                                    }
                                }

                                let cellClass = 'grid-cell';
                                if (col.key === 'kpiName') cellClass += ' kpi-name';
                                if (col.key === 'total') cellClass += ' total-value';
                                if (col.key !== 'kpiName') cellClass += ' text-center';
                                
                                // Tính giá trị để check warning
                                const totalForWarning = shouldUseManagerValue(row) ? calcTotalManager(row) : row.total;
                                
                                // Kiểm tra warning cho cột "Tổng giá trị" (chỉ cho KPI rows, không phải special rows)
                                const showWarning = col.key === 'total' && 
                                    row.targetValue && 
                                    row.id && 
                                    row.id.startsWith('kpi_') &&
                                    shouldShowWarning(row.amount, totalForWarning, row.kpiType);

                                const shouldIndentQuarter =
                                    col.key === 'kpiName' &&
                                    typeof displayValue === 'string' &&
                                    (displayValue.toLowerCase().includes('quý') ||
                                        displayValue.toLowerCase().includes('quy'));

                                const isPeriodRow =
                                    typeof row?.id === 'string' && row.id.includes('_p');

                                return (
                                    <div key={`${row.id}-${col.key}`} className={cellClass}>
                                        {col.key === 'total' && showWarning ? (
                                            <Box
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    gap: '6px',
                                                    cursor: 'pointer',
                                                }}
                                                title={getWarningMessage(row.amount, totalForWarning, row.kpiType)}
                                            >
                                                <span>{displayValue}</span>
                                                <Box
                                                    title={getWarningMessage(row.amount, totalForWarning, row.kpiType)}
                                                    style={{ 
                                                        transform: 'translateY(3px)',
                                                        cursor: 'pointer',
                                                    }}
                                                > 
                                                    <svg
                                                        width='18'
                                                        height='18'
                                                        viewBox='0 0 18 18'
                                                        fill='none'
                                                        xmlns='http://www.w3.org/2000/svg'
                                                    >
                                                        <path
                                                            d={
                                                                'M4.98703 8.25699C6.73804 5.1524 '
                                                                + '7.61355 3.6001 9 3.6001'
                                                                + 'C10.3864 3.6001 11.262 5.15239 '
                                                                + '13.013 8.25699L13.2312 8.64386'
                                                                + 'C14.6863 11.2238 '
                                                                + '15.4138 12.5137 '
                                                                + '14.7562 13.4569C14.0987 14.4001 '
                                                                + '12.4719 14.4001 9.2182 14.4001'
                                                                + 'H8.7818C5.52814 14.4001 '
                                                                + '3.9013 14.4001 3.24375 13.4569'
                                                                + 'C2.58621 12.5137 '
                                                                + '3.31375 11.2238 4.76883 8.64386'
                                                                + 'L4.98703 8.25699Z'
                                                            }
                                                            stroke='#EE0000'
                                                            strokeWidth='1.5'
                                                        />
                                                        <path
                                                            d='M9 6.6001V9.6001'
                                                            stroke='#EE0000'
                                                            strokeWidth='1.5'
                                                            strokeLinecap='round'
                                                        />
                                                        <ellipse
                                                            cx='9.00039'
                                                            cy='11.4'
                                                            rx='0.6'
                                                            ry='0.6'
                                                            fill='#EE0000'
                                                        />
                                                    </svg>
                                                </Box>
                                            </Box>
                                        ) : col.key !== 'kpiName' && col.key !== 'total' && cellValue === true ? (
                                            // Icon tích: cả dòng KPI cha & dòng kỳ (định tính trưởng phòng luôn true trên bảng)
                                            <Box
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'center',
                                                    alignItems: 'center',
                                                }}
                                            >
                                                <img
                                                    src={CheckedBangGiaoIcon}
                                                    alt='Giao chỉ tiêu'
                                                    style={{
                                                        width: 30,
                                                        height: 30,
                                                    }}
                                                />
                                            </Box>
                                        ) : (
                                            col.key === 'kpiName' ? (
                                                <span
                                                    style={{
                                                        paddingLeft:
                                                            shouldIndentQuarter || isPeriodRow ? 10 : 0,
                                                    }}
                                                >
                                                    {displayValue}
                                                </span>
                                            ) : (
                                                displayValue
                                            )
                                        )}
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

