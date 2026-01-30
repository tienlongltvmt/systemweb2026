import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal, convertDateStringToLocal24h } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { exportExcelPlanAction, clonePlanAction } from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export const columns = (
    clickDeleteButton,
    handleClickEdit,
    planList,
    handleClickUpgrade,
    handleClickCreateNewPeriod,
) => [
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

            const getRootElement = (data, id) => {
                return data.find((item) => item.id === id) || null;
            };

            const exportExcelPlan = (id) => {
                const el = getRootElement(planList, id);

                const params = {
                    login: userInfo.login,
                    id,
                };
                const lastTwoDigitsYear = String(el?.year).slice(-2);

                const fileName = `KeHoachCongViec_${el?.department_id?.code}_${el?.month}${lastTwoDigitsYear}.xlsx`;
                dispatch(exportExcelPlanAction({ params, fileName }));
            };

            const handleClonePlan = (event) => {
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
                handleClickEdit(event.id);
            };

            const handleDeletePlan = (event) => {
                clickDeleteButton(event.id);
            };

            const handleExportExcel = (event) => {
                exportExcelPlan(event.id);
            };
            
            const handleUpgrade = (event) => {
                handleClickUpgrade(event);
            };

            const handleCreateNewPeriod = (event) => {
                handleClickCreateNewPeriod(event);
            };

            const isDisabled = row.state === 'draft' ? false : true;
            const isUpgradeDisabled = row.state === 'draft' ? true : false;
            return (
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
        title: 'Mã tờ trình',
        key: 'submission_code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            const parentId = row?.request_id?.id;
            const requestName = row?.request_id?.name || '';
            const userInfo = getUserInfoAruze();
            const children = row?.children ?? row?.request_id?.children ?? [];
            const idUserLogin = userInfo?.id ?? userInfo?.uid;
            const targetId = parentId != null
                ? getDetailRequestIdFromChildren(children, parentId, idUserLogin)
                : null;

            const handleClick = (e) => {
                e.stopPropagation();
                if (targetId != null) {
                    window.open(
                        `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${targetId}`,
                        '_blank'
                    );
                }
            };

            return (
                <Box
                    style={{
                        color: '#005FAF',
                        cursor: targetId != null ? 'pointer' : 'default'
                    }}
                    onClick={targetId != null ? handleClick : undefined}
                >
                    {requestName}
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Tên tờ trình',
        key: 'request_id_name_request',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.request_id?.name_request ?? ''}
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
            return <Box>{row?.department_id?.name ?? ''}</Box>;
        },
    },

    {
        id: 5,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 180,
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
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'center'}
                        style={{ gap: '12px' }}
                    >
                        <span>{row?.create_uid?.name ?? ''}</span>
                    </Box>
                </Tooltip>
            );
        },
    },

    {
        id: 7,
        title: 'Mã bảng kế hoạch',
        key: 'code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.code}</Box>;
        },
    },

    {
        id: 8,
        title: 'Tiêu đề bảng kế hoạch',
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
        title: 'Mã phiên bản',
        key: 'version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box style={{ color: '#005FAF' }}>{row?.version}</Box>;
        },
    },

    {
        id: 10,
        title: 'Kỳ năm',
        key: 'yearly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.yearly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 11,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.monthly_period_id?.description ?? ''}</Box>;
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
];
