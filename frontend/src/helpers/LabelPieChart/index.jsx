import React, { useCallback, useState } from 'react';
import { PieChart, Pie, Cell } from 'recharts';

const data = [
    { name: 'Quan trọng', value: 400 ,fill:'#4A90E2' },
    { name: 'Khẩn cấp', value: 300 ,fill:'#FF0000'},
    { name: 'Bình thường', value: 300 ,fill:'#C4C4C4'},
];
let renderLabel = function(entry) {
    return `${entry.name} ${entry.value}`;
};
export default function LabelPieChart() {
    return (
        <PieChart width={window.innerWidth < 1270 ? 250 :340} height={window.innerWidth < 1270 ? 150 :250}>
            <Pie
                dataKey="value"
                isAnimationActive={true}
                data={data}
                cx={ window.innerWidth < 1270 ? 120 :'50%'}
                cy={ window.innerWidth < 1270 ? 80 :'50%'}
                outerRadius={window.innerWidth < 1270 ? 20 :70}
                fill="#8884d8"
                label={renderLabel}
            />
        </PieChart>
    );
}
