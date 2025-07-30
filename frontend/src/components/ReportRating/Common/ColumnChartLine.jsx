import React, { useState } from 'react';
import { DualAxes } from '@ant-design/plots';
import { useTranslation } from 'react-i18next';

const ColumnChartLine = (props) => {
    const { data } = props;
    const { t } = useTranslation();
    const arrayPoint = data.map((item) => {
        return {
            type: 'dataMarker',
            top: true,
            position: [item.xField, item.average],
            line: { length: 0 },
            point: {
                style: {
                    stroke: '#f5222d',
                },
            },
        };
    });

    const config = {
        data: [data, data],
        xField: 'xField',
        yField: ['value', 'average'],
        yAxis: {
            average: {
                min: 0,
                max: 5,
                label: {
                    formatter: (name) => null,
                },
            },
        },
        geometryOptions: [
            {
                geometry: 'column',
                isGroup: true,
                seriesField: 'type',
                columnWidthRatio: data?.length > 3 ? 0.2 : 0.1,
                marginRatio: 0.01,
                color: ['#007FFF', '#1954C5', '#74A4FF'],
                legend: {
                    marker: (name, index, item) => {
                        return {
                            symbol: 'circle',
                        };
                    },
                },
            },
            {
                geometry: 'line',
                color: '#FD4848',
                smooth: true,
            },
        ],
        legend: {
            layout: 'horizontal',
            position: 'bottom',
            itemName: {
                formatter: (name) => (name === 'average' ? t('trung_binh') : t(name)),
            },
            // marker: (name, index, item) => {
            //   return {
            //       symbol: 'circle',
            //   };
            // },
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
        annotations: {
            average: arrayPoint,
        },
        limitInPlot: false,
        slider: {
            // start: 0,
            // end: 0.7,
        },
        meta: {
            xField: {
                sync: true,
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
    };

    return <DualAxes height="inherit" {...config} />;
};

export default React.memo(ColumnChartLine);
