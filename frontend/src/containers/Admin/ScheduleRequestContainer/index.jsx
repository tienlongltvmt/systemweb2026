import React,{useState,useEffect} from 'react';
import ScheduleRequestComponent from '@components/Admin/ScheduleRequestComponent';
import {PATH_ROUTE} from '@constants/pathRoute';
import * as workActions from '@actions/work';
import * as searchActions from '@actions/search';
import * as personnelActions from '@actions/personnel';
import { withRouter } from 'react-router';
import * as scheduleRequestAction from '@actions/scheduleRequest';
import * as assginCodeAction from '@actions/assignCode';
import * as departmentAction from '@actions/department';

import {
    bindActionCreators, 
    compose,
} from 'redux';
import { connect } from 'react-redux';
import { initialPagination,optionsFilterWork ,defaultTabWork,
    defaultFilterWork,
    optionsStatus,
    listDefaultUrgency,
    listDefaultImpact
} from '@constants/defaultValue';
import { getUserInfoAruze } from '@commons/storage';
import { useHistory, useLocation } from 'react-router';

const ScheduleRequestContainer = (props) => {
    const {workActionCreators,searchActionCreators,
        personnelActionsCreators,
        dataListReceiveWork,dataSearch,
        dataListCreatedWork,resultReceivedWork,resultCreatedWork,
        scheduleRequestActionCreators,
        assginCodeActionCreators,
        departmentActionCreators,
    } =props;
    const userInfo = getUserInfoAruze();
    const [filterWork,setFilterWork] = useState();
    const [filterListWork, setFilterListWork] = useState({
        login:userInfo?.login,
        filter_conditions:{
        },
        active: true,
        request_type_id: "",
        service_id: "",
        category_id: "",              
        frequency: "",
        user_id: "", 
        create_uid: "",
        limit: 20,
        page: 1,
        value:{
            
        },
        sort_by: "",
        flag_sort: "",
        sort: "create_date desc",
    })

    const[tabWork,setTabWork] = useState(defaultTabWork[0]?.key);

    let history = useHistory();
    const location = useLocation();
    
    const query = new URLSearchParams(location.search);
    const filterUrl = query.get('filter')

    useEffect(() => {
        if (filterUrl) {
            switch (filterUrl) {
            
                case 'out-of-date':
                    handleChangeFilterWork('filter_status', optionsStatus[1]);
                    break;
                case 'urgent':
                    handleChangeFilterWork('filter_domain_urgency_id', 
                    listDefaultUrgency[1])
                  
                    break;
                case 'important':
                    handleChangeFilterWork('filter_domain_important_id', 
                    listDefaultImpact[1])
                  
                  
                    break;
                case 'very-important':
                    handleChangeFilterWork('filter_domain_important_id', 
                    listDefaultImpact[2])
                
                break;
                default:
                    break;
            }
        }
    }, [filterUrl])

    useEffect(()=>{
        handleGetListScheduleRequest(filterListWork)
    },[])

    useEffect(()=>{
        handleGetListScheduleRequest(filterListWork)
    },[filterListWork?.sort])

    useEffect(() => {
        const listener = event => {
          if (event.code === "Enter" || event.code === "NumpadEnter") {
            onClickSearch();
            event.preventDefault();
          }
        };
        document.addEventListener("keydown", listener);
        return () => {
          document.removeEventListener("keydown", listener);
        };
    }, [filterListWork]);

    const onClickSearch = () =>{
        handleGetListScheduleRequest(filterListWork)
    }
    const handleGetListScheduleRequest = (payload) =>{
    //    const { getNewListSubtask } = workActionCreators
       const { getListScheduleRequestAction } = scheduleRequestActionCreators
       if (payload) {
        const { filter_conditions } = payload;
  
        const key = Object.keys(filter_conditions);
  
        if (Array.isArray(key) && key.length > 0) {
          const filterEmpty = key.filter((item) => {
            return filter_conditions[item] === '';
          });
  
          if (filterEmpty.length > 0) {
            filterEmpty.forEach((element) => {
              delete filter_conditions[element];
            });
            const filter = {
              filter_conditions: filter_conditions,
              limit: 20,
              page: payload.page,
              login: userInfo?.info,
              value:payload.value,
            };
  
            getListScheduleRequestAction(filter);
          } else {
            getListScheduleRequestAction(payload);
          }
        } else {
            getListScheduleRequestAction(payload);
        }
      }
    }

    useEffect(()=>{
        getListCategory();
        getDepartmentInfo();
    },[]);

    const getListCategory=()=>{
        const { getListRequestCategoryAction } = scheduleRequestActionCreators;
        getListRequestCategoryAction({
            limit:100,
            page:1
        });
    };

    const getDepartmentInfo = () => {
        const { getListDepartment } = departmentActionCreators;
        getListDepartment({
          limit: 100,
          page: 1,
        });
      };

    const handleChangeFilterWork =(key,value)=>{
        if( key === 'filter_processing_department_id'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{},value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                },
                department_id: value?.value,
            });
        }
        if (key === 'page') {
            handleGetListScheduleRequest({
                ...filterListWork,
                page:value
            })
            setFilterWork({
                ...filterWork,
                page:value
            })
            return  setFilterListWork({
                ...filterListWork,
                page:value
            });

            
        }
        if(key ==='type_menu'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    type:value && value?.value ? [value?.value] : '' 
                },value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                },
                category_id: value?.value,
            });
        }
        if (key === 'perPage') {
            handleGetListScheduleRequest({
                ...filterListWork,
                limit:value,
                page:1,
            })
            return  setFilterListWork({
                ...filterListWork,
                limit:value,
                page:1,
            });
        }
        if(key==='key_word'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{},
                keyword:value,
            });
        }
        if(key ==='sortBy'){
            const params ={
                ...filterWork,
                page:1,
                ...value
            };
            return setFilterWork(params);
        }
        if(key=='rangeDate'){
            return  setFilterListWork({
                ...filterListWork,
                page: 1,
                from_date:value?.[0]?.format('DD/MM/YYYY') || false,
                to_date:value?.[1]?.format('DD/MM/YYYY') || false, 
            });
        }
        if(key=='filter_domain_urgency_id'){
            return setFilterListWork({
                ...filterListWork,
                page:1,
                filter_conditions:{},
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                },
                default_urgency:  value?.value,
            });
        } if (key=='filter_domain_important_id'){
            return setFilterListWork({
                ...filterListWork,
                page:1,
                filter_conditions:{},
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                },
                default_impact:  value?.value,
            });
        } 
        else{
            return setFilterListWork({
                ...filterListWork,
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value||false
                }
            });
        }
    };

    const handleSearchDataCategory=(data)=>{
        const {search} = searchActionCreators;
        search({
            limit:10,
            page:1,
            key_word:data?.key_word,
            model:data?.model,
        });
    };

    const handleSearch =(dataKey)=>{
    //     const {search} = searchActionCreators;
    //      search({
    //         limit: 10,
    //         page: 1,
    //         key_word: dataKey?.key_word,
    //         model: dataKey?.model,
    // });
    };

    const handleCloneWork = (event) => {
        const schedule_id = event?.id;
        const {cloneSchedule} = scheduleRequestActionCreators;
        cloneSchedule({schedule_id, type:'copy'});
        history.push({
            pathname:PATH_ROUTE.createBusiness,
            state:{type:'schedule'}
        });
    };

    const ChangePageDetail = (requestID,flag_approved,type) => {
        if (requestID) { 
            return history.push({pathname: `${PATH_ROUTE.listScheduleRequest}/${requestID}`});
            // if(type === 'cms'){
            // }
            // if(!flag_approved){
            //     return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            // }else{
            //     return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            // }
        }
    };
    const onClickSave = (event) => {
        // todo
    };

    return (
        <ScheduleRequestComponent
            ChangePageDetail={ChangePageDetail}
            handleChangePagination={null}
            onClickSave={onClickSave}
            paginationReceived={null}
            paginationCreated={null}
            dataListReceiveWork={dataListReceiveWork}
            dataListCreatedWork={dataListCreatedWork}
            tabWork={tabWork}
            dataSearch={dataSearch}
            filterWork={filterListWork}
            filterListWork={filterListWork}
            handleChangeFilterWork={handleChangeFilterWork}
            handleCloneWork={handleCloneWork}
            handleSearchDataCategory={handleSearchDataCategory}
            onClickSearch={onClickSearch}
            setFilterWork={setFilterListWork}
        />
    );    
};

const mapStateToProps = (state) => ({
    dataListReceiveWork: state.work.dataListReceive,
    dataListCreatedWork: state?.work?.dataListCreated,
    dataSearch :state?.search?.dataSearch
});
const mapDispatchToProps = (dispatch) => ({
    workActionCreators: bindActionCreators(workActions, dispatch),
    searchActionCreators:bindActionCreators(searchActions, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions,dispatch),
    scheduleRequestActionCreators:bindActionCreators(scheduleRequestAction,dispatch),
    assginCodeActionCreators:bindActionCreators(assginCodeAction,dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(ScheduleRequestContainer);