import React from 'react';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';

export default function ConfirmEditDraft({ open, onClose, onConfirm }) {
    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog=''
            title='Thông báo'
            icon={icons?.bigNoti}
            maxWidth='xs'
            paddingTitle='16px 16px 0 16px'
            contentPadding='0 24px'
            actionsPadding='0 24px 20px 24px'
            titleStyle={{
                margin: '20px 0 10px 0',
            }}
            secondaryButton={{
                text: 'Không',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
            primaryButton={{
                text: 'Tiếp tục sửa',
                variant: 'contained',
                onClick: onConfirm,
                width: '128px',
            }}
        >
            <Box style={{ textAlign: 'center' }}>
                <Typography
                    style={{
                        color: '#151515',
                        fontSize: '16px',
                        fontWeight: 400,
                        marginBottom: '16px',
                    }}
                >
                    Đang tồn tại Bảng phân bổ chỉ tiêu cá nhân Đang soạn thảo, bạn có muốn sửa không?
                </Typography>
            </Box>
        </CommonDialog>
    );
}

