import React, { useState, useEffect } from 'react';
import { Box, Collapse, Dialog, DialogContent, IconButton } from '@material-ui/core';
import { Close as CloseIcon } from '@mui/icons-material';
import { icons } from '@assets/index';
import TypographySystem from '@newCommon/Typography';
import './OverviewAssign.scss';

export default function OverviewAssign({ open, onClose, objectivesData }) {
    const [openYearItems, setOpenYearItems] = useState({});
    const [openMonthItems, setOpenMonthItems] = useState({});

    useEffect(() => {
        // Mặc định mở tất cả khi mở dialog
        if (open && objectivesData) {
            const yearItemsState = {};
            const monthItemsState = {};
            objectivesData.forEach((yearItem) => {
                yearItemsState[yearItem.obj_year_item_id] = true;
                yearItem.obj_month_items?.forEach((monthItem) => {
                    monthItemsState[monthItem.id] = true;
                });
            });
            setOpenYearItems(yearItemsState);
            setOpenMonthItems(monthItemsState);
        }
    }, [open, objectivesData]);

    const handleClose = () => onClose && onClose();

    // Convert KPI type từ positive/negative sang Thuận/Nghịch
    const convertKpiType = (type) => {
        if (type === 'positive') return 'Thuận';
        if (type === 'negative') return 'Nghịch';
        return '';
    };

    const toggleYearItem = (yearItemId) => {
        setOpenYearItems((prev) => ({
            ...prev,
            [yearItemId]: !prev[yearItemId],
        }));
    };

    const toggleMonthItem = (monthItemId) => {
        setOpenMonthItems((prev) => ({
            ...prev,
            [monthItemId]: !prev[monthItemId],
        }));
    };

    // Kiểm tra xem có KPI data không để hiển thị header
    const hasKpiData = objectivesData?.some((yearItem) =>
        yearItem.obj_month_items?.some(
            (monthItem) => monthItem.kpi_data && monthItem.kpi_data.length > 0
        )
    );

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            disableEnforceFocus
            disableAutoFocus
            disableRestoreFocus
            keepMounted
            PaperProps={{ style: { width: 1800, maxWidth: '100%', height: 900 } }}
        >
            <Box className='overview-assign__header'>
                <TypographySystem className='overview-assign__title' variant='h2' tag='h2'>
                    Tổng quan bảng giao chỉ tiêu (KPI)
                </TypographySystem>

                <IconButton
                    aria-label='close'
                    onClick={handleClose}
                    className='overview-assign__close-button'
                >
                    <CloseIcon />
                </IconButton>
            </Box>

            <DialogContent className='overview-assign__content'>
                {!objectivesData || objectivesData.length === 0 ? (
                    <Box className='overview-assign__empty'>
                        <TypographySystem
                            className='overview-assign__empty-text'
                            variant='label'
                            tag='p'
                        >
                            Không có dữ liệu
                        </TypographySystem>
                    </Box>
                ) : (
                    <>
                        {/* KPI Header - Render một lần ở trên cùng */}
                        {hasKpiData && (
                            <Box className='overview-assign__kpi-header-wrapper'>
                                <Box className='overview-assign__kpi-header'>
                                    {/* Cột 1: Tên KPI (col6) */}
                                    <Box className='overview-assign__kpi-header-col overview-assign__kpi-header-col--col6'>
                                        <TypographySystem variant='label' tag='p' style={{ fontSize: '15px' }}>
                                            Mục tiêu/Chỉ tiêu (KPI)
                                        </TypographySystem>
                                    </Box>
                                    {/* Cột 2: Các thông tin còn lại (col6) */}
                                    <Box className='overview-assign__kpi-header-col overview-assign__kpi-header-col--col6'>
                                        <Box className='overview-assign__kpi-header-cell'>
                                            <TypographySystem
                                                variant='label'
                                                tag='p'
                                                style={{ fontSize: '15px', textAlign: 'center' }}
                                            >
                                                Trọng số(%)
                                            </TypographySystem>
                                        </Box>

                                        <Box className='overview-assign__kpi-header-cell'>
                                            <TypographySystem
                                                variant='label'
                                                tag='p'
                                                style={{ fontSize: '15px', textAlign: 'center' }}
                                            >
                                                Giá trị
                                            </TypographySystem>
                                        </Box>

                                        <Box className='overview-assign__kpi-header-cell'>
                                            <TypographySystem
                                                variant='label'
                                                tag='p'
                                                style={{ fontSize: '15px', textAlign: 'center' }}
                                            >
                                                Đơn vị tính
                                            </TypographySystem>
                                        </Box>

                                        <Box className='overview-assign__kpi-header-cell'>
                                            <TypographySystem
                                                variant='label'
                                                tag='p'
                                                style={{ fontSize: '15px', textAlign: 'center' }}
                                            >
                                                Loại chỉ tiêu (KPI)
                                            </TypographySystem>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        )}

                        {objectivesData?.map((yearItem) => {
                            const yearItemId = yearItem.obj_year_item_id;
                            const isYearOpen = openYearItems[yearItemId];

                            return (
                                <Box key={yearItemId} className='overview-assign__year-item'>
                                    {/* Level 1: Mục tiêu năm */}
                                    <Box
                                        onClick={() => toggleYearItem(yearItemId)}
                                        className={`overview-assign__year-header ${
                                            isYearOpen ? 'overview-assign__year-header--open' : ''
                                        }`}
                                    >
                                        <img
                                            src={
                                                isYearOpen
                                                    ? icons?.ArrowDownBlack
                                                    : icons?.altArrowRight
                                            }
                                            className='overview-assign__year-icon'
                                            alt={isYearOpen ? 'arrow down' : 'arrow right'}
                                        />
                                        <TypographySystem
                                            className='overview-assign__year-title'
                                            variant='content'
                                            tag='p'
                                            style={{ fontWeight: 600, fontSize: 16 }}
                                            title={yearItem.obj_year_item_name}
                                        >
                                            {yearItem.obj_year_item_name}
                                        </TypographySystem>
                                    </Box>

                                    {/* Level 2: Mục tiêu tháng */}
                                    <Collapse in={isYearOpen}>
                                        <Box>
                                            {yearItem.obj_month_items?.map((monthItem) => {
                                                const monthItemId = monthItem.id;
                                                const isMonthOpen = openMonthItems[monthItemId];

                                                return (
                                                    <Box
                                                        key={monthItemId}
                                                        className='overview-assign__month-item'
                                                    >
                                                        <Box
                                                            onClick={() =>
                                                                toggleMonthItem(monthItemId)
                                                            }
                                                            className={`overview-assign__month-header ${
                                                                isMonthOpen
                                                                    ? 'overview-assign__month-header--open'
                                                                    : ''
                                                            }`}
                                                        >
                                                            <img
                                                                src={
                                                                    isMonthOpen
                                                                        ? icons?.ArrowDownBlack
                                                                        : icons?.altArrowRight
                                                                }
                                                                className='overview-assign__month-icon'
                                                                alt={
                                                                    isMonthOpen
                                                                        ? 'arrow down'
                                                                        : 'arrow right'
                                                                }
                                                            />
                                                            <TypographySystem
                                                                className='overview-assign__month-title'
                                                                variant='content'
                                                                tag='p'
                                                                style={{ fontWeight: 500, fontSize: 16 }}
                                                                title={monthItem.name}
                                                            >
                                                                {monthItem.name}
                                                            </TypographySystem>
                                                        </Box>

                                                        {/* Level 3: KPI Data */}
                                                        <Collapse in={isMonthOpen}>
                                                            <Box className='overview-assign__kpi-container'>
                                                                <Box className='overview-assign__kpi-table'>
                                                                    {/* Rows */}
                                                                    {monthItem.kpi_data?.map(
                                                                        (kpi, index) => {
                                                                            // Check if this KPI was dragged from right (has originalGroupId)
                                                                            const isDraggableKpi = !!kpi.originalGroupId;
                                                                            
                                                                            return (
                                                                            <Box
                                                                                key={
                                                                                    kpi.item_id ||
                                                                                    index
                                                                                }
                                                                                className={`overview-assign__kpi-row ${
                                                                                    index % 2 === 0
                                                                                        ? 'overview-assign__kpi-row--even'
                                                                                        : 'overview-assign__kpi-row--odd'
                                                                                }`}
                                                                            >
                                                                                {/* Cột 1: Tên KPI (col6) */}
                                                                                <Box 
                                                                                    className='overview-assign__kpi-col overview-assign__kpi-col--col6'
                                                                                    title={
                                                                                        kpi?.name ||
                                                                                        kpi?.kpi_id?.name
                                                                                    }
                                                                                >
                                                                                    {isDraggableKpi && (
                                                                                        <svg
                                                                                            width='15'
                                                                                            height='22'
                                                                                            viewBox='0 0 15 22'
                                                                                            fill='none'
                                                                                            xmlns='http://www.w3.org/2000/svg'
                                                                                            style={{
                                                                                                flexShrink: 0,
                                                                                            }}
                                                                                        >
                                                                                            <path
                                                                                                d='M4.8383 0.521484H4.79762C4.21904 0.521484 3.75 0.990519 3.75 1.5691C3.75 2.14769 4.21904 2.61672 4.79762 2.61672H4.8383C5.41689 2.61672 5.88592 2.14769 5.88592 1.5691C5.88592 0.990519 5.41689 0.521484 4.8383 0.521484Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 0.521484H10.137C9.55839 0.521484 9.08936 0.990519 9.08936 1.5691C9.08936 2.14769 9.55839 2.61672 10.137 2.61672H10.1777C10.7562 2.61672 11.2253 2.14769 11.2253 1.5691C11.2253 0.990519 10.7562 0.521484 10.1777 0.521484Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 6.80664H4.79762C4.21904 6.80664 3.75 7.27568 3.75 7.85426C3.75 8.43284 4.21904 8.90188 4.79762 8.90188H4.8383C5.41689 8.90188 5.88592 8.43284 5.88592 7.85426C5.88592 7.27568 5.41689 6.80664 4.8383 6.80664Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 6.80664H10.137C9.55839 6.80664 9.08936 7.27568 9.08936 7.85426C9.08936 8.43284 9.55839 8.90188 10.137 8.90188H10.1777C10.7562 8.90188 11.2253 8.43284 11.2253 7.85426C11.2253 7.27568 10.7562 6.80664 10.1777 6.80664Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 13.0908H4.79762C4.21904 13.0908 3.75 13.5599 3.75 14.1384C3.75 14.717 4.21904 15.1861 4.79762 15.1861H4.8383C5.41689 15.1861 5.88592 14.717 5.88592 14.1384C5.88592 13.5599 5.41689 13.0908 4.8383 13.0908Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 13.0908H10.137C9.55839 13.0908 9.08936 13.5599 9.08936 14.1384C9.08936 14.717 9.55839 15.1861 10.137 15.1861H10.1777C10.7562 15.1861 11.2253 14.717 11.2253 14.1384C11.2253 13.5599 10.7562 13.0908 10.1777 13.0908Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 19.376H4.79762C4.21904 19.376 3.75 19.845 3.75 20.4236C3.75 21.0022 4.21904 21.4712 4.79762 21.4712H4.8383C5.41689 21.4712 5.88592 21.0022 5.88592 20.4236C5.88592 19.845 5.41689 19.376 4.8383 19.376Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 19.376H10.137C9.55839 19.376 9.08936 19.845 9.08936 20.4236C9.08936 21.0022 9.55839 21.4712 10.137 21.4712H10.1777C10.7562 21.4712 11.2253 21.0022 11.2253 20.4236C11.2253 19.845 10.7562 19.376 10.1777 19.376Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                        </svg>
                                                                                    )}

                                                                                    {kpi?.name ||
                                                                                        kpi?.kpi_id?.name ||
                                                                                        ''}
                                                                                </Box>
                                                                                {/* Cột 2: Các thông tin còn lại (col6) */}
                                                                                <Box className='overview-assign__kpi-col overview-assign__kpi-col--col6'>
                                                                                    <Box
                                                                                        className='overview-assign__kpi-cell'
                                                                                        textAlign={
                                                                                            'center'
                                                                                        }
                                                                                    >
                                                                                        {kpi?.assign_ratio ??
                                                                                            ''}
                                                                                    </Box>
                                                                                    {/* <Box
                                                                                        className='overview-assign__kpi-cell'
                                                                                        textAlign={
                                                                                            'center'
                                                                                        }
                                                                                    >
                                                                                        {kpi?.assign_amount ??
                                                                                            ''}
                                                                                    </Box> */}
                                                                                    <Box
                                                                                        className='overview-assign__kpi-cell'
                                                                                        textAlign={
                                                                                            'center'
                                                                                        }
                                                                                    >
                                                                                        {kpi?.amount ??
                                                                                            ''}
                                                                                    </Box>
                                                                                    <Box
                                                                                        className='overview-assign__kpi-cell'
                                                                                        textAlign={
                                                                                            'center'
                                                                                        }
                                                                                    >
                                                                                        {kpi
                                                                                            ?.kpi_id?.unit_id
                                                                                            ?.name ??
                                                                                            ''}
                                                                                    </Box>
                                                                                    <Box
                                                                                        className='overview-assign__kpi-cell'
                                                                                        textAlign={
                                                                                            'center'
                                                                                        }
                                                                                    >
                                                                                        {convertKpiType(kpi?.kpi_id?.type)}
                                                                                    </Box>
                                                                                </Box>
                                                                            </Box>
                                                                        );
                                                                    }
                                                                    )}
                                                                </Box>
                                                            </Box>
                                                        </Collapse>
                                                    </Box>
                                                );
                                            })}
                                        </Box>
                                    </Collapse>
                                </Box>
                            );
                        })}
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
