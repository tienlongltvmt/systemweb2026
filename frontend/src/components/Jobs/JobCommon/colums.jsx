import { getDeadlineStatus, showIconImpact, showTypeWork } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, Typography } from '@material-ui/core';
import { cloneWork } from '@services/actions/work';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import PrioritizedComponent from '@commons/PrioritzedComponent';
import * as _ from 'lodash';
import TruncatedTooltipText from '@components/Jobs/JobLookup/TruncatedTooltipText';

export const columns =
    [
        {
            id: 1,
            title: '',
            key: 'copy',
            minWidth: 70,
            isClickRow:false,
            render: (row) => {
                let history = useHistory();
                const dispatch = useDispatch();
                const handleCloneWork =(event)=>{
                    const request_id = event?.id;
                    dispatch(cloneWork({request_id}));
                    const type = _.get(event, 'type', '');
                    const {code = type} = type;
                    code === 'task' && history.push({pathname:PATH_ROUTE.createBusiness,state:{id:request_id}});
                    code === 'cms' && history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id:request_id}});
                    code === 'service_desk' && history.push(PATH_ROUTE.createServices);
                };
                return (
                    <>
                        <ButtonIcon iconSvg={icons?.iconDuplicate} titleTooltip="Sao chép" onClick={() => handleCloneWork(row)} />
                    </>
                );
            },
        },
        {
            id: 2,
            title: 'uu_tien',
            key: 'is_priority',
            isClickRow:false,
            minWidth: 85,
            render: (row) => {
                return (
                    <PrioritizedComponent {...row}/>
                );
            },
        },
        {
            id: 3,
            title: 'Hình thức',
            key: 'type',
            minWidth: 70,
            isSortable: true,
            render: (row) => {
                const { display_type, type } = row;
                const typeWorkObj = showTypeWork(display_type ? display_type : '');
                return (
                    <div>
                        <TableCellIcon isTypeWorkCell contentCell={typeWorkObj.label} iconCell={typeWorkObj?.icon} />
                    </div>
                );
            },
        },
        {
            id: 4,
            title: 'ma_ho_so_cong_viec',
            key: 'name',
            minWidth: 200,
            isSortable: true,
            render: (row) => {
                return <Box style={{ color: '#005FAF', fontSize: 14, fontWeight: 500 }}>
                    {row?.name ? row.name : ''}
                </Box>;
            },
        },
        {
            id: 5,
            title: 'tieu_de',
            key: 'name_request',
            minWidth: 250,
            isSortable: true,
            render: (row) => {
                const deadlineText = getDeadlineStatus(row?.deadline_date, false);
                const nameRequest = row?.name_request || '';
                const fullText = `${deadlineText}${nameRequest}`;

                return (
                    <TruncatedTooltipText fullText={fullText} maxLine={3}>
                        <Typography component="span" style={{ color: '#EE0000' }}>
                            {deadlineText}
                        </Typography>
                        <Typography component="span" style={{ color: '#151515' }}>
                            {nameRequest}
                        </Typography>
                    </TruncatedTooltipText>
                );
            },
        },
        {
            id: 6,
            title: 'phan_loai_thong_tin',
            key: 'default_impact',
            minWidth: 200,
            isSortable: true,
            render: (row) => {
                const objImpact = showIconImpact(row?.default_impact?.code);
                return (
                    <>
                        <img src={icons[objImpact?.icon]}></img>
                    </>
                );
            },
        },
        {
            id: 7,
            title: 'deadline',
            key: 'deadline_date',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}
                    </Box>
                );
            },
        },
        {
            id: 8,
            title: 'trang_thai',
            key: 'state',
            minWidth: 230,
            isSortable: true,
            render: (row) => {
                return (
                    <>
                        <img src={icons[row?.state?.code]}></img>
                    </>
                );
            },
        },
        {
            id: 9,
            title: 'don_vi_thuc_hien',
            key: 'assign_department',
            minWidth: 250,
            type: 'object',
        },
        {
            id: 10,
            title: 'nguoi_thuc_hien',
            key: 'user_id',
            minWidth: 250,
            render: (row) => {
                return (
                    <>
                        <TableCellIcon
                            hiddenTooltip={true}
                            isAvatarCell
                            contentCell={row.user_id.name}
                            iconCell={row.user_id.avatar ? getAvatarUrl(row.user_id) : null}
                        />
                    </>
                );
            },
        },
        {
            id: 11,
            title: 'nguoi_tao',
            key: 'create_uid',
            minWidth: 250,
            render: (row) => {
                return (
                    <>
                        <TableCellIcon
                            hiddenTooltip={true}
                            isAvatarCell
                            contentCell={row.create_uid.name}
                            iconCell={row.create_uid.avatar ? getAvatarUrl(row.create_uid) : null}
                        />
                    </>
                );
            },
        },
        {
            id: 12,
            title: 'ngay_tao',
            key: 'create_date',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}
                    </Box>
                );
            },
        },
    ];