import { Typography } from '@material-ui/core';
import React, { useCallback, useState } from 'react';
import { PieChart, Pie, Sector, ResponsiveContainer } from 'recharts';
import useStyles from './styles';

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
    const sx = cx + (outerRadius + 5) * cos;
    const sy = cy + (outerRadius + 5) * sin;
    const mx = cx + (outerRadius + 15) * cos;
    const my = cy + (outerRadius + 15) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';
    let textFill = '';
    if ((total && total > 0) && (value && value > 0)) {
        textFill = `${value} (${((value/total)*100).toFixed(0)}%)`;
    } else {
        textFill = '';
    }
    return (
        <g>
            <text x={cx} y={cy} dy={8} fontSize={window.innerWidth < 1270 ? 20 : 40}
                textAnchor="middle" fill='#000000'>
                {total? total: 0}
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
            { (total && total > 0) && (value && value > 0) && (
                <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
            )}
            { (total && total > 0) && (value && value > 0) && (
                <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
            )}
            <text x={ex + (cos >= 0 ? 1 : -1) * 12} y={ey} textAnchor={textAnchor} fill="#333">
                {textFill}
            </text>
        </g>
    );
};

const RenderActiveShapeZero = (props) => {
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

export default function ShapePieChart(props) {
    const {isError,disableShow,dataChart,TotalBussiness,dataWorkDepartment,total} = props;
    const [activeIndex, setActiveIndex] = useState(0);
    const onPieEnter = useCallback(
        (_, index) => {
            setActiveIndex(index);
        },
        [setActiveIndex]
    );
    const classes = useStyles();
    return (
        <div className={classes.containerChart}>
            { total && total > 0 ?
                <PieChart width={310} height={200}>
                    <Pie
                        activeIndex={total ? [0,1] : ''}
                        activeShape={(val)=>(
                            <RenderActiveShape
                                total={total}
                                {...val}
                            />
                        )}
                        data={dataChart ? dataChart : data}
                        cx={150}
                        cy={100}
                        innerRadius={45}
                        outerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                        onMouseEnter={onPieEnter}
                    />
                </PieChart>
                :
                <PieChart width={310} height={200}>
                    <Pie
                        activeIndex={activeIndex}
                        activeShape={(val)=>(
                            <RenderActiveShapeZero
                                total={total}
                                {...val}
                            />
                        )}
                        data={data}
                        cx={150}
                        cy={100}
                        innerRadius={45}
                        outerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                        onMouseEnter={onPieEnter}
                    />
                </PieChart>
            }

            
        </div>
    );
}
