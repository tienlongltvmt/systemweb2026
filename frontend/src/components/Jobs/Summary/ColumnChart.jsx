import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Column, G2 } from '@ant-design/plots';
import { Box, Typography } from '@material-ui/core';

const ColumnChart = props => {
    const { data = [] } = props;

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
        color: ['#007FFF', '#1954C5', '#F29D41', '#3E85F7', '#3A845D', '#E12A00', '#F09480'],
        xField: 'xField',
        yField: 'value',
        seriesField: 'type',
        isStack: true,
        maxColumnWidth: 30,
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
                rotate: -0.5,
                style: {
                    width: 100,
                    textAlign: 'right'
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
