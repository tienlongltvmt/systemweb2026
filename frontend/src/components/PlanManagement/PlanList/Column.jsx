import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import {
    exportExcelPlanAction,
    getDetailPlanAction,
    deletePlanAction,
    clonePlanAction,
} from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export const columns = (handleSearch) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 179,
        isClickRow: false,
        render: (row) => {
            const dispatch = useDispatch();
            const userInfo = getUserInfoAruze();
            const history = useHistory();

            const exportExcelPlan = (id) => {
                const params = {
                    login: userInfo.login,
                    id,
                };
                dispatch(exportExcelPlanAction(params));
            };

            const getDetailPlanList = (id) => {
                const params = {
                    login: userInfo.login,
                    id,
                };
                dispatch(getDetailPlanAction(params));
            };

            const handleClonePlan = (event) => {
                console.log('clone');

                const params = {
                    login: userInfo.login,
                    id: event.id,
                };

                const callback = (id) => {
                    history.push({
                        pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                        state: {
                            componentType: COMPONENT_TYPE.CLONE,
                        },
                    });
                };

                dispatch(clonePlanAction({ params, callback }));
            };

            const handleEditPlan = (event) => {
                getDetailPlanList(event.id);
            };

            const handleDeletePlan = (event) => {
                console.log('Delete', event.id);
                const params = {
                    login: userInfo.login,
                    params: {
                        plan_id: event.id,
                    },
                };
                dispatch(deletePlanAction({ params, callback: handleSearch }));
            };

            const handleExportExcel = (event) => {
                exportExcelPlan(event.id);
            };

            const isDisabled = row.state === 'draft' ? false : true;
            return (
                <>
                    <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                        <ButtonIcon
                            iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                            titleTooltip='Sửa bản ghi'
                            onClick={() => handleEditPlan(row)}
                            isDisabled={isDisabled}
                        />

                        <ButtonIcon
                            iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                            titleTooltip='Xóa bản ghi'
                            onClick={() => handleDeletePlan(row)}
                            isDisabled={isDisabled}
                        />

                        <ButtonIcon
                            iconSvg={icons?.iconDuplicate}
                            titleTooltip='Sao chép'
                            onClick={() => handleClonePlan(row)}
                        />

                        <ButtonIcon
                            iconSvg={icons?.ExportExcelV2}
                            titleTooltip='Xuất Excel'
                            onClick={() => handleExportExcel(row)}
                        />
                    </Box>
                </>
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
                <>
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'center'}
                        style={{ gap: '12px' }}
                    >
                        <img
                            src={row?.create_uid?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt={row?.create_uid?.name}
                        />
                        <span>{row?.create_uid?.name}</span>
                    </Box>
                </>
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
