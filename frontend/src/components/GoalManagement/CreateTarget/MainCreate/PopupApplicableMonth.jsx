import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import Checkbox from '@newCommon/Checkbox';

export default function PopupApplicableMonth(props) {
    const {
        open,
        onClose,
        yearObjectiveId,
        selectedTargetId,
        getChildTarget,
        year = '2025',
        targetMonthList = [], // Danh sách kỳ kế hoạch từ API
        onApply, // Callback khi click "Áp dụng" → Mở popup thêm mục tiêu
    } = props;

    // Helper function để kiểm tra kỳ có thể chọn được không (giống logic "Kỳ kế hoạch")
    function isPastPeriod(periodId) {
        const period = targetMonthList.find(p => p.periodId === periodId);
        if (!period) return true; // Không tìm thấy period → disable
        
        const now = new Date();
        
        // Kiểm tra isPast dựa trên modify_deadline từ period data
        let isPast = false;
        if (period.modifyDeadline) {
            const deadline = new Date(period.modifyDeadline);
            isPast = now > deadline;
        } else {
            // Fallback về logic cũ nếu không có modifyDeadline
            const currentMonth = now.getMonth(); // 0-based
            const currentYear = now.getFullYear();
            isPast =
                Number(year) < currentYear ||
                (Number(year) === currentYear &&
                    Number(period.month) - 1 < currentMonth);
        }
        
        // Return true nếu CHƯA qua (có thể chọn), false nếu đã qua (disable)
        return !isPast;
    }

    // Init selected months theo targetMonthList
    const initSelectedMonths = () => {
        const result = {};
        targetMonthList.forEach(period => {
            // Mặc định KHÔNG check, để user tự chọn
            result[period.periodId] = false;
        });
        return result;
    };

    const [selectedMonths, setSelectedMonths] = useState({});
    const [selectAll, setSelectAll] = useState(false);

    // Reset state khi mở popup
    useEffect(() => {
        if (open && targetMonthList.length > 0) {
            const initialMonths = initSelectedMonths();
            setSelectedMonths(initialMonths);

            // Lấy danh sách periodId có thể chọn
            const selectablePeriods = targetMonthList
                .filter(period => isPastPeriod(period.periodId))
                .map(period => period.periodId);
            
            // Check xem tất cả các kỳ CÓ THỂ CHỌN có được check không
            const allSelectableChecked = selectablePeriods.every(
                pid => initialMonths[pid] === true
            );
            setSelectAll(allSelectableChecked);
        }
    }, [open, targetMonthList]);

    // Lấy danh sách periodId trong tương lai
    const arrPeriodInTheFuture = targetMonthList
        .filter(period => isPastPeriod(period.periodId))
        .map(period => period.periodId);

    // Handle chọn tất cả
    const handleSelectAll = (checked) => {
        setSelectAll(checked);
        const newSelectedMonths = {};

        arrPeriodInTheFuture.forEach(periodId => {
            newSelectedMonths[periodId] = checked;
        });
        setSelectedMonths(newSelectedMonths);
    };

    // Handle chọn từng tháng
    const handleSelectMonth = (periodId, checked) => {
        const newSelectedMonths = { ...selectedMonths, [periodId]: checked };
        setSelectedMonths(newSelectedMonths);

        // Kiểm tra xem có phải tất cả kỳ CÓ THỂ CHỌN đều được chọn không
        const allSelectableChecked = arrPeriodInTheFuture.every(
            pid => newSelectedMonths[pid] === true
        );
        setSelectAll(allSelectableChecked);
    };

    // Handle confirm Áp dụng kế hoạch
    const handleConfirmApplicableMonth = () => {
        // Lấy danh sách các periodId đã được chọn
        const checkedPeriodIds = Object.keys(selectedMonths)
            .filter((periodId) => selectedMonths[periodId])
            .map((periodId) => Number(periodId)); // Convert to number

        // Gọi callback để thêm mục tiêu (callback sẽ đóng popup)
        onApply?.(checkedPeriodIds);
    };

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Áp dụng kế hoạch'
            title=''
            maxWidth='md'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Áp dụng',
                variant: 'contained',
                onClick: handleConfirmApplicableMonth,
                width: '128px',
                disabled: Object.values(selectedMonths).every((value) => value === false),
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
        >
            <Box>
                <Typography
                    style={{
                        color: '#151515',
                        fontSize: '16px',
                        fontWeight: 500,
                        marginBottom: '16px',
                    }}
                >
                    Vui lòng chọn các kỳ kế hoạch để áp dụng mục tiêu
                </Typography>

                <Box
                    className='wrap-checkbox-month'
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '7px',
                    }}
                >
                    {/* Đặt "Chọn tất cả" ở cột đầu tiên để thẳng hàng với cột Tháng 1 */}
                    <Checkbox
                        checked={selectAll}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        showLabel={true}
                        label='Chọn tất cả'
                        labelStyle={{
                            fontSize: '16px',
                            color: '#151515',
                            fontWeight: 500,
                        }}
                        justifyContent='start'
                    />

                    {/* render 2 ô trống để giữ bố cục hàng đầu tiên */}
                    <span />
                    <span />

                    {targetMonthList.map((period) => {
                        const isDisabled = !arrPeriodInTheFuture.includes(period.periodId);
                        return (
                            <Checkbox
                                key={period.periodId}
                                checked={selectedMonths[period.periodId] || false}
                                onChange={(e) => handleSelectMonth(period.periodId, e.target.checked)}
                                showLabel={true}
                                disabled={isDisabled}
                                label={period.description || period.month || `Kỳ ${period.periodId}`}
                                labelStyle={{
                                    fontSize: '16px',
                                    color: '#151515',
                                    fontWeight: 500,
                                }}
                                justifyContent='start'
                            />
                        );
                    })}
                </Box>
            </Box>
        </CommonDialog>
    );
}

