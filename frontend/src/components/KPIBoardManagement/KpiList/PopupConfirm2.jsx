import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupConfirm2(props) {
    const { open, onClose, onUpgrade, departmentNameCase2, yearlyPeriodIdCase2, versionCase2 } = props;

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        onClose && onClose();
    };

    const handleUpgrade = () => {
        onUpgrade()
    }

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
            secondaryButton={{
                text: 'Không',
                variant: 'outlined',
                onClick: handleCloseDialog,
                width: '160px',
            }}
            primaryButton={{
                text: 'Nâng cấp',
                variant: 'contained',
                onClick: handleUpgrade,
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
                Đã tồn tại Bảng giao KPI đơn vị{" "}
                <Typography component={'span'} style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: '150%',
                    color: '#151515',
                }}>
                    {departmentNameCase2}
                </Typography>, kỳ kế hoạch{" "}

                <Typography component={'span'} style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: '150%',
                    color: '#151515',
                }}>
                    {yearlyPeriodIdCase2}
                </Typography>, Phiên bản{" "}

                <Typography component={'span'} style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: '150%',
                    color: '#151515',
                }}> 
                    {versionCase2}
                </Typography>,
                bạn có muốn tạo phiên bản bảng giao mới không?
            </Typography>
        </CommonDialog>
    );
}
