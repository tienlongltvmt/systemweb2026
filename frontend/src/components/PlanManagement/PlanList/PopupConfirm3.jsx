import React from 'react';
import { Box, Typography } from '@material-ui/core';

import { icons } from '@assets/index';
import { PATH_ROUTE } from '@constants/pathRoute';
import { showPlanStatus } from '@commons/utils';

import CommonDialog from '@newCommon/Dialog';
import './PopupConfirm3.scss';

export default function PopupConfirm3(props) {
    const { open, onClose, unitsNotDeclared = [], unitsDeclared = [] } = props;

    // Hàm đóng dialog
    const handleClose = () => {
        onClose && onClose();
    };

    // Hàm xử lý click vào đơn vị đã khai báo có plan_id - mở ở tab mới
    const handleUnitClick = (planId) => {
        if (planId && planId > 0) {
            const url = `${window.location.origin}${PATH_ROUTE.createPlanConfig}/${planId}`;
            window.open(url, '_blank');
        }
    };

    // Sắp xếp units theo alphabet (theo tên)
    const sortedUnitsNotDeclared = [...unitsNotDeclared].sort((a, b) => {
        const nameA = (a.name || '').toLowerCase();
        const nameB = (b.name || '').toLowerCase();
        return nameA.localeCompare(nameB, 'vi');
    });

    const sortedUnitsDeclared = [...unitsDeclared].sort((a, b) => {
        const nameA = (a.name || '').toLowerCase();
        const nameB = (b.name || '').toLowerCase();
        return nameA.localeCompare(nameB, 'vi');
    });

    // Helper để map plan_state sang key của showPlanStatus
    const mapPlanStateToKey = (planState) => {
        switch (planState) {
            case 'active':
                return 'active';
            case 'draft':
                return 'draft';
            case 'waiting_approval':
            case 'pending':
            case 'wait':
                return 'wait';
            case 'rejected':
            case 'refuse':
                return 'refuse';
            case 'cancel':
                return 'cancel';
            default:
                return null;
        }
    };

    // Helper để lấy thông tin status (label, màu sắc) từ showPlanStatus
    const getStatusInfo = (planState) => {
        const statusKey = mapPlanStateToKey(planState);
        if (statusKey) {
            const statusData = showPlanStatus(statusKey);
            if (statusData) {
                return {
                    label: statusData.label,
                    background: statusData.bgr,
                    color: statusData.color
                };
            }
        }
        // Fallback nếu không tìm thấy
        return {
            label: '',
            background: '#F2F6FA',
            color: '#677383'
        };
    };

    return (
        <CommonDialog
            open={open}
            onClose={handleClose}
            nameDialog='Thông báo'
            title=""
            maxWidth='sm2'
            paddingTitle='32px 40px 0px 40px'
            contentPadding='0px 40px 20px 40px'
            actionsPadding='0 20px 20px 20px'
            primaryButton={{
                text: 'Đóng',
                variant: 'outlined',
                onClick: handleClose,
                width: '160px',
            }}
        >
            <Box className='popup-confirm3'>
                {/* Thông báo lỗi */}
                <Typography className='error-message'>
                    Không thể khai báo kế hoạch do đơn vị cấp dưới chưa khai báo hoặc chưa được phê duyệt
                </Typography>

                {/* Đơn vị chưa khai báo */}
                {sortedUnitsNotDeclared && sortedUnitsNotDeclared.length > 0 && (
                    <Box className='units-section'>
                        <Typography className='section-title'>
                            Đơn vị chưa khai báo ({sortedUnitsNotDeclared.length})
                        </Typography>
                        <Box className='units-list'>
                            {sortedUnitsNotDeclared.map((unit, index) => (
                                <Box key={index} className='unit-item'>
                                    {unit.name}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}

                {/* Đơn vị đã khai báo */}
                {sortedUnitsDeclared && sortedUnitsDeclared.length > 0 && (
                    <Box className='units-section'>
                        <Typography className='section-title'>
                            Đơn vị đã khai báo ({sortedUnitsDeclared.length})
                        </Typography>
                        <Box className='units-list'>
                            {sortedUnitsDeclared.map((unit, index) => {
                                const statusInfo = getStatusInfo(unit.status);
                                const hasPlanId = unit.plan_id && unit.plan_id > 0;
                                return (
                                    <Box 
                                        key={index} 
                                        className='unit-item with-status'
                                        style={{
                                            cursor: hasPlanId ? 'pointer' : 'default'
                                        }}
                                        onClick={() => hasPlanId && handleUnitClick(unit.plan_id)}
                                    >
                                        <Typography className='unit-name'>
                                            {unit.name}
                                        </Typography>
                                        {statusInfo.label && (
                                            <Box 
                                                className='status-badge'
                                                style={{
                                                    background: statusInfo.background,
                                                    color: statusInfo.color
                                                }}
                                            >
                                                {statusInfo.label}
                                            </Box>
                                        )}
                                    </Box>
                                );
                            })}
                        </Box>
                    </Box>
                )}
            </Box>
        </CommonDialog>
    );
}
