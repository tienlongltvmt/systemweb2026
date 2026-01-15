import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupConfirmInactive(props) {
    const { open, onClose, onOpenConfirm } = props;

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        onClose && onClose();
    };

    const handleEdit = () => {
        onOpenConfirm && onOpenConfirm();
    };

    return (
        <CommonDialog
            open={open}
            onClose={handleCloseDialog}
            nameDialog=''
            title='Thông báo'
            icon={icons?.bigNoti}
            maxWidth='sm'
            paddingTitle='18px 20px 0px 20px'
            contentPadding='0px 20px 20px 20px'
            actionsPadding='0px 24px 20px'
            secondaryButton={{
                text: 'Không',
                variant: 'outlined',
                onClick: handleCloseDialog,
                width: '160px',
            }}
            primaryButton={{
                text: 'Đồng ý',
                variant: 'contained',
                onClick: handleEdit,
                width: '160px',
            }}
        >
            <Typography
                style={{
                    fontSize: '16px',
                    fontWeight: 400,
                    lineHeight: '150%',
                    color: '#151515',
                    maxWidth: '408px',
                    textAlign: 'center',
                    margin: '0 auto',
                }}
            >
                Bảng phân bổ chỉ tiêu cá nhân tương ứng đã được cập nhật, bạn có muốn cập nhật dữ liệu mới nhất không?
            </Typography>
        </CommonDialog>
    );
}
