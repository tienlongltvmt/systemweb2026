import { Typography } from '@material-ui/core';
import React, { useCallback, useState } from 'react';
import { PieChart, Pie, Sector,ResponsiveContainer } from 'recharts';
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
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 30) * cos;
    const my = cy + (outerRadius + 30) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 22;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';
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
            <PieChart width={180} height={180}>
                <Pie
                    activeIndex={activeIndex}
                    activeShape={(val)=>(
                        <RenderActiveShape
                            total={total}
                            {...val}
                        />
                    )}
                    data={ (total && total > 0) ? dataChart : data }
                    cx={80}
                    cy={80}
                    innerRadius={55}
                    outerRadius={70}
                    fill="#8884d8"
                    dataKey="value"
                    onMouseEnter={onPieEnter}
                />
            </PieChart>
            {
                disableShow ? '' :
                    isError && isError ? 
                        <>
                            <div className={classes.boxColerText}>
                                <div className={classes.boxColorChartError}/>
                                <Typography className={classes.TextChart}>Quá hạn: 
                                    {dataWorkDepartment.count_rq_not_done_over_due || 0}
                                </Typography>
                            </div>
                            <div className={classes.boxColerText}>
                                <div className={classes.boxColorChartSuccess}/>
                                <Typography className={classes.TextChart}>Đúng hạn: 
                                    {dataWorkDepartment.count_rq_not_done_enough_due || 0}
                                </Typography>
                            </div>
                        </>   
                        : 
                        <>
                            <div className={classes.boxColerText}>
                                <div className={classes.boxColorChartEmergency}/>
                                <Typography className={classes.TextChart}>Khẩn cấp: 
                                    {dataWorkDepartment.count_rq_not_done_urgency || 0}
                                </Typography>
                            </div>
                            {/* <div className={classes.boxColerText}>
                                            <div className={classes.boxColorChartImportant}/>
                                            <Typography className={classes.TextChart}>Quan trọng: 
                                                {dataWorkDepartment.count_rq_not_done_important || 0}
                                            </Typography>
                                        </div> */}
                            <div className={classes.boxColerText}>
                                <div className={classes.boxColorChartSuccess}/>
                                <Typography className={classes.TextChart}>Không khẩn cấp: 
                                    {dataWorkDepartment.count_rq_not_done_usually || 0}
                                </Typography>
                            </div>
                        </> 

            }
        </div>
        
        
    );
}
