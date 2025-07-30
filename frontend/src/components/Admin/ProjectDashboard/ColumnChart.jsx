import React, { useMemo } from 'react';
import useStyles from './styles';
import { Column } from '@ant-design/plots';
import {useSelector} from 'react-redux';
import noData from '@assets/icon/noData.svg';

const ColumnChart= ()=>{
    const classes = useStyles();
    const columnChartData = useSelector(state => state.projectDashboard.dashboard?.column_chart_by_budget_and_value);
    // input and output getData function
    // input:  [
    //     {
    //         id,
    //         name,
    //         value,
    //         budget
    //     }
    // ]
    // output: [
    //     {
    //         project,
    //         name,
    //         budget,
    //     },
    //     {
    //         project,
    //         name,
    //         value,
    //     }
    // ]
    const getData= ()=>{
        return columnChartData ? columnChartData.reduce((total,item)=> {
            return [...total,
                {project: `${item.name}#$%${item.id}`, name: 'Giá trị', value: item.value},
                {project: `${item.name}#$%${item.id}`, name: 'Ngân sách', value: item.budget}
            ];
        },[]): [];
    };
    const config = useMemo(()=>({
        data: getData(),
        isGroup: true,
        xField: 'project',
        yField: 'value',
        seriesField: 'name',
        scrollbar: columnChartData?.length > 6 ? {
            type: 'horizontal',
            height: 4,
            categorySize: 70,
            style: {
                thumbColor: '#9678ba',
                trackColor: '#e5c1ef',
            }
        }: false,
        maxColumnWidth: 30,
        xAxis: {
            label: {
              formatter: (text)=>{
                return text.split('#$%')[0].length > 10 ? text.slice(0, 10).concat('...') : text.split('#$%')[0]
              }
            },
        },
    }),[columnChartData]);
    return (
        <div className={classes.chartItem}>
            <div className={classes.chartItemTitle}>Ngân sách và giá trị dự án</div>
            <div className={classes.chartItemBox}>
                {getData().length ?
                    <Column {...config} />
                    : <div className={classes.noDataBox}>
                        <img src={noData} className={classes.noData} alt="" /> 
                        <div className={classes.noDataText}>Không có dữ liệu</div>
                    </div>
                }
                
            </div>
            <ins className={classes.chartItemName}>Giá trị</ins>
            <ins className={classes.chartItemFooter}>Dự án</ins>
        </div>
    );
};
export default ColumnChart;