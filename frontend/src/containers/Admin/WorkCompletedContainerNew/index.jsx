import React,{useState,useEffect} from 'react';
import WorkCompletedComponentNew from '@components/Admin/WorkCompletedComponentNew';
import {PATH_ROUTE} from '@constants/pathRoute';
import * as workActions from '@actions/work';
import * as searchActions from '@actions/search';
import * as personnelActions from '@actions/personnel';
import { useParams, withRouter } from 'react-router';
import * as assginCodeAction from '@actions/assignCode';
import * as commonAction from '@actions/common';
import queryString from 'query-string'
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
import {omit} from "lodash";
import { convertObjectValue } from '@constants/shared';

const WorkCompletedContainerNew = (props) => {
    const {workActionCreators,searchActionCreators,
        personnelActionsCreators,
        dataListReceiveWork,dataSearch,
        dataListCreatedWork,resultReceivedWork,resultCreatedWork,
        assginCodeActionCreators
    } =props;
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const [filterWork,setFilterWork] = useState(defaultFilterWork);
    const [filterListWork, setFilterListWork] = useState(
        location?.state?.checkSaveView  ? {login: location?.state?.login, params: location?.state?.params} : 
        {
        login:userInfo?.login,
        params:{
            limit:20,
            page:1,
            sort: "create_date desc",
            filter_conditions:{
                active_to_noti:true,
                group_parent:true,
            },
            value:{
                
            }
        }
       
    })
    const [checkView,setCheckView] = useState('standard');
    const [checkSaveFilter, setCheckSaveFilter] = useState(location?.state?.checkSaveView ? location?.state?.checkSaveView : [])
    const[tabWork,setTabWork] = useState(defaultTabWork[0]?.key);
    let history = useHistory();
    const schedule_id = new URLSearchParams(location.search).get('schedule_id');
    const query = new URLSearchParams(location.search);
    const filterUrl = query.get('filter')
    const statusWorkUpdate = useSelector(state => state.work.status);
    const { state ,search} = location
    const queryUrl = queryString.parse(search)
    const [valueDate, setValueDate] = useState(['','']) 
    useEffect(()=>{
        if(_.get(queryUrl,'project_id',false) !== false){
            const detail = convertObjectValue(state,true)
                filterListWork.params.filter_conditions = {
                    ...filterListWork.params.filter_conditions,
                    active_to_noti:true,
                    project_id:+queryUrl.project_id
                }
                filterListWork.params.value = { 
                ...filterListWork.params.value,
                project_id:detail
                }
            setFilterListWork(filterListWork)
        }
    },[queryUrl,state])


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
          const {params ={}} = payload;
        const { filter_conditions } = params;
        const scheduleParams  = {
            active_to_noti: schedule_id ? 'all' : filter_conditions.active_to_noti,
            schedule_id: schedule_id ? +schedule_id : ''
        }

        const filter_conditions_flat = checkView === 'flat'
        ? {...filter_conditions,group_parent:false} : {...filter_conditions,group_parent:true};

        const payloadSchedule = schedule_id ? {
            ...payload,
            params:{
                ...omit(params,["value"]),
                filter_conditions: {
                    ...filter_conditions,
                    ...scheduleParams
                }

            }
            
        }: {
            ...payload,
            params:{
                ...omit(params,["value"]),
                filter_conditions:filter_conditions_flat
            }
           
        }
        const key = Object.keys(filter_conditions);

        // const payload_flat = checkView === 'flat' 
        // ? {
        //     ...payload,
        //     filter_conditions: filter_conditions_flat
        // } : payload;

        if (Array.isArray(key) && key.length > 0) {
          const filterEmpty = key.filter((item) => {
            return filter_conditions_flat[item] === '';
          });
  
          if (filterEmpty.length > 0) {
            filterEmpty.forEach((element) => {
              delete filter_conditions[element];
            });
            const filter = {
                params:{
                    filter_conditions: !schedule_id ? filter_conditions_flat : {
                        ...filter_conditions,
                        ...scheduleParams
                    },
                    limit: 20,
                    page: payload.page,
                    // value:payload.value,
                },
              login: userInfo?.info,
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
        const {params = {},value : valueIn = {}} = filterListWork;
        if(key === 'filter_domain_request'){
            return  handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    task_type: value?.value ? value?.value : '',
                },value:{
                    ...params.value,
                    [key]: value && value?.value ? value?.value : '',
                }
            })
        }
        if(key === 'filter_domain_status'){
            return  handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    status:value && value?.value ? value?.value : '' ,
                    user_id:value && value?.value ==='need_recieve' ? userInfo.uid : false
                },
                page:1,
                value:{
                    ...params.value,
                    [key]: value && value?.value ? value?.value : '',
                }
            })
        }
        if(key === 'filter_status'){
            return  handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    over_deadline: value?.value === 'all'
                    ? String(value?.value)
                    : value?.value === 'true'
                    ? '1'
                    : value?.value === 'false'
                    ? '0'
                    : ''
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })
        }
        if( key === 'filter_domain_user_id'){
            return  handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    user_id:value?.value || false 
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value || false,
                }
            })
        }
        if (key === 'page') {
            handleGetListNewSubTask({
                ...filterListWork,
                params:{
                    ...filterListWork.params,
                    page:value
                }
               
            })
            setFilterWork({
                ...filterWork,
                page:value
            })

        return    handleSetFilterListWork({
            page:value
            })

            
        }
        if(key ==='type_menu'){

            return   handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    type:value && value?.value ? value?.value : '' 
                },
                page:1,
                value:{
                    ...params.value,
                    type_menu:value?.value ? value?.value : '',
                }
            })
        }
        if(key  === 'user_id'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    user_id:value && value?.value ? value?.value : '' 
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })

        }
        if (key === 'perPage') {
            handleGetListNewSubTask({
                ...filterListWork,
                params:{
                   ... filterListWork.params,
                   limit:value,
                   page:1,
                }
            })

           return handleSetFilterListWork({
            limit:value,
            page:1,
            })
           
        }
        if(key==='key_word'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    keyword:value
                },
                value:{
                    ...params.value,
                    [key]:value || false,
                }
            })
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
            if(value && value.length === 2) setValueDate([`${value[0]}`,`${value[1]}`]);
            return handleSetFilterListWork({
                page: 1,
                filter_conditions:{
                    ...params.filter_conditions,
                    create_date:value?.length > 0 ? [value?.[0].format('YYYY-MM-DD'),value?.[1].format('YYYY-MM-DD')] : [],
                
                },
                value:{
                    ...params.value,
                    rangeDate:value ? [`${value[0]}`,`${value[1]}`] : '',
                }
            })
        }
        if(key=='deadline_date'){
            return handleSetFilterListWork({
                page: 1,
                filter_conditions:{
                    ...params.filter_conditions,
                    deadline_date:value?.length > 0 ? [value?.[0].format('YYYY-MM-DD'),value?.[1].format('YYYY-MM-DD')] : [],
                },
                value:{
                    ...params.value,
                    deadline_date:value ? [`${value[0]}`,`${value[1]}`] : '',
                }
            })
        }
        if(key=='filter_domain_urgency_id'){
            return  handleSetFilterListWork({
                page:1,
                filter_conditions:{
                    ...params.filter_conditions,
                    default_urgency: value?.value ? value?.value :'',
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })

            
        } if (key=='filter_domain_important_id'){
            return  handleSetFilterListWork({
                page:1,
                filter_conditions:{
                    ...params.filter_conditions,
                    default_impact: value?.value ? value?.value :'',
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })
        } 
        if(key === 'filter_domain_created_by_id'){
            return handleSetFilterListWork({
                page:1,
                filter_conditions:{
                    ...params.filter_conditions,
                    create_uid :value?.value || false,
                },value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })
        }
        if( key === 'project_id'){
            return  handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    project_id:value?.value || false 
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value || false,
                }
            })
        }
        else{

            handleSetFilterListWork({
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value||false
                }
            })
        }
    };

    const handleSetFilterListWork = (ob)=>{
        setFilterListWork({
            ...filterListWork,
            params:{
                ...filterListWork.params,
                ...ob,
            },
        })
    }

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
        const type = _.get(event, 'type', '');
        const {code = type} = type;
        code === 'task' && history.push({pathname:PATH_ROUTE.createBusiness,state:{id:request_id}});
        code === 'cms' && history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id:request_id}});
        code === 'service_desk' && history.push(PATH_ROUTE.createServices);
    };

    const ChangePageDetail = (requestID,flag_approved,type) => {
     
        if (requestID) { 
            // return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            return history.push({
                pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
                state: {
                    filterListWork,
                    urlPrev: location.pathname,
                    checkSaveFilter 
                }
            });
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
        <WorkCompletedComponentNew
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
            initFilter={location.state}
            setCheckSaveFilter={setCheckSaveFilter}
            valueDate={valueDate}
            setValueDate={setValueDate}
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
)(WorkCompletedContainerNew);