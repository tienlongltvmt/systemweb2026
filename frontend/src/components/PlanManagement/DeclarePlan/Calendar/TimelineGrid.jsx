import React from 'react';
import { Box, Typography } from '@material-ui/core';
import dayjs from 'dayjs';
import { makeStyles } from '@material-ui/core/styles';

const useStyles = makeStyles(() => ({
    headerRow: {
        display: 'grid',
        gridAutoFlow: 'column',
        borderBottom: '1px solid #eee',
        alignItems: 'center',
        height: 56,
    },
    dayCell: {
        padding: '6px 8px',
        fontSize: 12,
        textAlign: 'center',
        color: '#6e767d',
    },
    taskRow: {
        display: 'block',
        height: 56,
        borderBottom: '1px solid #f0f3f6',
        padding: '8px 0',
    },
}));

// Helpers
const flattenTasks = (groups) => {
    return groups.flatMap((g) =>
        (g.children || [g]).flatMap((s) =>
            (s.tasks || []).map((t) => ({ ...t, group: s.name || g.name }))
        )
    );
};

export default function TimelineGrid({
    groups,
    startDate = '2025-09-01',
    days = 23,
    columnWidth = 40,
}) {
    const classes = useStyles();
    const start = dayjs(startDate);
    const daysArr = Array.from({ length: days }).map((_, i) => start.add(i, 'day'));
    const tasks = flattenTasks(groups);

    return (
        <Box>
            {/* Header */}
            <Box style={{ overflow: 'hidden' }}>
                <Box display='flex' justifyContent='space-between' alignItems='center' p={1}>
                    <Typography variant='h6'>
                        Tháng {start.format('M')}, {start.format('YYYY')}
                    </Typography>
                    <Box>
                        <Box component='span' style={{ marginRight: 12, color: '#6e767d' }}>
                            Hiển thị
                        </Box>
                        <Box component='span' style={{ color: '#6e767d' }}>
                            Theo tuần ▾
                        </Box>
                    </Box>
                </Box>

                <Box
                    className={classes.headerRow}
                    style={{ gridTemplateColumns: `repeat(${days}, ${columnWidth}px)` }}
                >
                    {daysArr.map((d) => (
                        <div key={d.format('DD')} className={classes.dayCell}>
                            {d.format('DD')}
                        </div>
                    ))}
                </Box>
            </Box>

            {/* Body */}
            <Box
                position='relative'
                minHeight={Math.max(200, tasks.length * 56)}
                style={{ background: '#fff' }}
            >
                {tasks.map((t, idx) => {
                    const y = idx * 56;
                    const startOffset = Math.max(0, dayjs(t.startDate).diff(start, 'day'));
                    const width = Math.max(1, dayjs(t.endDate).diff(dayjs(t.startDate), 'day') + 1);
                    const left = startOffset * columnWidth;
                    const w = width * columnWidth - 8;

                    return (
                        <Box
                            key={t.id}
                            style={{
                                position: 'absolute',
                                left: left + 8,
                                top: y + 8,
                                width: Math.max(40, w),
                                height: 40,
                            }}
                        >
                            <Box
                                style={{
                                    background: '#63a0ff',
                                    borderRadius: 6,
                                    height: '100%',
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '0 8px',
                                    color: '#fff',
                                    fontSize: 13,
                                }}
                            >
                                <span
                                    style={{
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    }}
                                >
                                    {t.title}
                                </span>
                            </Box>
                            {/* assignee chip */}
                            <Box style={{ marginTop: 4, color: '#6e767d', fontSize: 12 }}>
                                {t.assignee}
                            </Box>
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}
