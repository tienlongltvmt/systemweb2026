import React, { useMemo } from 'react';
import useStyles from './styles';
import { Bar } from '@ant-design/plots';
import { useSelector } from 'react-redux';
import noData from '@assets/icon/noData.svg';

const HorizontalBarChart= ()=>{
    const classes = useStyles();
    const barChartData = useSelector(state => state.projectDashboard.dashboard?.bar_chart_data_by_project);
    const getData= ()=>{
        return barChartData?.length  ? barChartData.map((item)=> ({name: `${item.name}#$%${item.id}`, value: item.value})): [];
    }
    const config =useMemo(()=>({
        data: getData(),
        xField: 'value',
        yField: 'name',
        color: '#966cf0',
        maxBarWidth: 30,
        label: {
            position: 'middle',
            style: {
                fill: '#F8FD05',
                fontSize: 12,
            }
        },
        autoFit: true, 
        scrollbar: barChartData?.length > 6 ? {
            type: 'vertical',
            width: 4,
            categorySize: 45,
            style: {
                thumbColor: '#9678ba',
                trackColor: '#e5c1ef',
            }
        }: false,
        yAxis: {
            label: {
              formatter: (text)=>{
                return text.split('#$%')[0].length > 20 ? text.slice(0, 20).concat('...') : text.split('#$%')[0];
              }
            },
        },
    }),[barChartData]) ;
    return (
        <div className={classes.chartItem}>
            <div className={classes.chartItemTitle}>Số lượng công việc theo dự án</div>
            <div className={classes.chartItemBox}>
                {getData().length ?
                    <Bar {...config} />
                    : <div className={classes.noDataBox}>
                        <img src={noData} className={classes.noData} alt="" /> 
                        <div className={classes.noDataText}>Không có dữ liệu</div>
                    </div>
                }
                
            </div>
            <ins className={classes.chartItemName}>Dự án</ins>
            <ins className={classes.chartItemFooter}>Số công việc</ins>
        </div>
    );
};
export default HorizontalBarChart;