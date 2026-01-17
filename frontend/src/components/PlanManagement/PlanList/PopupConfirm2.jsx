import React from 'react';
import { Typography } from '@material-ui/core';

import { icons } from '@assets/index';

import CommonDialog from '@newCommon/Dialog';

export default function PopupConfirm2(props) {
    const { open, onClose, onAgree, existingData } = props;

    // Hàm xử lý khi click "Không đồng ý" - đóng cả 2 popup
    const handleCancel = () => {
        onClose && onClose();
    };

    // Hàm xử lý khi click "Đồng ý" - navigate đến trang create
    const handleAgree = () => {
        onAgree && onAgree();
    };

    // Extract data từ existingData.data (current_version_data hoặc record_id)
    const currentVersionData = existingData?.data?.current_version_data || existingData?.data?.record_id;
    
    // Format text: [Kỳ kế hoạch/Kỳ năm]
    const planPeriod = currentVersionData?.monthly_period_id?.description || '';
    const yearPeriod = currentVersionData?.yearly_period_id?.description || '';
    const periodText = planPeriod && yearPeriod ? `${planPeriod}/${yearPeriod}` : '';
    
    // [Mã phiên bản]
    const versionText = currentVersionData?.version || '';
    
    // [Mã - Tên đơn vị]
    const deptCode = currentVersionData?.department_id?.code || '';
    const deptName = currentVersionData?.department_id?.name || '';
    const departmentText = deptCode && deptName ? `${deptCode} - ${deptName}` : '';

    return (
        <CommonDialog
            open={open}
            onClose={handleCancel}
            nameDialog=''
            title="Thông báo"
            icon={icons?.bigNoti}
            maxWidth='sm'
            paddingTitle='18px 20px 0px 20px'
            contentPadding='0px 20px 20px 20px'
            secondaryButton={{
                text: 'Không',
                variant: 'outlined',
                onClick: handleCancel,
                width: '160px',
            }}
            primaryButton={{
                text: 'Nâng cấp',
                variant: 'contained',
                onClick: handleAgree,
                width: '160px',
            }}
            actionsPadding='0px 24px 20px'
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
                Đã tồn tại kế hoạch kỳ{' '}
                <Typography component={'span'} style={{
                    fontSize: '16px',
                    fontWeight: 600,
                    lineHeight: '150%',
                    color: '#151515',
                }}>
                    {periodText}, phiên bản {versionText} của đơn vị {departmentText}
                </Typography>
                , bạn có muốn tạo phiên bản kế hoạch mới không?
            </Typography>
        </CommonDialog>
    );
}
