import React, { useEffect,useState } from 'react';
import { PageComponent } from '@helpers/index';
import useStyles from './styles';
import FilterDashboard from './FilterDashboard';
import PaperInfo from './PaperInfor';
import TableTree from './TableTree';
import HorizontalBarChart from './HorizontalBarChart';
import ProjectByDepartmentBarChart from './ProjectByDepartmentBarChart';
import ColumnChart from './ColumnChart';
import PieChart from './PieChart';
import { useDispatch } from 'react-redux';
import { clearProjectDashboard } from '@actions/projectDashboard';

const ProjectDashboardComponent = ()=>{
    const [cycle, setCycle]= useState('current_quarter');
    const [department_ids, setDepartments] = useState([]);
    const [listItemShow, setListItemShow] = useState([]);
    const classes = useStyles();
    const dispatch= useDispatch();
    useEffect(()=>{
        return ()=>{
            dispatch(clearProjectDashboard());
        };
    },[]);
    return (
        <PageComponent showAll>
            <FilterDashboard cycle={cycle} setCycle={setCycle} department_ids={department_ids} 
                setDepartments={setDepartments} setListItemShow={setListItemShow}/>
            <PaperInfo/>
            <div className={classes.chartBox}>
                <HorizontalBarChart/>
                <ProjectByDepartmentBarChart/>
                <PieChart/>
                <ColumnChart/>
            </div>
            <TableTree cycle={cycle} department_ids={department_ids} listItemShow={listItemShow} 
                setListItemShow={setListItemShow} />
        </PageComponent>
    );
};
export default ProjectDashboardComponent;