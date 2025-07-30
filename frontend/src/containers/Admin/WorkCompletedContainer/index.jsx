import React,{useState,useEffect} from 'react';
import WorkCompletedComponent from '@components/Admin/WorkCompletedComponent';
import {PATH_ROUTE} from '@constants/pathRoute';
import * as workActions from '@actions/work';
import * as searchActions from '@actions/search';
import * as personnelActions from '@actions/personnel';
import { useParams, withRouter } from 'react-router';
import * as assginCodeAction from '@actions/assignCode';

import {
    bindActionCreators, 
    compose,
} from 'redux';
import { connect, useSelector } from 'react-redux';
import { initialPagination,optionsFilterWork ,defaultTabWork,
    defaultFilterWork,
    optionsStatus,
    listDefaultUrgency,
    listDefaultImpact,
    optionsStatusWork
} from '@constants/defaultValue';
import { getUserInfoAruze } from '@commons/storage';
import { useHistory, useLocation } from 'react-router';

const WorkCompletedContainer = (props) => {
    const {workActionCreators,searchActionCreators,
        personnelActionsCreators,
        dataListReceiveWork,dataSearch,
        dataListCreatedWork,resultReceivedWork,resultCreatedWork,
        assginCodeActionCreators
    } =props;
    const userInfo = getUserInfoAruze();
    const [filterWork,setFilterWork] = useState(defaultFilterWork);
    const [filterListWork, setFilterListWork] = useState({
        login:userInfo?.login,
        limit:20,
        page:1,
        sort: "create_date desc",
        filter_conditions:{
            active_to_noti:true
        },
        value:{
            
        }
    })
    const [checkView,setCheckView] = useState('standard');
    const[tabWork,setTabWork] = useState(defaultTabWork[0]?.key);

    let history = useHistory();
    const location = useLocation();
    const schedule_id = new URLSearchParams(location.search).get('schedule_id');
    const query = new URLSearchParams(location.search);
    const filterUrl = query.get('filter')
    const statusWorkUpdate = useSelector(state => state.work.status);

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
        handleGetListNewSubTask(filterListWork)
    },[checkView])

    useEffect ( () => { 
        if(statusWorkUpdate.isReload) { 
            handleGetListNewSubTask(filterListWork)
        }
    } ,[statusWorkUpdate]) 
    const onClickSearch = () =>{
        handleGetListNewSubTask(filterListWork)
    }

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
    const handleGetListNewSubTask = (payload) =>{
      const { getNewListSubtask } = workActionCreators
      if (payload) {
        const { filter_conditions } = payload;
        const scheduleParams  = {
            active_to_noti: schedule_id ? 'all' : filter_conditions.active_to_noti,
            schedule_id: schedule_id ? +schedule_id : ''
        }

        const filter_conditions_flat = checkView === 'flat'
        ? {...filter_conditions,group_parent:false} : filter_conditions;
        const payloadSchedule = schedule_id ? {
            ...payload,
            filter_conditions: {
                ...payload.filter_conditions,
                ...scheduleParams
            }
        }: {
            ...payload,
            filter_conditions:filter_conditions_flat
        }
        const key = Object.keys(filter_conditions);

        const payload_flat = checkView === 'flat' 
        ? {
            ...payload,
            filter_conditions: filter_conditions_flat
        } : payload;

        if (Array.isArray(key) && key.length > 0) {
          const filterEmpty = key.filter((item) => {
            return filter_conditions_flat[item] === '';
          });
  
          if (filterEmpty.length > 0) {
            filterEmpty.forEach((element) => {
              delete filter_conditions[element];
            });
            const filter = {
              filter_conditions: !schedule_id ? filter_conditions : {
                  ...filter_conditions,
                  ...scheduleParams
              },
              limit: 20,
              page: payload.page,
              login: userInfo?.info,
              value:payload.value,
            };
  
            getNewListSubtask(filter);
          } else {
            getNewListSubtask(payloadSchedule);
          }
        } else {
            getNewListSubtask(payloadSchedule);
        }
      }
    }
    
    useEffect(()=>{
        getListStaff();
    },[]);

    useEffect(() => {
        handleSearch();
    }, [filterWork]);

    const getListStaff=()=>{
        const { getListEmployeeAction } = assginCodeActionCreators;
        getListEmployeeAction({
            limit:100,
            page:1
        });
    };

    const handleChangeFilterWork =(key,value)=>{
        if(key === 'filter_domain_request'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    task_type: value?.value ? value?.value : '',
                },value:{
                    ...filterListWork.value,
                    [key]: value && value?.value ? value?.value : '',
                }
            });
        }
        if(key === 'filter_domain_status'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    status:value && value?.value ==='stated_recieve' ?  [`started`] : value ? [value?.value] : '' ,
                    user_id:value && value?.value ==='stated_recieve' ? userInfo.uid : ''
                },
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]: value && value?.value ? value?.value : '',
                }
            });
        }
        if(key === 'filter_status'){
            return setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    over_deadline: value?.value === 'all'
                    ? String(value?.value)
                    : value?.value === 'true'
                    ? true
                    : value?.value === 'false'
                    ? false
                    : ''
                },
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        }
        if( key === 'filter_domain_user_id'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    user_id:value && value?.value ? [+value?.value] : '' 
                },
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        }
        if (key === 'page') {
            handleGetListNewSubTask({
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
                },
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        }
        if(key  === 'user_id'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    user_id:value && value?.value ? [value?.value] : '' 
                },
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        }
        if (key === 'perPage') {
            handleGetListNewSubTask({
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
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    keyword:value
                }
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
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    create_date_filter:value?.length > 0 ? [value?.[0].format('YYYY-MM-DD HH:mm:ss'),value?.[1].format('YYYY-MM-DD HH:mm:ss')] : [],
                
                },
            });
        }
        if(key=='deadline_date'){
            return  setFilterListWork({
                ...filterListWork,
                page: 1,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    deadline_date_filter:value?.length > 0 ? [value?.[0].format('YYYY-MM-DD HH:mm:ss'),value?.[1].format('YYYY-MM-DD HH:mm:ss')] : [],
                },
            });
        }
        if(key=='filter_domain_urgency_id'){
            return setFilterListWork({
                ...filterListWork,
                page:1,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    default_urgency: value?.value ? value?.value :'',
                },
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        } if (key=='filter_domain_important_id'){
            return setFilterListWork({
                ...filterListWork,
                page:1,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    default_impact: value?.value ? value?.value :'',
                },
                value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
            });
        } 
        if(key === 'filter_domain_created_by_id'){
            return  setFilterListWork({
                ...filterListWork,
                filter_conditions:{
                    ...filterListWork.filter_conditions,
                    create_uid :value?.value ? [value?.value] : '',
                },value:{
                    ...filterListWork.value,
                    [key]:value?.value ? value?.value : '',
                }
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

    const handleSearchDataStaff=(data)=>{
        const {searchStaff} = searchActionCreators;
        searchStaff({
            limit:10,
            page:1,
            key_word:data?.key_word,
            model:data?.model
        });
    };

    const handleSearch =()=>{
        const {search} = searchActionCreators;
        search(filterWork);
    };

    const handleCloneWork =(event)=>{
        const request_id = event?.id;
        const {cloneWork} = workActionCreators;
        cloneWork({request_id});
        const request_type = _.get(event, 'type', '');
        request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
        request_type === 'cms' && history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id:request_id}});
        request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
    };

    const ChangePageDetail = (requestID,flag_approved,type) => {
     
        if (requestID) { 
            return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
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
        <WorkCompletedComponent
            ChangePageDetail={ChangePageDetail}
            handleChangePagination={null}
            onClickSave={onClickSave}
            paginationReceived={null}
            paginationCreated={null}
            dataListReceiveWork={dataListReceiveWork}
            dataListCreatedWork={dataListCreatedWork}
            tabWork={tabWork}
            dataSearch={dataSearch}
            filterWork={filterWork}
            filterListWork={filterListWork}
            handleChangeFilterWork={handleChangeFilterWork}
            handleCloneWork={handleCloneWork}
            handleSearchDataStaff={handleSearchDataStaff}
            onClickSearch={onClickSearch}
            setCheckView={setCheckView}
            checkView={checkView}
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
    assginCodeActionCreators:bindActionCreators(assginCodeAction,dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(WorkCompletedContainer);