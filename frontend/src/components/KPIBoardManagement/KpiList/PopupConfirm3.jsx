import React from 'react';
import { Box, Typography } from '@material-ui/core';

import CommonDialog from '@newCommon/Dialog';
import './PopupConfirm3.scss';

export default function PopupConfirm3(props) {
    const { open, onClose, unitsNotDeclared, unitsDeclared } = props;

    // Hàm đóng dialog
    const handleClose = () => {
        onClose && onClose();
    };

    // Helper để map plan_state sang text và class
    const getStatusInfo = (planState) => {
        switch (planState) {
            case 'active':
                return { text: 'Hiệu lực', class: 'approved' };
            case 'draft':
                return { text: 'Đang soạn thảo', class: 'draft' };
            case 'waiting_approval':
            case 'pending':
            case 'wait':
                return { text: 'Chờ phê duyệt', class: 'pending' };
            case 'rejected':
            case 'refuse':
                return { text: 'Từ chối', class: 'rejected' };
            case 'cancel':
                return { text: 'Hủy', class: 'cancel' };
            default:
                return { text: '', class: 'default' };
        }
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
                    Không thể khai báo bảng giao do đơn vị cấp dưới chưa khai báo hoặc chưa được phê duyệt
                </Typography>

                {/* Đơn vị chưa khai báo */}
                {unitsNotDeclared && unitsNotDeclared.length > 0 && (
                    <Box className='units-section'>
                        <Typography className='section-title'>
                            Đơn vị chưa khai báo ({unitsNotDeclared.length})
                        </Typography>
                        <Box className='units-list'>
                            {unitsNotDeclared.map((unit, index) => (
                                <Box key={index} className='unit-item'>
                                    {unit.name}
                                </Box>
                            ))}
                        </Box>
                    </Box>
                )}

                {/* Đơn vị đã khai báo */}
                {unitsDeclared && unitsDeclared.length > 0 && (
                    <Box className='units-section'>
                        <Typography className='section-title'>
                            Đơn vị đã khai báo ({unitsDeclared.length})
                        </Typography>
                        <Box className='units-list'>
                            {unitsDeclared.map((unit, index) => {
                                const statusInfo = getStatusInfo(unit.status);
                                return (
                                    <Box key={index} className='unit-item with-status'>
                                        <Typography className='unit-name'>
                                            {unit.name}
                                        </Typography>
                                        <Box className={`status-badge ${statusInfo.class}`}>
                                            {statusInfo.text}
                                        </Box>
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
