import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';
import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

export const columns = (
    clickDeleteButton,
    workReportList,
    handleEditReport,
    handleClickUpgrade,
    handleClickCreateNewPeriod
) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 150,
        isClickRow: false,
        render: (row) => {
            const handleEdit = (event) => {
                handleEditReport(event.id, event);
            };

            const handleDelete = (event) => {
                clickDeleteButton(event.id);
            };

            const handleUpgrade = (event) => {
                handleClickUpgrade(event);
            };

            const handleCreateNewPeriod = (event) => {
                handleClickCreateNewPeriod(event);
            };

            const isDisabled = row.state === 'draft' ? false : true;
            const isUpgradeDisabled = row.state === 'reject' || row.state === 'cancel' ? false : true;

            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip='Sửa bản ghi'
                        onClick={() => handleEdit(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip='Xóa bản ghi'
                        onClick={() => handleDelete(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isUpgradeDisabled ? icons?.iconDuplicateDisabled : icons?.iconDuplicate}
                        titleTooltip='Nâng cấp bản ghi'
                        onClick={() => handleUpgrade(row)}
                        isDisabled={isUpgradeDisabled}
                    />

                    <ButtonIcon
                        iconSvg={icons?.iconCircleCreate}
                        titleTooltip='Tạo mới kỳ sau'
                        onClick={() => handleCreateNewPeriod(row)}
                    />
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Tiêu đề bảng báo cáo',
        key: 'name',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            // Nếu là báo cáo cá nhân (employee), format tên theo quy tắc
            if (row?.report_type === 'employee') {
                const employeeName = row?.employee_id?.name || '';
                let reportName = `Báo cáo công việc cá nhân ${employeeName}`;
                
                // Lấy thông tin ngày từ report_period_id
                const startDateStr = row?.report_period_id?.start_date || null;
                const endDateStr = row?.report_period_id?.to_date || null;
                const startDate = startDateStr ? new Date(startDateStr) : null;
                const endDate = endDateStr ? new Date(endDateStr) : null;
                
                if (startDate && endDate) {
                    const formattedStartDate = `${String(startDate.getDate()).padStart(2, '0')}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${startDate.getFullYear()}`;
                    const formattedEndDate = `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`;
                    reportName += `, từ ${formattedStartDate} - ${formattedEndDate}`;
                }
                
                return <Box>{reportName}</Box>;
            }
            
            // Nếu không phải cá nhân, hiển thị tên gốc
            return <Box>{row?.name ?? ''}</Box>;
        },
    },

    {
        id: 3,
        title: 'Mã bảng báo cáo',
        key: 'code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.code ?? ''}</Box>;
        },
    },

    {
        id: 4,
        title: 'Mã phiên bản',
        key: 'old_version_id',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            const oldVersion = row?.old_version_id?.version ?? '';
            const currentVersion = row?.version ?? '';
            const versionText = oldVersion && currentVersion 
                ? `${oldVersion} - ${currentVersion}` 
                : oldVersion || currentVersion || '';
            return <Box>{versionText}</Box>;
        },
    },

    {
        id: 5,
        title: 'Kỳ báo cáo',
        key: 'report_period_id',
        minWidth: 150,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.report_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 6,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period_id',
        minWidth: 150,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.monthly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 7,
        title: 'Kỳ năm',
        key: 'yearly_period_id',
        minWidth: 120,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.yearly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 8,
        title: 'Loại báo cáo',
        key: 'report_type',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.report_type === 'employee' ? 'Cá nhân' : 'Đơn vị'}
                </Box>
            );
        },
    },

    {
        id: 9,
        title: 'Đơn vị',
        key: 'department_id',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.department_id?.name ?? ''}
                </Box>
            );
        },
    },

    {
        id: 10,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 160,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <BoxStatus status={row?.state} style={{width: '100%'}}/>;
        },
    },

    {
        id: 11,
        title: 'Nhân sự báo cáo',
        key: 'employee_id',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.employee_id?.work_email  ?? ''}
                </Box>
            );
        },
    },

    {
        id: 12,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 250,
        align: 'left',
        isSortable: false,
        render: (row) => {
            const tooltipTitle = row?.create_uid?.id 
                ? `${row.create_uid.id} - ${row.create_uid.email || ''} - ${row.create_uid.department || ''}` 
                : '';
            
            return (
                <Tooltip title={tooltipTitle} arrow placement="top">
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'left'}
                        style={{ gap: '12px' }}
                    >
                        <img
                            src={row?.create_uid?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt='#'
                        />
                        <span>{row?.create_uid?.name}</span>
                    </Box>
                </Tooltip>
            );
        },
    },

    {
        id: 13,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <>
                    {row?.create_date
                        ? convertDateStringToLocal(row?.create_date, 'DD/MM/YYYY HH:mm')
                        : ''}
                </>
            );
        },
    },
];
