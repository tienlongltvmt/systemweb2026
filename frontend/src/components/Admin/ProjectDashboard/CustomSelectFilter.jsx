import React, {useState, useEffect, useRef} from 'react';
import useStyles from './styles';
import arrowDownViolet from '@assets/icon/arrowDownViolet.svg';
import { useDispatch, useSelector } from 'react-redux';
import { getDepartment } from '@actions/projectDashboard'

const Options= {
    'current_week': 'Tuần này',
    'last_week': 'Tuần trước',
    'current_month': 'Tháng này',
    'last_month': 'Tháng trước', 
    'current_quarter': 'Quý này',
    'last_quarter': 'Quý trước',
    'first_six_month_of_year': 'Sáu tháng đầu năm',
    'last_six_month_of_year': 'Sáu tháng cuối năm ',
    'in_year': 'Cả năm ',
}
export const CustomSelectFilter = ({cycle, setCycle})=>{
    const classes = useStyles();
    const [visiable, setVisiable]= useState(false);
    const selectRef = useRef(null);
    const OptionRef = useRef(null);
    useEffect(() => {
        function handleClickOutside(event) {
            if (selectRef.current && OptionRef.current && !selectRef.current.contains(event.target) && !OptionRef.current.contains(event.target)) {
                setVisiable(false);
            }
        }
        // eslint-disable-next-line no-undef
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            // eslint-disable-next-line no-undef
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [selectRef, OptionRef]);
    return (
        <div className={`${classes.filterItem} ${classes.filterItemEnable}`}>
            <div className={classes.selectItem}
                ref={selectRef}
                onClick={()=> setVisiable((prev)=> !prev)}
            >
                <div className={classes.filterItemText}>{Options[cycle]}</div>
                <img src={arrowDownViolet} alt="icon_down" />
                
            </div>
            {visiable && <div className={classes.selectOptions} ref={OptionRef}>
                <div className={`${classes.selectOption} ${cycle==='current_week' && classes.active}`}  
                    onClick={()=>{
                        setCycle('current_week');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['current_week']}
                    </div>
                </div>
                <div className={`${classes.selectOption}  ${cycle==='last_week' && classes.active}`}
                    onClick={()=>{
                        setCycle('last_week');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['last_week']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='current_month' && classes.active}`}  
                    onClick={()=>{
                        setCycle('current_month');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['current_month']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='last_month' && classes.active}`} 
                    onClick={()=>{
                        setCycle('last_month');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['last_month']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='current_quarter' && classes.active}`} 
                    onClick={()=>{
                        setCycle('current_quarter');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['current_quarter']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='last_quarter' && classes.active}`} 
                    onClick={()=>{
                        setCycle('last_quarter');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['last_quarter']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='first_six_month_of_year' && classes.active}`} 
                    onClick={()=>{
                        setCycle('first_six_month_of_year');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['first_six_month_of_year']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='last_six_month_of_year' && classes.active}`} 
                    onClick={()=>{
                        setCycle('last_six_month_of_year');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['last_six_month_of_year']}
                    </div>
                </div>
                <div className={`${classes.selectOption} ${cycle==='in_year' && classes.active}`} 
                    onClick={()=>{
                        setCycle('in_year');
                        setVisiable(false);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        {Options['in_year']}
                    </div>
                </div>
            </div>}
        </div>
    );
};
export const CustomMultiSelectFilter = ({departments, setDepartments})=>{
    const classes = useStyles();
    const [visiable, setVisiable]= useState(false);
    const [search, setSearch] = useState('');
    const [listSelected, setListSelected] = useState([]);
    const selectRef = useRef(null);
    const OptionRef = useRef(null);
    const dispatch = useDispatch();
    const listDepartment = useSelector(state => state.projectDashboard.listDepartment);
    const selectDepartment = (item)=>{
        let tempDepartments =[...departments];
        let tempListSelected= [...listSelected];
        if(tempDepartments.includes(item?.id)){
            const index= tempDepartments.indexOf(item?.id);
            tempDepartments.splice(index, 1);
            tempListSelected.splice(index, 1);
        }
        else{
            tempDepartments.push(item?.id)
            tempListSelected.push(item)
        }
        setDepartments(tempDepartments);
        setListSelected(tempListSelected);
    };
    const getDepartmentByID = (id)=>{       
        return listSelected?.filter((department)=>{
            if(department?.id === id){
                return department?.name;
            }
        })[0]?.name;
    };
    useEffect(()=>{
        dispatch(getDepartment({params: {
            args: [],
            limit: 20,
        }}))
    },[])
    useEffect(() => {
        function handleClickOutside(event) {
            if (selectRef.current && OptionRef.current && !selectRef.current.contains(event.target) && !OptionRef.current.contains(event.target)) {
                setVisiable(false);
            }
        }
        // eslint-disable-next-line no-undef
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            // eslint-disable-next-line no-undef
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [selectRef, OptionRef]);
    return (
        <div className={`${classes.filterItemMulti} ${classes.filterItemEnable}`}>
            <div className={classes.selectItem}
                ref={selectRef}
                onClick={()=> setVisiable((prev)=> !prev)}
            >
                <div className={classes.selectedItems}>
                    {departments.length ? 
                        <div className={classes.selectedItem} >
                            <div>
                                <span>{`${getDepartmentByID(departments[0])?.length>20 ? 
                                    getDepartmentByID(departments[0]).slice(0, 20).concat('...'):
                                     getDepartmentByID(departments[0])}`}</span> {departments.length > 1 && `(+${departments.length - 1})`}
                            </div>
                            <div className={classes.selectedItemCancel}
                                onClick={()=>setDepartments([])}
                            >
                                X
                            </div>
                        </div>
                    : 'Tất cả'
                    }
                </div>
                <input type="text" className={classes.inputSearch} 
                    placeholder='Tìm kiếm'
                    onClick={(e)=>{
                        e.stopPropagation();
                        setVisiable(true);
                    }
                    }
                    onKeyPress={(e)=>{
                        e.key === 'Enter' && dispatch(getDepartment({params: {
                            args: [['name', 'ilike', e.target.value]],
                            limit: 20,
                        }}));
                    }}
                    value={search} 
                    onChange={(e)=>{
                        setSearch(e.target.value);
                    }}/>
                <img src={arrowDownViolet} alt="icon_down" />
            </div>
            {visiable && <div className={classes.selectOptions} ref={OptionRef}>
                <div className={`${classes.selectOption}`}  
                    onClick={()=>{
                        setDepartments([]);
                    }}
                >
                    <div className={classes.selectOptionText}>
                        Tất cả
                    </div>
                </div>
                {listDepartment.length ? listDepartment.map((department)=>(
                    <div className={`${classes.selectOption} ${departments.includes(department?.id) && classes.active}`}  
                        onClick={()=>{
                            selectDepartment(department);
                        }}
                        key={department?.id}
                    >
                        <div className={classes.selectOptionText}>
                            { department?.name }
                        </div>
                    </div>
                )): <div className={classes.selectOption}
                        key='no-data'
                    >
                        <div className={`${classes.selectOptionText} ${classes.selectOptionTextNoData}`}>
                            Không có phòng ban tương ứng
                        </div>
                    </div>
                }
            </div>}
        </div>
    );
};