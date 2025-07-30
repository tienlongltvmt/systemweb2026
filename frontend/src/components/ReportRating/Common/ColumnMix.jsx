import React, { useState } from 'react';
import { Mix } from '@ant-design/plots';
import { useTranslation } from 'react-i18next';

const ColumnChartMix = (props) => {
    const { data, scale = 1 } = props;
    const { t } = useTranslation();

    const config = {
        appendPadding: 8,
        data,
        plots: [
            {
                type: 'column',
                top: true,
                options: {
                    xField: 'xField',
                    yField: 'value',
                    isGroup: true,
                    seriesField: 'type',
                    color: ['#007FFF', '#1954C5', '#74A4FF'],
                    columnWidthRatio:
                        data?.length > 3
                            ? scale === 0.5
                                ? 0.3
                                : 0.2
                            : scale === 0.5
                            ? 0.15
                            : 0.08,
                    legend: {
                        layout: 'horizontal',
                        position: 'bottom',
                        offsetX: scale == 0.5 ? -50 : 0,
                        marker: (name, index, item) => {
                            return {
                                symbol: 'circle',
                            };
                        },
                    },
                    xAxis: {
                        label: {
                            style: {
                                width: 100,
                                fontFamily: 'Roboto',
                                fontSize: 12,
                                fontWeight: 500,
                                fill: '#000000',
                            },
                        },
                    },
                },
            },
            {
                type: 'line',
                top: true,
                options: {
                    xField: 'xField',
                    yField: 'average',
                    scrollbar: {
                        categorySize: 105,
                    },
                    seriesField: 'averageType',
                    point: {
                        size: 3,
                        shape: 'point',
                        style: {
                            fill: 'white',
                            stroke: '#FD4848',
                            lineWidth: 2,
                        },
                    },
                    yAxis: {
                        min: 0,
                        max: data?.length > 0 ? 5 : 0,
                        label: {
                            formatter: (name) => null,
                        },
                    },
                    meta: {
                        xField: {
                            sync: 'xField',
                        },
                        average: {
                            formatter: (v) => v,
                        },
                    },
                    tooltip: {
                        formatter: (event) => {
                            return {
                                name: t(event?.type) || t('trung_binh'),
                                value: event?.value || event?.average || 0,
                            };
                        },
                    },
                    color: '#FD4848',
                    legend: {
                        layout: 'horizontal',
                        position: 'bottom',
                        maxHeight: -20,
                        maxWidth: scale === 0.5 ? -230 : -290,
                        flipPage: false,
                        offsetY: -28,
                    },
                    xAxis: {
                        label: {
                            style: {
                                width: 100,
                                fontFamily: 'Roboto',
                                fontSize: 12,
                                fontWeight: 500,
                                fill: '#000000',
                            },
                        },
                    },
                },
            },
        ],
    };

    return <Mix height="inherit" {...config} />;
};

export default React.memo(ColumnChartMix);
