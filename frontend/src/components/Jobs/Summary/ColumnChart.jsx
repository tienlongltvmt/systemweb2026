import React, { useState } from 'react';
import ReactDOM from 'react-dom';
import { Column, G2 } from '@ant-design/plots';
import { Box, Typography } from '@material-ui/core';

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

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
            categorySize: generateClamp(45)
        },
    };

    return (
        <Column height='inherit' {...config} />
    )
};

export default React.memo(ColumnChart);
