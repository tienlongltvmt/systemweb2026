import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { getDeadlineStatus, showTypeWork } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, Typography } from '@material-ui/core';
import ImpactComponent from '@newCommon/ImpactComponent';
import { cloneWork } from '@services/actions/work';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import TruncatedTooltipText from './TruncatedTooltipText';

export const getColumns = (t, natureOptions) =>
    [
        {
            id: 1,
            title: '',
            key: 'copy',
            minWidth: 70,
            isClickRow:false,
            render: (row) => {
                let history = useHistory();
                const dispatch = useDispatch()
                const handleCloneWork = (event) => {
                    const request_id = event?.id;
                    dispatch(cloneWork({ request_id }));
                    const type = _.get(event, 'type', '');
                    const { code = type } = type;
                    code === 'task' && history.push({ pathname: PATH_ROUTE.createBusiness, state: { id: request_id } });
                    code === 'cms' && history.push({ pathname: PATH_ROUTE.newCreateProfile, state: { id: request_id } });
                    code === 'service_desk' && history.push(PATH_ROUTE.createServices);
                };
                return (
                    <>
                        <ButtonIcon iconSvg={icons?.iconDuplicate} titleTooltip="Sao chép" onClick={() => handleCloneWork(row)} />
                    </>

                );
            },
        },
        // {
        //     id: 2,
        //     title: 'uu_tien',
        //     key: 'is_priority',
        //     isClickRow:false,
        //     minWidth: 85,
        //     render: (row) => {
        //         return (
        //             <PrioritizedComponent {...row}/>
        //         );
        //     },
        // },
        {
            id: 3,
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
            id: 4,
            title:  'Hình thức',
            key: 'type',
            minWidth: 70,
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
            title: 'loai_cong_viec',
            key: 'category_id',
            minWidth: 200,
            type: 'object',
            isSortable: true,
        },
        // {
        //     id: 7,
        //     title: 'muc_do',
        //     key: 'default_urgency',
        //     minWidth: 150,
        //     isSortable: true,
        //     render: (row) => {
        //         const objUrgency = showIconUrgency(row?.default_urgency?.code);
        //         return (
        //             <>
        //                 <img src={icons[objUrgency?.icon]}></img>
        //             </>
        //         );
        //     },
        // },
        {
            id: 8,
            title: 'phan_loai_thong_tin',
            key: 'default_impact',
            minWidth: 200,
            isSortable: true,
            align: 'center',
            styleHead: { textAlign: 'center' },
            render: (row) => {
                const { default_impact = {} } = row;
                const impact_id = default_impact?.code || default_impact;
                return (
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ImpactComponent type={impact_id} isShowPasswordArea={false} />
                    </Box>
                );
            },
        },
        {
            id: 9,
            title: 'so_cong_viec_da_xu_ly',
            key: 'rate_done_request',
            minWidth: 120,
            render: (row) => {
                return (
                    <Box align="center" style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.request_count ? `${row?.request_done_count}/${row?.request_count}` : ''}
                    </Box>
                );
            },
        },
        {
            id: 10,
            title: 'tinh_chat',
            key: 'current_task_type',
            minWidth: 100,
            styleHead: { textAlign: 'center' },
            render: (row) => {
                const label = natureOptions.find(opt => opt.key === row?.current_task_type)?.label || '';
                return (
                    <Box align="center" style={{ fontSize: 14, fontWeight: 500 }}>
                        {t(label)}
                    </Box>
                );
            },
        },
        {
            id: 11,
            title: 'don_vi_yeu_cau',
            key: 'author_department',
            minWidth: 250,
            render: (row) => {
                const departmentName = row?.author_department?.name || '';
                return (
                    <TruncatedTooltipText fullText={departmentName} maxLine={3}>
                        <Typography component="span" style={{ color: '#151515' }}>
                            {departmentName}
                        </Typography>
                    </TruncatedTooltipText>
                );
            },
        },
        {
            id: 12,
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
            id: 13,
            title: 'Định mức thời hạn',
            key: 'bas_limit_time',
            minWidth: 110,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {(['task','service_desk'].includes(row?.display_type) && row?.counter_unit?.id === 0)
                            ? '0h00'
                            : (row?.bas_limit_time || '')}
                    </Box>
                );

            },
        },
        {
            id: 14,
            title: 'tien_do',
            key: 'progress',
            styleHead: { textAlign:'center' },
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500, textAlign: 'center' }}>
                        {getDeadlineStatus(row?.deadline_date, true)}
                    </Box>
                );
            },
        },
        {
            id: 15,
            title: 'don_vi_thuc_hien',
            key: 'assign_department',
            minWidth: 250,
            render: (row) => {
                const departmentName = row?.assign_department?.name || '';
                return (
                    <TruncatedTooltipText fullText={departmentName} maxLine={3}>
                        <Typography component="span" style={{ color: '#151515' }}>
                            {departmentName}
                        </Typography>
                    </TruncatedTooltipText>
                );
            },
        },
        {
            id: 16,
            title: 'du_an',
            key: 'project_id',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.project_id?.name || ''}
                    </Box>
                );
            },
        },
        {
            id: 17,
            title: 'ngay_xu_li',
            key: 'date_modified',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.date_modified ? convertDateStringToLocal(row?.date_modified) : ''}
                    </Box>
                );
            },
        },
        {
            id: 18,
            title: 'nguoi_tao',
            key: 'create_uid',
            minWidth: 250,
            isSortable: true,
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
            id: 19,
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
        {
            id: 20,
            title: 'trang_thai',
            key: 'state',
            minWidth: 180,
            isSortable: true,
            align: 'center',
            styleHead: { textAlign: 'center' },
            render: (row) => {
                return (
                    <>
                        {row?.state?.code && (
                            <Box style={{ textAlign:'center' }}>
                                <Box
                                    style={{
                                        display: 'inline-block',
                                        padding: 12,
                                        borderRadius: 8,
                                        fontSize: 14,
                                        fontWeight: 400,
                                        color: row?.state?.light_mode?.label_color,
                                        backgroundColor: row?.state?.light_mode?.bg_color,
                                        textAlign: 'center',
                                        minWidth: '100px',
                                    }}
                                >
                                    {row?.state?.name}
                                </Box>
                            </Box>
                        )}
                    </>
                );
            },
        },
        {
            id: 21,
            title: 'nguoi_thuc_hien',
            key: 'user_id',
            minWidth: 250,
            isSortable: true,
            render: (row) => {
                return (
                    <>
                    {
                      row?.children?.length > 0 ?
                        ''
                      :
                        <TableCellIcon
                            hiddenTooltip={true}
                            isAvatarCell
                            contentCell={row.user_id.name}
                            iconCell={row.user_id.avatar ? getAvatarUrl(row.user_id) : null}
                        />
                    }
                    </>
                );
            },
        },
    ];
