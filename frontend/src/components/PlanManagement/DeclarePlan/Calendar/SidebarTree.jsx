import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import { List, ListItem, ListItemText, Collapse, IconButton } from '@material-ui/core';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import FolderOpenIcon from '@material-ui/icons/FolderOpen';

const useStyles = makeStyles((theme) => ({
    root: {
        padding: theme.spacing(1),
    },
    groupHeader: {
        background: '#f5f7fa',
        marginBottom: 8,
        borderRadius: 6,
    },
    taskLine: {
        paddingLeft: theme.spacing(4),
        paddingTop: 8,
        paddingBottom: 8,
        borderRadius: 4,
        display: 'flex',
        flexDirection: 'column',
    },
    code: { color: '#1976d2', fontSize: 13 },
    title: { color: '#6e767d', fontSize: 13 },
}));

export const dataMocks = [
    {
        id: 'grp-1',
        name: 'Quản lý Hoạt động CNTT TD',
        children: [
            {
                id: 'grp-1-1',
                name: 'Golive hệ sinh thái SUPPER APP EWH',
                tasks: [
                    {
                        id: 'task-001',
                        code: 'HS.25.10.20.005',
                        title: 'Triển khai giai đoạn 1 của dự án',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-01',
                        endDate: '2025-09-23',
                    },
                    {
                        id: 'task-002',
                        code: 'HS.25.10.20.003',
                        title: 'Hồ sơ mời thầu Supper APP',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-01',
                        endDate: '2025-09-16',
                    },
                    {
                        id: 'task-003',
                        code: 'HS.25.10.20.004',
                        title: 'Phỏng vấn các vị trí còn thiếu',
                        assignee: 'Nguyễn Văn A',
                        startDate: '2025-09-08',
                        endDate: '2025-09-18',
                    },
                ],
            },
        ],
    },
    {
        id: 'grp-2',
        name: 'Đảm bảo vận hành hệ thống CNTT',
        children: [
            {
                id: 'grp-2-1',
                name: 'Hồ sơ mở thầu SUPPER APP',
                tasks: [
                    {
                        id: 'task-004',
                        code: 'HS.25.10.20.010',
                        title: 'Hồ sơ mở thầu',
                        assignee: 'Nguyễn Văn B',
                        startDate: '2025-09-18',
                        endDate: '2025-09-21',
                    },
                ],
            },
        ],
    },
    { id: 'grp-3', name: 'Quản lý Triển khai CNTT', children: [] },
    { id: 'grp-4', name: 'Quản lý Vận hành CNTT', children: [] },
    { id: 'grp-5', name: 'Quản lý Ngoại lệ CNTT', children: [] },
];

export default function SidebarTree({ data }) {
    const classes = useStyles();
    const [openMap, setOpenMap] = React.useState({});

    const toggle = (id) => setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));

    return (
        <List className={classes.root}>
            <div style={{ padding: 12 }}>
                <div style={{ marginBottom: 12 }}>
                    <input
                        placeholder='Từ khóa tìm kiếm'
                        style={{
                            width: '100%',
                            padding: 8,
                            borderRadius: 8,
                            border: '1px solid #e6e9ee',
                        }}
                    />
                </div>
            </div>

            {dataMocks.map((group) => (
                <div key={group.id} style={{ padding: '0 12px 12px 12px' }}>
                    <ListItem
                        button
                        className={classes.groupHeader}
                        onClick={() => toggle(group.id)}
                    >
                        <FolderOpenIcon style={{ marginRight: 8 }} />
                        <ListItemText primary={group.name} />
                        <IconButton size='small'>
                            <ExpandMoreIcon
                                style={{
                                    transform: openMap[group.id] ? 'rotate(180deg)' : 'rotate(0)',
                                    transition: '0.2s',
                                }}
                            />
                        </IconButton>
                    </ListItem>

                    <Collapse in={openMap[group.id]} timeout='auto' unmountOnExit>
                        {(group.children || []).map((sub) => (
                            <div key={sub.id} className={classes.taskLine}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div
                                        style={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: 6,
                                            border: '2px solid #c6def8',
                                        }}
                                    />
                                    <div className={classes.code}>
                                        {sub?.tasks?.length > 0 && sub.tasks[0] ? sub.tasks[0].code : sub.name}
                                    </div>
                                </div>
                                <div style={{ marginLeft: 20, marginTop: 6 }}>
                                    {sub?.tasks?.length > 0 &&
                                        sub.tasks.map((t) => (
                                            <div key={t.id} style={{ marginBottom: 8 }}>
                                                <div style={{ fontSize: 13, color: '#1976d2' }}>
                                                    {t.code}
                                                </div>
                                                <div style={{ fontSize: 13, color: '#6e767d' }}>
                                                    {t.title}
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ))}
                    </Collapse>
                </div>
            ))}
        </List>
    );
}
