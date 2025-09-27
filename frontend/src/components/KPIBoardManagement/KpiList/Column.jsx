import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { exportExcelKpiAction, getDetailKpiAction } from '@services/actions/kpiList';

export const columns = (clickDeleteButton, handleEdit) => [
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

            const getDetailKpiList = (id) => {
                const params = {
                    login: userInfo.login,
                    id,
                };
                // Callback cho clone (giữ nguyên logic)
                const callback = () => {
                    console.log('Clone KPI thành công, id:', id);
                };
                dispatch(getDetailKpiAction(params, callback));
            };

            const handleCloneKpi = (event) => {
                getDetailKpiList(event.id);
            };

            const handleExportExcel = (event) => {
                exportExcelKpi(event.id);
            };

            // ✅ Sửa lại: Edit sẽ push trực tiếp sang route
            const handleEditKpi = (event) => {
                
                handleEdit({
                    year: event.year,
                    month: event.month,
                    type: event.assign_target, // lấy đúng biến trả về từ API
                    id: event.id,
                }); // truyền row cho PlanList
            };

            const handleDeletePlan = (event) => {
                clickDeleteButton(event.id);
            };

            const isDisabled = row.state === 'draft' ? false : true;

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
                        iconSvg={icons?.iconDuplicate}
                        titleTooltip="Sao chép"
                        onClick={() => handleCloneKpi(row)}
                    />

                    <ButtonIcon
                        iconSvg={icons?.ExportExcelV2}
                        titleTooltip="Xuất Excel"
                        onClick={() => handleExportExcel(row)}
                    />
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Mã version',
        key: 'version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box style={{ color: '#005FAF' }}>{row?.version}</Box>;
        },
    },

    {
        id: 3,
        title: 'Mã tờ trình',
        key: 'submission_code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box style={{ color: '#005FAF' }}>{row?.request_id?.name}</Box>;
        },
    },

    {
        id: 4,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 180,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <BoxStatus status={row?.state} />;
        },
    },

    {
        id: 5,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 290,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return (
                <Box display={'flex'} alignItems={'center'} justifyContent={'center'} style={{ gap: '12px' }}>
                    <span>{row?.create_uid?.email ?? ''}</span>
                </Box>
            );
        },
    },

    {
        id: 6,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
