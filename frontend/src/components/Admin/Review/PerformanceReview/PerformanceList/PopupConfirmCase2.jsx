import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupConfirmCase2(props) {
    const { open, onClose, messageCase2, primaryButton, secondaryButton } = props;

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
            actionsPadding='0px 24px 20px'
            primaryButton={primaryButton}
            secondaryButton={secondaryButton || {
                text: 'Đóng',
                variant: 'outlined',
                onClick: handleCloseDialog,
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
                {messageCase2}
            </Typography>
        </CommonDialog>
    );
}
