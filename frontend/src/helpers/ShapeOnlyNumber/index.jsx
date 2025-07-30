// import './styles.css';
import React, { useCallback, useState } from 'react';
import { PieChart, Pie, Sector } from 'recharts';

const data = [
    { name: 'Không có việc', value: 1 ,fill: '#F5F5F5' },
];

const RenderActiveShape = (props) => {
    const RADIAN = Math.PI / 180;
    const {
        cx,
        cy,
        midAngle,
        innerRadius,
        outerRadius,
        startAngle,
        endAngle,
        fill,
        payload,
        percent,
        value,
        lineText,
        total
    } = props;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 30) * cos;
    const my = cy + (outerRadius + 30) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    return (
        <g>
            <text x={cx} y={cy} dy={8} fontSize={24} textAnchor="middle" fill='#000000'>
                {total}
            </text>
            <Sector
                cx={cx}
                cy={cy}
                innerRadius={innerRadius}
                outerRadius={outerRadius}
                startAngle={startAngle}
                endAngle={endAngle}
                fill={fill}
            />
        </g>
    );
};

export default function ShapeOnlyNumber(props) {
    const {dataChart,total} = props;
    const [activeIndex, setActiveIndex] = useState(0);
    const onPieEnter = useCallback(
        (_, index) => {
            setActiveIndex(index);
        },
        [setActiveIndex]
    );

    return (
        <PieChart width={90} height={90}>
            <Pie
                activeIndex={activeIndex}
                activeShape={(val)=>(
                    <RenderActiveShape
                        total={total}
                        {...val}
                    />
                )}
                data={dataChart && total >0 ? dataChart : data
                    // && dataChart[0]?.value>0
                    // && dataChart[1]?.value>0? dataChart : data
                }
                cx={40}
                cy={40}
                innerRadius={28}
                outerRadius={35}
                fill="#8884d8"
                dataKey="value"
                onMouseEnter={onPieEnter}
            />
        </PieChart>
    );
}
