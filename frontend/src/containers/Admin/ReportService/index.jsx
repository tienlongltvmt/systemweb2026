import React,{useState,useEffect} from 'react';
import ReportServiceComponent from '@components/Admin/ReportServiceComponent';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import * as searchActions from '@actions/search';
import * as personnelActions from '@actions/personnel';
import * as reportActions from '@actions/report';
import * as categoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as themeAction from '@actions/theme';

import { withRouter } from 'react-router';
import {
    bindActionCreators, 
    compose,
} from 'redux';
import { connect } from 'react-redux';
import { defaultFilterReportProfile} from '@constants/defaultValue';
import {getUserInfoAruze} from '@commons/storage';

const ReportServiceContainer = (props) => {
    const {reportActionCreators,searchActionCreators,
        personnelActionsCreators,getConfigInfoActionCreators,
        departmentActionCreators,themeActionCreators,
        categoryActionCreators,
        dataSearch, } =props;
    const userInfo = getUserInfoAruze()
    
    const [filterWork,setFilterWork] = useState({
        value:{
            ...defaultFilterReportProfile,
            report_type:'service_desk'
        },
        limit:10,page:1,
        department_id:userInfo?.department_id,
        flag_position:userInfo?.flag_position
    });

    let history = useHistory();

    useEffect(()=>{
        getListStaff();
        getConfigInfo();
        getDepartmentInfo();
    },[]);
    
    useEffect(()=>{
        if(filterWork?.value?.service_ids && 
            filterWork?.value?.service_ids.length>0){
            getThemeRequest();
        }
    },[filterWork?.value?.service_ids[0]]);
  
    useEffect(()=>{
        if(filterWork?.value?.service_ids && 
            filterWork?.value?.service_ids.length>0 &&
            filterWork?.value?.type_ids &&
            filterWork?.value?.type_ids.length>0  ){
            getCategoryRequest();
        }
    },[filterWork?.value?.type_ids[0]]);
    
    useEffect(() => {
        getDataReportProfile();
    }, [filterWork]);

    //

    //theme
    const getThemeRequest =()=>{
        const {getListTheme} =themeActionCreators;
        getListTheme({
            service_id:filterWork?.value?.service_ids[0],
            type_menu:'service_desk',
            limit:10,
            page:1
        });
    };

    //get category
    const getCategoryRequest =()=>{
        const {getListCategory}=categoryActionCreators;
        getListCategory({
            type_menu:'service_desk',
            type_id:filterWork?.value?.type_ids[0],
            limit:10,
            page:1
        });
        
    };

    const getListStaff=()=>{
        const {getListPersonnel} = personnelActionsCreators;
        getListPersonnel({
            limit:100,
            page:1
        });
    };

    const getConfigInfo=()=>{
        const {getConfigInfo} = getConfigInfoActionCreators;
        getConfigInfo({
            config_type: 'service',
            limit: 100,
            page: 1
        });
    };

    const getDepartmentInfo=()=>{
        const {getListDepartment} = departmentActionCreators;
        getListDepartment({
            limit:20,
            page:1
        });
    };

    const handleChangeFilterWork =(key,value)=>{
        if (key === 'page') {
            return  setFilterWork({
                ...filterWork,
                page:value
            });
        }
        if(key=='date_created' || 
        key=='actual_completion_date' 
        || key=='approved_date'){
            return  setFilterWork({
                ...filterWork,
                page: 1,
                value:{
                    ...filterWork?.value,
                    [`${key}_from`]:value?.[0]?.format('YYYY-MM-DD') || false,
                    [`${key}_to`]:value?.[1]?.format('YYYY-MM-DD') || false
                }
            });
        }
        if(key=='service_ids'){
            return setFilterWork({
                ...filterWork,
                page:1,
                value:{
                    ...filterWork?.value,
                    type_ids:[],
                    category_ids:[],
                    service_ids:value?.value ? [value?.value] :[]
                }
            });
        }
        if(key=='type_ids'){
            return setFilterWork({
                ...filterWork,
                page:1,
                value:{
                    ...filterWork?.value,
                    category_ids:[],
                    type_ids:value?.value ? [value?.value] :[]
                }
            });
        }
        else if(key){
            setFilterWork({
                ...filterWork,
                page:1,
                value:{
                    ...filterWork?.value,
                    [key]:value?.value ? [value?.value] :[]
                }
            });
        }
    };

    const handleSearch=(dataKey)=>{
        const {search} = searchActionCreators;
        search({
            limit:10,
            page:1,
            key_word:dataKey?.key_word,
            model:dataKey?.model
        });
    };

    const ChangePageDetail = (requestID) => {
        if (requestID) {
            history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
                state:{requestID}
            });
        }
    };
    const getDataReportProfile =()=>{
        const {getReportBusinessInfo} = reportActionCreators;
        getReportBusinessInfo(filterWork);
    };
    return (
        <ReportServiceComponent
            ChangePageDetail={ChangePageDetail}
            dataSearch={dataSearch}
            filterWork={filterWork}
            handleChangeFilterWork={handleChangeFilterWork}
            handleSearch={handleSearch}
        />
    );    
};

const mapStateToProps = (state) => ({
    dataSearch :state?.search?.dataSearch
});
const mapDispatchToProps = (dispatch) => ({
    reportActionCreators: bindActionCreators(reportActions, dispatch),
    searchActionCreators:bindActionCreators(searchActions, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions,dispatch),
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    categoryActionCreators : bindActionCreators(categoryAction, dispatch),
    departmentActionCreators : bindActionCreators(departmentAction, dispatch),
    themeActionCreators : bindActionCreators(themeAction, dispatch),
    // userActionCreators : bindActionCreators(userAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(ReportServiceContainer);