import React,{useState,useEffect} from 'react';
import ListWorkViewCEOComponentNew from '@components/Admin/ListWorkViewCEONew';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import * as departmentActions from '@actions/department';
import * as workActions from '@actions/work';
import * as assginCodeAction from '@actions/assignCode';
import * as searchActions from "@actions/search";
import { withRouter } from 'react-router';
import {
    bindActionCreators, 
    compose,
} from 'redux';
import { connect, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
// import { statusTask } from '@constants/utils';
import {omit} from "lodash";
import * as commonAction from '@actions/common';

const ListWorkViewCEONew = (props) => {
    const {
        departmentActionsCreators,workActionCreators, assginCodeActionCreators,searchActionCreators,
    } =props;
    const userInfo = getUserInfoAruze();
    const getConcurrentlyDepartment = useSelector(state=>state?.department?.getConcurentltDepartment);
    const listIdDeparmentId = getConcurrentlyDepartment.map(item => item.department_id);
    const [filterListWork,setFilterListWork] = useState({
        login:userInfo.login,
        params:{
            limit:20,
            page:1,
            sort: "create_date desc",
            filter_conditions:{
                assign_department_ids: listIdDeparmentId.length > 0 ? 
                listIdDeparmentId : [userInfo.department_id],
                closed: false,
                //trừ task Hoàn thành
                group_parent: false
            },
            received_over_due: true ,    //quá hạn
            rq_not_done_urgency: true ,    //khẩn cấp
            rq_not_done_not_urgency: true ,    //chưa khẩn cấp
            value:{
                
            }
        }
       
    })

    let history = useHistory();

    useEffect(()=>{
        getListDepartment();
    },[]);

    const getListDepartment=()=>{
        const {getConcurrentlyDepartment} = departmentActionsCreators;
        getConcurrentlyDepartment({is_department_request:true});
    };

    const ChangePageDetail = (requestID,flag_approved) => {
        if (requestID) {
            // if(!flag_approved){
            //     return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            // }else{
            //     return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            // }
            return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
        }
    };

    
    useEffect(()=>{
        if(getConcurrentlyDepartment.length > 0){       
            let requestInit = {
                ...filterListWork,
                // filter_conditions:{
                //     assign_department:listIdDeparmentId,
                //     closed: false,
                //     group_parent: false
                //     //trừ task Hoàn thành
                // },
            }
            setFilterListWork(requestInit);
            handleGetListTask(requestInit)
        }
    },[getConcurrentlyDepartment])
    const handleGetListTask = (payload) =>{
       const { getNewListSubtask } = workActionCreators
       if (payload) {
        const {params ={}} = payload;
        const { filter_conditions } = params;
        const payloadExclude = {...payload,params:omit(params,["value"])};
  
        const key = Object.keys(filter_conditions);
  
        if (Array.isArray(key) && key.length > 0) {
          const filterEmpty = key.filter((item) => {
            return filter_conditions[item] === '' || filter_conditions[item] === undefined;
          });
  
          if (filterEmpty.length > 0) {
            filterEmpty.forEach((element) => {
              delete filter_conditions[element];
            });
            const filter = {
              login: userInfo?.info,
              params:{
                filter_conditions: filter_conditions,
                limit: 20,
                page: payload.page,
              }
            //   value:payload.value,
            };
  
            getNewListSubtask(filter);
          } else {
            getNewListSubtask(payloadExclude);
          }
        } else {
            getNewListSubtask(payloadExclude);
        }
      }
    }
    useEffect(()=>{
        getListStaff();
    },[]);

    const getListStaff=()=>{
        const { getListEmployeeAction } = assginCodeActionCreators;
        getListEmployeeAction({
            limit:100,
            page:1
        });
    };
    const handleChangeFilterWork =(key,value)=>{
        const {params = {},value : valueIn = {}} = filterListWork;
        if(key=='filter_domain_urgency_id'){
           return handleSetFilterListWork({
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
         
        }else if (key=='filter_domain_important_id'){
            return handleSetFilterListWork({
                page:1,
                filter_conditions:{
                    ...params.filter_conditions,
                    default_impact: value?.value ? value?.value :'',
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
        }else if( key === 'filter_domain_user_id'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    user_id:value && value?.value ? value?.value : '' 
                },value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
          
        }else if( key === 'filter_domain_created_by_id'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    create_uid:value && value?.value ? value?.value : '' 
                },value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
           
        } else if(key === 'filter_status'){
            return handleSetFilterListWork({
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
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
           
        } else if(key ==='type_menu'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    type:value && value?.value ? value?.value : '' 
                },value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
        } else if (key === 'page') {
            handleGetListTask({
                ...filterListWork,
                params:{
                    ...filterListWork.params,
                    page:value
                }
                
            })
            return handleSetFilterListWork({
                page:value
                });
           
        }else if(key  === 'user_id'){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    user_id:value && value?.value ? value?.value : '' 
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
          
        }else if (key === 'perPage') {
            handleGetListTask({
                ...filterListWork,
                params:{
                    ...filterListWork.params,
                    limit:value,
                    page:1,
                }
              
            })
            return handleSetFilterListWork({
                limit:value,
                page:1,
                });
           
        } else if(key === "filter_domain_department"){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    assign_department_ids:value && value?.value ? [value?.value] : listIdDeparmentId
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
            
        } else if(key === "filter_domain_status"){
            return handleSetFilterListWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    status:  value?.value ? value?.value : '',
                },
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
                });
            
        } else{

            return handleSetFilterListWork({
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value||false
                }
                });
            
        }
    };


    const handleSetFilterListWork = (ob)=>{
        setFilterListWork({
            ...filterListWork,
            params:{
                ...filterListWork.params,
                ...ob

            }
        })
    }

    const onClickSave = (event) => {
        // todo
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
    const onClickSearch = () =>{
        handleGetListTask(filterListWork)
    }

    return (
        <ListWorkViewCEOComponentNew
            ChangePageDetail={ChangePageDetail}
            handleChangeFilterWork={handleChangeFilterWork}
            handleSearchDataStaff={handleSearchDataStaff}
            onClickSave={onClickSave}
            filterListWork={filterListWork}
            onClickSearch={onClickSearch}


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
    departmentActionsCreators: bindActionCreators(departmentActions,dispatch),
    assginCodeActionCreators:bindActionCreators(assginCodeAction,dispatch),
    searchActionCreators: bindActionCreators(searchActions, dispatch),

});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(ListWorkViewCEONew);
