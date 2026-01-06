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
        {
            id: 4,
            title:  'Hình thức',
            key: 'type',
            minWidth: 110,
            align: 'center',
            render: (row) => {
                const { display_type, type } = row;
                const typeWorkObj = showTypeWork(display_type ? display_type : '');
                return (
                    <Box textAlign={'center'}>
                        <TableCellIcon isTypeWorkCell contentCell={typeWorkObj.label} iconCell={typeWorkObj?.icon} />
                    </Box>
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
            title: 'Mã cv/ tờ trình',
            key: 'name',
            minWidth: 160,
            isSortable: true,
            render: (row) => {
                return <Box style={{ color: '#005FAF', fontSize: 14, fontWeight: 500 }}>
                    {row?.name ? row.name : ''}
                </Box>;
            },
        },
       
        {
            id: 5,
            title: 'Tiêu đề',
            key: 'name_request',
            minWidth: 250,
            isSortable: true,
            render: (row) => {
                const deadlineText = getDeadlineStatus(row?.deadline_date, false);
                const nameRequest = row?.name_request || '';
                const fullText = `${deadlineText}${nameRequest}`;

                return (
                    <TruncatedTooltipText fullText={fullText} maxLine={2} title={fullText}>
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
            id: 11,
            title: 'Đơn vị yêu cầu',
            key: 'author_department',
            minWidth: 200,
            render: (row) => {
                const departmentName = row?.author_department?.name || '';
                return (
                    <TruncatedTooltipText fullText={departmentName} maxLine={2}>
                        <Typography component="span" style={{ color: '#151515' }}>
                            {departmentName}
                        </Typography>
                    </TruncatedTooltipText>
                );
            },
        },
        {
            id: 20,
            title: 'Trạng thái',
            key: 'state',
            minWidth: 160,
            isSortable: true,
            align: 'center',
            styleHead: { textAlign: 'center' },
            render: (row) => {
                return (
                    <>
                        {row?.state?.code && (
                            <Box
                                style={{
                                    display: 'inline-block',
                                    padding: 8,
                                    borderRadius: 8,
                                    fontSize: 14,
                                    fontWeight: 400,
                                    color: row?.state?.light_mode?.label_color,
                                    backgroundColor: row?.state?.light_mode?.bg_color,
                                    textAlign: 'center',
                                    width: '100%',
                                }}
                            >
                                {row?.state?.name}
                            </Box>
                        )}
                    </>
                );
            },
        },

        {
            id: 16,
            title: 'Tiến độ công việc (%)',
            key: 'request_progress',
            minWidth: 200,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.request_progress || 0}
                    </Box>
                );
            },
        },

        {
            id: 21,
            title: 'Người thực hiện',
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

        {
            id: 6,
            title: 'Loại công việc',
            key: 'category_id',
            minWidth: 200,
            type: 'object',
            isSortable: true,
        },
        {
            id: 15,
            title: 'Đơn vị thực hiện',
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
            id: 18,
            title: 'Người yêu cầu',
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
            title: 'Phân loại thông tin',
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
            title: 'CV đã xử lý',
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
            title: 'Tính chất',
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
            id: 12,
            title: 'Deadline',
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
            title: 'Tiến độ',
            key: 'progress',
            minWidth: 120,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {getDeadlineStatus(row?.deadline_date, true)}
                    </Box>
                );
            },
        },
        
        {
            id: 16,
            title: 'Dự án',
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
            title: 'Ngày xử lý',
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
            id: 19,
            title: 'Ngày tạo',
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
