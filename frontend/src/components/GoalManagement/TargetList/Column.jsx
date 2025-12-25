import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';
import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { exportExcelTarget, getCloneTarget, getDetailTargetAction } from '@services/actions/targetList';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export const columns = (
    clickDeleteButton,
    targetList,
    handleEditTargets,
    handleClickVersion,
    submissionCode,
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
            const dispatch = useDispatch();
            const userInfo = getUserInfoAruze();
            const history = useHistory();

            const cloneTarget = (id) => {
                const params = {
                    login: userInfo.login,
                    id,
                };
                const callback = (newId) => {
                    history.push({
                        pathname: `${PATH_ROUTE.createTarget}/${newId}`,
                        state: {
                            componentType: COMPONENT_TYPE.COPPY,
                        },
                    });
                };
                dispatch(getCloneTarget({ params, callback }));
            };

            const handleCloneTarget = (event) => {
                cloneTarget(event.id);
            };

            const handleEditTarget = (event) => {
                handleEditTargets(event);
            };

            const handleDeleteTarget = (event) => {
                clickDeleteButton(event.id);
            };

            const handleUpgrade = (event) => {
                handleClickUpgrade(event);
            };

            const handleCreateNewPeriod = (event) => {
                handleClickCreateNewPeriod(event);
            };

             const getRootElement = (data, id) => {
                return data.find((item) => item.id === id) || null;
            };

            const handleExportExcel = (event) => {
                const el = getRootElement(targetList, event.id);
                
                const fileName = `MucTieu_${el?.version}`;
                const params = {
                    login: userInfo.login,
                    id: event.id,
                };
                dispatch(exportExcelTarget({ params, fileName }));
            };

            const isDisabled = row.state === 'draft' ? false : true;
            const isUpgradeDisabled = row.state === 'wait' || row.state === 'draft' ? true : false;

            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip='Sửa bản ghi'
                        onClick={() => handleEditTarget(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip='Xóa bản ghi'
                        onClick={() => handleDeleteTarget(row)}
                        isDisabled={isDisabled}
                    />

                    {/* <ButtonIcon
                        iconSvg={icons?.ExportExcelV2}
                        titleTooltip='Xuất tệp'
                        onClick={() => handleExportExcel(row)}
                    /> */}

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
        key: 'request_id',
        minWidth: 140,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return (
                <Box 
                    onClick={(e) => {
                        e.stopPropagation(); // Ngăn chặn event bubble lên row click
                        if (submissionCode && row?.request_id?.id) {
                            submissionCode(e, row);
                        }
                    }} 
                    style={{ 
                        color: '#005FAF',
                        cursor: row?.request_id?.id ? 'pointer' : 'default',
                        fontWeight: 500,
                    }}
                >
                    {row?.request_id?.name ?? ''}
                </Box>
            );
        },
    },


    {
        id: 3,
        title: 'Tên tờ trình',
        key: 'name',
        minWidth: 250,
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
        key: 'department_id',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.department_id?.code ? `[${row.department_id.code}] - ${row.department_id.name}` : ''}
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
            return <BoxStatus status={row?.state} style={{width: '100%'}} />;
        },
    },


    {
        id: 6,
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
        id: 7,
        title: 'Mã bảng mục tiêu',
        key: 'code',
        minWidth: 180,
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
        title: 'Tiêu đề bảng mục tiêu',
        key: 'name',
        minWidth: 250,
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
            return (
                <Box 
                    onClick={() => handleClickVersion && handleClickVersion(row)} 
                        style={{ 
                            color: '#005FAF',
                            cursor: 'pointer',
                            fontWeight: 500,
                        }}>
                    {row?.version ? row.version : ''}
                </Box>
            );
        },
    },


    {
        id: 10,
        title: 'Kỳ năm',
        key: 'yearly_period_id',
        minWidth: 120,
        align: 'center',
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
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date, 'DD/MM/YYYY HH:mm') : ''}</>;
        },
    },
];