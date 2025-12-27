import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupPlanUpgrade(props) {
    const { open, onClose, onConfirm } = props;

    const handleCloseDialog = () => {
        onClose && onClose();
    };

    const handleConfirm = () => {
        onConfirm && onConfirm();
        handleCloseDialog();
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
            primaryButton={{
                text: 'Đồng ý',
                variant: 'contained',
                onClick: handleConfirm,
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
                Kế hoạch đã được nâng cấp phiên bản, bạn có tiếp tục trình hiệu lực không?
            </Typography>
        </CommonDialog>
    );
}
