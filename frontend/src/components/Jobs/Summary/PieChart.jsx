import React from 'react';
import { Pie } from '@ant-design/plots';
import { Box, Typography } from '@material-ui/core';
import { useTranslation } from 'react-i18next';

const PieChart = props => {
    const { data } = props;

    const { t } = useTranslation();
    const sumRecords = data.reduce((sum, d) => sum + d.value, 0);

    const config = {
        data,
        angleField: 'value',
        colorField: 'type',
        radius: 1,
        innerRadius: 0.7,
        color: ({ type }) => {
            return type === 'in_deadline' ? '#005FAF' : '#FFB8B8';
        },
        label: {
            type: 'spider',
            labelHeight: 28,
            content: '{value}',
            style: {
                fontSize: 14,
                color: '#151515',
                fontWeight: 500
            },
        },
        legend: {
            position: 'bottom',
            itemSpacing: 40,
            itemName: {
                style: {
                    fontSize: 14,
                    fill: '#000000',
                    fontWeight: 400,
                },
                formatter: (name) => {
                    const d =
                        data.find(x => x.type === name) ||
                        data.find(x => x.label === name) ||
                        data.find(x => x.name === name);

                    const value = d ? d.value : 0;

                    if (name === 'in_deadline' || (d && d.type === 'in_deadline')) {
                        return `Đúng hạn (${value})`;
                    }
                    if (name === 'over_deadline' || (d && d.type === 'over_deadline')) {
                        return `Quá hạn (${value})`;
                    }
                    return `${name} (${value})`;
                },
            },
        },
        statistic: {
            title: false,
            content: {
                style: {
                    fontSize: '32px',
                    fontWeight: 'bold',
                },
                content: sumRecords.toString(),
            },
        },
        tooltip: false,
    };

    return (
        sumRecords > 0 ?
            <Pie {...config} /> :
            <Box height='100%' display='flex' justifyContent='center' alignItems='center'>
                <Typography>{t('khong_co_du_lieu')}</Typography>
            </Box>
    );
};

export default React.memo(PieChart);
