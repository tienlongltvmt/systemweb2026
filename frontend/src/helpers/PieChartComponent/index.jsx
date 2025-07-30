import React, { useState,useEffect } from 'react';
import { ResponsiveContainer,Cell, PieChart, Pie, Legend } from 'recharts';
import useStyles from './styles';
  
const ColorsPie=[
    '#8A8A8A','#ffffff'
];
const PieChartComponent =(props)=> {
    const {pieStyles,percent} = props;
    const classes = useStyles();
    const data = [
        { name: 'Doing', value: percent },
        { name: 'Completed', value: 100-percent },
    ];
    
    return (
        <div style={{width:42,height:42,display:'flex',
            alignItems:'center',justifyContent:'center'}}>
            <ResponsiveContainer  width='100%' height='100%' >
                <PieChart width={30} height={30}>
                    <Pie 
                        isAnimationActive={false}
                        cx="30%"
                        cy="40%"
                        startAngle={90} endAngle={-270}
                        dataKey="value" data={data} >
                        {data.map((item,index)=>(
                            <Cell
                                key={`cell-${index}`} fill={ColorsPie[index]}
                            />
                        ))}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};
export default PieChartComponent;
