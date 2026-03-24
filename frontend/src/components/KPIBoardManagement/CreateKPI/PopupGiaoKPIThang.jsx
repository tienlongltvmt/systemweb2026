import React, { useState, useEffect } from 'react';
import {
    Box,
    Dialog,
    DialogContent,
    IconButton,
    TextField,
    Typography,
} from '@material-ui/core';
import { Close as CloseIcon } from '@mui/icons-material';

import { icons } from '@assets/index';

import TypographySystem from '@newCommon/Typography';
import CommonDialog from '@newCommon/Dialog';
import Button from '@newCommon/Button';

import './PopupGiaoKPIThang.scss';

export default function PopupGiaoKPIThang({
    open,
    onClose,
    onConfirm,
    totalMonthlyValue,
    kpiName,
    monthLabel,
    yearLabel,
    periods,
    isQualitative,
}) {
    // Mảng giá trị giao theo từng period_id (theo amount)
    const [weekValues, setWeekValues] = useState([]);
    const [showWarningDialog, setShowWarningDialog] = useState(false);
    const [showInputError, setShowInputError] = useState(false);

    // Khi mở popup, đồng bộ lại giá trị tuần từ periods (period_ids.amount)
    useEffect(() => {
        if (!open || !Array.isArray(periods)) return;

        const amounts = periods.map((p) => {
            if (isQualitative) {
                return totalMonthlyValue !== null && totalMonthlyValue !== undefined ? String(totalMonthlyValue) : '';
            }
            return p && p.amount !== undefined && p.amount !== null ? String(p.amount) : '';
        });
        setWeekValues(amounts);
        setShowInputError(false);
    }, [open, periods, isQualitative, totalMonthlyValue]);

    const handleClose = () => {
        onClose && onClose();
    };

    const handleWeekChange = (index) => (e) => {
        const value = e.target.value;
        if (value === '' || (/^\d*\.?\d*$/.test(value) && parseFloat(value) >= 0)) {
            setWeekValues((prev) => {
                const next = [...prev];
                next[index] = value;
                return next;
            });
        }
    };

    const handleConfirm = () => {
        const total = Number(totalMonthlyValue) || 0;

        // KPI định tính: không cho edit theo tuần, luôn set amount theo tổng giá trị tháng
        if (isQualitative) {
            const updatedPeriods = Array.isArray(periods)
                ? periods.map((p) => ({
                      ...p,
                      amount: total,
                  }))
                : [];

            if (onConfirm && updatedPeriods.length > 0) {
                onConfirm(updatedPeriods);
            }

            handleClose();
            return;
        }

        const values = (weekValues || []).map((v) =>
            v === '' || v === null || v === undefined ? 0 : Number(v)
        );
        const sum = values.reduce((a, b) => a + b, 0);

        if (sum !== total) {
            setShowWarningDialog(true);
            setShowInputError(true);
            return;
        }

        setShowInputError(false);

        // Ghép giá trị tuần vào period_ids theo đúng cấu trúc API
        const updatedPeriods = Array.isArray(periods)
            ? periods.map((p, idx) => ({
                  ...p,
                  amount: values[idx] ?? 0,
              }))
            : [];

        if (onConfirm && updatedPeriods.length > 0) {
            onConfirm(updatedPeriods);
        }

        handleClose();
    };

    const handleCloseWarning = () => {
        setShowWarningDialog(false);
    };

    const totalDisplay =
        totalMonthlyValue !== '' &&
        totalMonthlyValue !== null &&
        totalMonthlyValue !== undefined
            ? Number(totalMonthlyValue)
            : 0;

    // Chỉ dùng dữ liệu tuần từ API (period_ids), không fallback default
    const effectivePeriods = Array.isArray(periods) ? periods : [];

    return (
        <>
            <Dialog
                open={open}
                onClose={handleClose}
                fullWidth
                disableEnforceFocus
                disableAutoFocus
                disableRestoreFocus
                keepMounted
                maxWidth="sm"
                PaperProps={{ style: { maxWidth: 480 } }}
                className="popup-giao-kpi-thang"
            >
                <Box className="popup-giao-kpi-thang__header">
                    <TypographySystem variant="h2" tag="h2" className="popup-giao-kpi-thang__title">
                        Giao KPI
                        {monthLabel ? ` ${monthLabel}` : ''}
                        {yearLabel ? `, ${yearLabel}` : ''}
                    </TypographySystem>

                    <IconButton
                        aria-label="close"
                        onClick={handleClose}
                        className="popup-giao-kpi-thang__close-button"
                    >
                        <CloseIcon />
                    </IconButton>
                </Box>

                <DialogContent className="popup-giao-kpi-thang__content">
                    {effectivePeriods.map((period, index) => {
                        const label = period.description || `Tuần ${index + 1}`;
                        const value = weekValues[index] ?? '';

                        return (
                            <Box
                                key={period.id || index}
                                className="popup-giao-kpi-thang__row"
                            >
                                <TypographySystem
                                    variant="label"
                                    tag="span"
                                    className="popup-giao-kpi-thang__week-label"
                                >
                                    {label}
                                </TypographySystem>
                                <TextField
                                    variant="outlined"
                                    type="number"
                                    placeholder="Nhập giá trị giao"
                                    value={value}
                                    onChange={handleWeekChange(index)}
                                    onKeyDown={(e) => {
                                        if (['e', 'E', '+', '-'].includes(e.key))
                                            e.preventDefault();
                                    }}
                                    disabled={!!isQualitative}
                                    InputProps={{
                                        disableUnderline: true,
                                        style: { fontSize: 14 },
                                        inputProps: {
                                            min: 0,
                                            style: { textAlign: 'center' },
                                        },
                                    }}
                                    className={`popup-giao-kpi-thang__input ${
                                        showInputError ? 'popup-giao-kpi-thang__input--error' : ''
                                    }`}
                                />
                            </Box>
                        );
                    })}

                    <Box className="popup-giao-kpi-thang__row popup-giao-kpi-thang__total-row">
                        <TypographySystem variant="label" tag="span" className="popup-giao-kpi-thang__week-label">
                            Tổng giá trị tháng
                        </TypographySystem>
                        <Box className="popup-giao-kpi-thang__total-value">
                            {totalDisplay}
                        </Box>
                    </Box>

                    <Box className="popup-giao-kpi-thang__actions">
                        <Button
                            variant="outline"
                            size="xlarge"
                            onClick={handleClose}
                            style={{ width: '100%' }}
                        >
                            Đóng
                        </Button>
                        <Button
                            variant="fill"
                            size="xlarge"
                            onClick={handleConfirm}
                            style={{ width: '100%' }}
                        >
                            Xác nhận
                        </Button>
                    </Box>
                </DialogContent>
            </Dialog>

            <CommonDialog
                open={showWarningDialog}
                onClose={handleCloseWarning}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="sm"
                paddingTitle="18px 20px 0px 20px"
                contentPadding="0px 20px 20px 20px"
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleCloseWarning,
                    width: '120px',
                }}
            >
                <Typography style={{
                    fontSize: '16px',
                    fontWeight: 400,
                    lineHeight: '150%',
                    color: '#151515',
                    textAlign: 'center',
                }}>
                    Tổng giá trị các kỳ báo cáo phải bằng giá trị kỳ kế hoạch, nếu bạn đóng giá trị sẽ không được lưu.
                </Typography>
            </CommonDialog>
        </>
    );
}
