import React from 'react';
import { Pie } from '@ant-design/plots';
import { Box, Typography, Divider } from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import { makeStyles } from '@material-ui/styles';

const useStyles = makeStyles(() => ({
    wrapper: {
        '& div': {
            height: '100% !important',
            maxHeight: 250,
            minHeight: 250,
        },
    },
}));

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

const PieChart = props => {
    const { data } = props;

    const { t } = useTranslation();
    const sumRecords = data.reduce((sum, d) => sum + d.value, 0);

    const classes = useStyles();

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
            type: 'outer',
            labelHeight: 40,
            content: (d) => `${d.value}`,
            style: {
                fontSize: 14,
                fill: '#151515',
                fontWeight: 500,
            },
        },
        legend: false,
        statistic: {
            title: false,
            content: {
                style: {
                    fontSize: generateClamp(32),
                    fontWeight: 600,
                    fill: '#000000',
                },
                content: sumRecords.toString(),
            },
        },
        tooltip: false,
    };

    return (
        sumRecords > 0 ?
            (
                <>
                    <Box className={classes.wrapper}>
                        <Pie {...config} />
                    </Box>

                    <Box height={50}></Box>

                    {/* Custom Legend */}
                    <Box display="flex" alignItems="center" justifyContent="center" mt={2}>
                        {/* Đúng hạn */}
                        <Box display="flex" alignItems="center" mr={2}>
                            <Box
                                style={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: '#005FAF',
                                    marginRight: 8,
                                }}
                            />
                            <Typography style={{ fontSize: 14, fontWeight: 400, color: '#000' }}>
                                Đúng hạn ({data.find(d => d.type === 'in_deadline')?.value || 0})
                            </Typography>
                        </Box>

                        {/* Divider */}
                        <Divider orientation="vertical" flexItem style={{ margin: '0 16px' }} />

                        {/* Quá hạn */}
                        <Box display="flex" alignItems="center" ml={2}>
                            <Box
                                style={{
                                    width: 12,
                                    height: 12,
                                    borderRadius: '50%',
                                    backgroundColor: '#FFB8B8',
                                    marginRight: 8,
                                }}
                            />
                            <Typography style={{ fontSize: 14, fontWeight: 400, color: '#000' }}>
                                Quá hạn ({data.find(d => d.type === 'over_deadline')?.value || 0})
                            </Typography>
                        </Box>
                    </Box>
                </>
            )
            :
            (
                <Box height='100%' display='flex' justifyContent='center' alignItems='center'>
                    <Typography>{t('khong_co_du_lieu')}</Typography>
                </Box>
            )
    );
};

export default React.memo(PieChart);
