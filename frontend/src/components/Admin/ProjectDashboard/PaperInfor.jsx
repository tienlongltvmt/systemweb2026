import React, { useMemo } from 'react';
import useStyles from './styles';
import project from '@assets/icon/project.svg';
import work from '@assets/icon/work.svg';
import budget from '@assets/icon/budget.svg';
import realValue from '@assets/icon/realValue.svg';
import member from '@assets/icon/member.svg';
import { useSelector } from 'react-redux';

const PaperInfo= ()=>{
    const data = useSelector(state => state.projectDashboard.dashboard);
    const classes = useStyles();

    const InfoDeafult = useMemo(() => {
        return [
            {
                title:'Dự án',
                text:data?.project_count,
                url:project,
            },
            {
                title:'Công việc',
                text:data?.request_count,
                url:work,
            },
            {
                title:'Tổng ngân sách',
                text:data?.fund_amount_total,
                url:budget, 
            },
            {
                title:'Tổng giá trị thực tế',
                text:data?.actual_fund_amount_total,
                url:realValue, 
            },
            {
                title:'Thành viên',
                text:data?.employee_count,
                url:member, 
            },
        ]
    },[ data ])

    return (
        <div className={classes.paperInfoBox}>
            {
                InfoDeafult && InfoDeafult.map((item) => {
                    return  <ItemInfo {...item}/>
                })
            }
        </div>
    );
    
};
export default PaperInfo;

const ItemInfo = (props) => {
    const classes = useStyles();

    const { url = '' ,title = '',text = ''} = props

    return <div className={classes.paperInfoItem}>
    <div className={classes.paperInfoItemName}>
        {title}
    </div>
    <div className={classes.paperInfoItemNumber}>
        {text && new Intl.NumberFormat("de-DE").format(text)}
    </div>
    <div className={classes.paperInfoItemIconBox}>
        <img src={url} className={classes} alt="" />
    </div>
</div>   
}