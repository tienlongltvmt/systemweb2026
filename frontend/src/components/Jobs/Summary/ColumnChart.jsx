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
        color: ['#A60000', '#EE0000', '#00CD66', '#005FAF', '#006FEE', '#E0E0E0', '#EAEBEE'],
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
        legend: false,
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
