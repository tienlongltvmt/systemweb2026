import React, { useState } from 'react';
import { Column, G2 } from '@ant-design/plots';

const ColumnChart = props => {
    const { data, scale = 1 } = props;

    G2.registerInteraction('element-link', {
        start: [
            {
                trigger: 'interval:mouseenter',
                action: 'element-link-by-color:link',
            },
        ],
        end: [
            {
                trigger: 'interval:mouseleave',
                action: 'element-link-by-color:unlink',
            },
        ],
    });
    const config = {
        data,
        color: ['#007FFF', '#1954C5', '#4C8BFF'],
        xField: 'xField',
        yField: 'value',
        seriesField: 'type',
        isGroup: true,
        columnWidthRatio: data?.length === 3 ? 0.1 : undefined,
        dodgePadding: data?.length > 3 ? 0 : undefined,
        //minColumnWidth: 29,
        maxColumnWidth: data?.length > 3 ? 30 : undefined,
        // interactions: [
        //     {
        //         type: 'element-highlight-by-color',
        //     },
        //     {
        //         type: 'element-link',
        //     },
        // ],
        legend: {
            layout: 'horizontal',
            position: 'bottom',
            marker: (name, index, item) => {
                return {
                    symbol: 'circle',
                };
            },
        },
        xAxis: {
            label: {
                // rotate: -0.5,
                style: {
                    width: 100,
                    fontFamily: 'Roboto',
                    fontSize: 12,
                    fontWeight: 500,
                    fill: '#000000'
                }
            }
        },
        scrollbar: {
            categorySize: 45
        },
    };

    return (
        <Column height='inherit' {...config} />
    )
};

export default React.memo(ColumnChart);
