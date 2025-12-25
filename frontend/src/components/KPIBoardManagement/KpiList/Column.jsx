import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal, convertDateStringToLocal24h } from '@constants/shared';
import BoxStatus from './BoxStatus';

import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { exportExcelKpiAction, getCloneKpiAction } from '@services/actions/kpiList';
import { UNIT_TYPE } from '../constant';

export const columns = (clickDeleteButton, handleEdit, handleClone, handleVersion,
                        handleClickLink, unitType, handleClickUpgrade, handleClickCreateNewPeriod) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 179,
        isClickRow: false,
        render: (row) => {
            const dispatch = useDispatch();
            const userInfo = getUserInfoAruze();

            const exportExcelKpi = (id) => {
                const params = {
                    login: userInfo.login,
                    id,
                };
                dispatch(exportExcelKpiAction(params));
            };

            const getClonelKpiList = (events) => {
                const params = {
                    login: userInfo.login,
                    id: events.id,
                };
                // Callback cho clone (giữ nguyên logic)
                const callback = (event) => {
                    handleClone({
                        month: events.month,
                        year: events.year,
                        type: event.record.assign_target,
                        id: event.record.id,
                        version: event.record.version,
                        oldVersion: event?.old_version_id?.version || "",
                        state: events.state
                    });
                };
                dispatch(getCloneKpiAction(params, callback));
            };

            const handleCloneKpi = (event) => {
                getClonelKpiList(event);
            };

            const handleExportExcel = (event) => {
                exportExcelKpi(event.id);
            };

            const handleEditKpi = (event) => {
                handleEdit({
                    id: event.id,
                });
            };

            const handleDeletePlan = (event) => {
                clickDeleteButton(event.id);
            };

            const handleUpgrade = (event) => {
                handleClickUpgrade(event);
            };

            const handleCreateNewPeriod = (event) => {
                handleClickCreateNewPeriod(event);
            };

            const isDisabled = row.state === 'draft' ? false : true;
            const isUpgradeDisabled = row.state === 'draft' || row.state === 'wait';

            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip="Sửa bản ghi"
                        onClick={() => handleEditKpi(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip="Xóa bản ghi"
                        onClick={() => handleDeletePlan(row)}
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

                    {/* <ButtonIcon
                        iconSvg={icons?.iconDuplicate}
                        titleTooltip="Sao chép"
                        onClick={() => handleCloneKpi(row)}
                    /> */}
                    {
                        unitType !=='assign-config' && (
                        <ButtonIcon
                            iconSvg={icons?.ExportExcelV2}
                            titleTooltip="Xuất tệp"
                            onClick={() => handleExportExcel(row)}
                        />
                    )
                    }
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Mã tờ trình',
        key: 'submission_code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box
                    style={{ color: '#005FAF' }}
                    onClick={() => handleClickLink(row)}
                >
                    {row?.request_id?.name || ''}
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Tên tờ trình',
        key: 'request_id_name_request',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box
                    style={{ color: '#005FAF' }}
                    onClick={() => handleClickLink(row)}
                >
                    {row?.request_id?.name_request || ''}
                </Box>
            );
        },
    },
    {
        id: 4,
        title: 'Đơn vị trình',
        key: 'department',
        minWidth: 200,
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
        id: 5,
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
        id: 6,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 290,
        align: 'center',
        isSortable: false,
        render: (row) => {
            const tooltipTitle = row?.create_uid?.id 
                ? `${row.create_uid.id} - ${row.create_uid.email || ''} - ${row.create_uid.department || ''}` 
                : '';
            
            return (
                <Tooltip title={tooltipTitle} arrow placement="top">
                    <Box display={'flex'} alignItems={'center'} justifyContent={'center'} style={{ gap: '12px' }}>
                        <span>{row?.create_uid?.name ?? ''}</span>
                    </Box>
                </Tooltip>
            );
        },
    },

        {
        id: 7,
        title: 'Mã bảng giao',
        key: 'code',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.code ?? ''}
                </Box>
            );
        },
    },

    {
        id: 8,
        title: 'Tiêu đề bảng giao',
        key: 'name',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.name ?? ''}
                </Box>
            );
        },
    },

    {
        id: 9,
        title: 'Mã phiên bản',
        key: 'version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box style={{ color: '#005FAF' }} onClick={() => handleVersion(row)}>{row?.version}</Box>;
        },
    },

    {
        id: 10,
        title: 'Kỳ năm',
        key: 'yearly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.yearly_period_id?.description ?? ''}
                </Box>
            );
        },
    },
    {
        id: 11,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.monthly_period_id?.description ?? ''}
                </Box>
            );
        },
    },


    {
        id: 12,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date, 'DD/MM/YYYY HH:mm') : ''}</>;
        },
    },
].filter(Boolean);
