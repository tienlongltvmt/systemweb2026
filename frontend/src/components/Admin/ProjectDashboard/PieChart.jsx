import React from 'react';
import useStyles from './styles';
import { Pie } from '@ant-design/plots';
import { useSelector } from 'react-redux';
import noData from '@assets/icon/noData.svg';

const PieChart = () => {
    const pieChartData = useSelector(state => state.projectDashboard.dashboard?.pie_chart_by_status_data);
    const classes = useStyles();
    const getData= ()=>{
        return pieChartData ? [
            {
                type: 'Bản nháp',
                value: pieChartData.draft,
            },
            {
                type: 'Đang thực hiện',
                value: pieChartData.doing,
            },
            {
                type: 'Tạm dừng',
                value: pieChartData.hold,
            },
            {
                type: 'Hoàn thành',
                value: pieChartData.completed,
            },
            {
                type: 'Hủy',
                value: pieChartData.cancel,
            },
            {
                type: 'Đã đóng',
                value: pieChartData.closed,
            },
        ] : [];
    }
    const config = {
        appendPadding: 10,
        data : getData(),
        angleField: 'value',
        colorField: 'type',
        radius: 0.75,
        label: {
            type: 'spider',
            labelHeight: 28,
            content: '{percentage}',
        },
        interactions: [
            {
                type: 'element-selected',
            },
            {
                type: 'element-active',
            },
        ],
    };
    return (
        <div className={classes.chartItem}>
            <div className={classes.chartItemTitle}>Tỉ lệ dự án theo trạng thái</div>
            <div className={classes.chartItemBox}>
                {getData().length ?
                    <Pie {...config} /> 
                    : <div className={classes.noDataBox}>
                        <img src={noData} className={classes.noData} alt="" /> 
                        <div className={classes.noDataText}>Không có dữ liệu</div>
                    </div>
                }
            </div>
        </div>
    );
    
    
    
};
export default PieChart;