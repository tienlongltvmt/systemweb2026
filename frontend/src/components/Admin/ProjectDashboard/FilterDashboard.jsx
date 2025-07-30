import React, {useState}  from 'react';
import useStyles from './styles';
import arrowDownViolet from '@assets/icon/arrowDownViolet.svg';
import { CustomSelectFilter, CustomMultiSelectFilter } from './CustomSelectFilter';
import { useDispatch } from 'react-redux';
import { getDashboard } from '@actions/projectDashboard';
const FilterDashboard= ({cycle, setCycle, department_ids, setDepartments, setListItemShow})=>{
    const classes = useStyles();
    const dispatch= useDispatch();
    const search= ()=>{
        dispatch(getDashboard({
            params: {
                filter_conditions: {
                    cycle,
                    department_ids,
                }
            }
        }));
        setListItemShow([]);
    };
    // call api first time to page 
    React.useEffect(() => {
        search();
    },[])
    return (
        <div className={classes.filterContainer}>
            <CustomSelectFilter cycle={cycle} setCycle={setCycle}/>
            <CustomMultiSelectFilter departments={department_ids} setDepartments={setDepartments}/>
            <div className={`${classes.filterItem} ${classes.filterItemButton } ${classes.filterItemButtonEnable}`} 
                onClick={search}>
                Tìm kiếm
            </div>
        </div>
    );
};
export default FilterDashboard;