import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';
import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { exportExcelTarget, getCloneTarget, getDetailTargetAction } from '@services/actions/targetList';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export const columns = (clickDeleteButton, targetList) => [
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
                history.push({
                    pathname: `${PATH_ROUTE.createTarget}/${event.id}`,
                    state: {
                        componentType: COMPONENT_TYPE.EDIT,
                    },
                });
            };

            const handleDeleteTarget = (event) => {
                clickDeleteButton(event.id);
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

            return (
                <>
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

                        <ButtonIcon
                            iconSvg={icons?.iconDuplicate}
                            titleTooltip='Sao chép'
                            onClick={() => handleCloneTarget(row)}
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
        title: 'Tên mục tiêu',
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
        id: 3,
        title: 'Mã tờ trình',
        key: 'request_id',
        minWidth: 125,
        isSortable: false,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.request_id?.name ? row?.request_id?.name : ''}
                </Box>
            );
        },
    },

    {
        id: 4,
        title: 'Mã version',
        key: 'version',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            const handleChange = (id) => {
                // Coding
            };
            return (
                <Box onClick={() => handleChange(row.id)} style={{ color: '#005FAF' }}>
                    {row?.version ? row.version : ''}
                </Box>
            );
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
            return <BoxStatus status={row?.state} />;
        },
    },

    {
        id: 6,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 295,
        align: 'left',
        isSortable: false,
        render: (row) => {
            return (
                <>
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
                </>
            );
        },
    },

    {
        id: 7,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date, 'MM/DD/YYYY hh:mm A') : ''}</>;
        },
    },
];