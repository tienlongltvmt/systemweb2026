import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupConfirm2(props) {
    const { open, onClose } = props;

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        onClose && onClose();
    };


    return (
        <CommonDialog
            open={open}
            onClose={handleCloseDialog}
            nameDialog=''
            title="Thông báo"
            icon={icons?.bigNoti}
            maxWidth='sm'
            paddingTitle='18px 20px 0px 20px'
            contentPadding='0px 20px 20px 20px'
            secondaryButton={{
                text: 'Không',
                variant: 'outlined',
                onClick: handleCloseDialog,
                width: '160px',
            }}
            primaryButton={{
                text: 'Nâng cấp',
                variant: 'contained',
                // onClick: handleEdit,
                width: '160px',
            }}
        >
            <Typography style={{
                fontSize: '16px',
                fontWeight: 400,
                lineHeight: '150%',
                color: '#151515',
                maxWidth: '408px',
                textAlign: 'center',
                margin: '0 auto'
            }}>
                Đã tồn tại bảng mục tiêu <Typography component={'span'} style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: '150%',
                    color: '#151515',
                }}>kỳ năm 2025 - Phiên bản 001 của đơn vị [CNTT] - Công nghệ thông tin</Typography>, bạn có muốn tạo phiên bản mục tiêu mới không?
            </Typography>
        </CommonDialog>
    );
}
