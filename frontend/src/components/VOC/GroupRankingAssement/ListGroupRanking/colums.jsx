import { Box } from '@material-ui/core';
import React from "react";

export const columns =
    [
        {
            id: 1,
            title: 'Kỳ đánh giá',
            key: 'periodAssessment',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box>{row?.period_id ? row?.period_id.name : ''}</Box>
                );
            },
        },
        {
            id: 2,
            title: 'Nhóm xếp hạng',
            key: 'groupRanking',
            minWidth: 250,
            render: (row) => {
                return (
                    <Box>{row?.ranking_group_id ? row?.ranking_group_id?.name : ''}</Box>
                );
            },
        },
    ];