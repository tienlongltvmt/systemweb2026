import  React,{useState,useEffect} from 'react';
import WorkWaitingRateComponent from '@components/Admin/WorkWaitingRateComponent';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import { listDefaultWaitingRate} from '@constants/defaultValue';
import {
    bindActionCreators, compose,
} from 'redux';
import * as workActions from '../../../services/actions/work';
import * as personnelActions from '../../../services/actions/personnel';
import { withRouter } from 'react-router';
import {getUserInfoAruze}from '@commons/storage';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import {useSelector} from 'react-redux';
import {omit} from "lodash";

import { connect } from 'react-redux';

function WorkWaitingRateContainer(props) {
    const {workActionCreators,personnelActionsCreators,searchActionCreators,
        dataWorkEvaluate,dataListPersonnel,dataListWaitingRate,commonRequestCreators} = props;
    const [dialogTitle,setDialogTitle] = useState(null);
    const [dialogAction,setDialogAction] = useState(null);
    const [filterWork,setFilterWork] = useState({
        login: getUserInfoAruze?.login,
        params:{
          limit: 20,
          page: 1,
          filter_conditions: {
            rated: false
          },
          value: {
            filter_domain_status_rate: listDefaultWaitingRate[0],
          }
        }
    });
    let history = useHistory();
    useEffect(() => {
        getListStaff();
    }, []);

    useEffect(() => {
        handleGetListNewWaitingRate(filterWork);
    }, []);

    const onClickSearch = () => {
        handleGetListNewWaitingRate(filterWork);
    };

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
    }, [filterWork]);

    const ChangePageDetail = (requestID,flag_approved) => {
        if (requestID) {
            if(!flag_approved){
                return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            }else{
                return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`});
            }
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

    const handleGetListNewWaitingRate = (payload) =>{
        const { actionCommonRequest } = commonRequestCreators;
       
        if (payload) {
          const {params ={}} = payload;
          const { filter_conditions } = params;
          const payloadExclude = {...payload,params:omit(params,["value"])};
    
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
                login: getUserInfoAruze?.login,
                params:{
                  limit: 20,
                  page: payload.page,
                  filter_conditions: filter_conditions,
                }
             };
    
             actionCommonRequest({data:filter,key: 'request.request',method: 'get_data_for_waiting_rate_list_api'});
           } else {
             actionCommonRequest({data:payloadExclude,key: 'request.request',method: 'get_data_for_waiting_rate_list_api'});
           }
         } else {
             actionCommonRequest({data:payloadExclude,key: 'request.request',method: 'get_data_for_waiting_rate_list_api'});
         }
       }
     }

    const handleChangeFilterWork =(key,value)=>{
        const {params = {},value : valueIn = {}} = filterWork;
        if (key === 'page') {
            handleGetListNewWaitingRate({
                ...filterWork,
                params:{
                    ...filterWork.params,
                    page:value
                }
                
            })
            return handleSetFilterWork({
                page:value
                });
           
        }
        if(key==='key_word'){
            return handleSetFilterWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    keyword:value
                }
            })
        }
        if (key === 'perPage') {
            handleGetListNewWaitingRate({
                ...filterWork,
                params:{
                   ... filterWork.params,
                   limit:value,
                   page:1,
                }
            })

           return handleSetFilterWork({
            limit:value,
            page:1,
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
            return handleSetFilterWork({
                page: 1,
                filter_conditions:{
                    ...params.filter_conditions,
                    deadline_date:value?.length > 0 ? [value?.[0].format('YYYY-MM-DD'),value?.[1].format('YYYY-MM-DD')] : [],
                },
            })
        }
        if(key=='filter_domain_urgency_id'){
            return  handleSetFilterWork({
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
            return  handleSetFilterWork({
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
        if(key ==='type_menu'){
            return handleSetFilterWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    type:value && value?.value ? value?.value : '' 
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value?.value ? value?.value : '',
                }
            })
        }
        if(key ==='filter_domain_status_rate'){
            return handleSetFilterWork({
                filter_conditions:{
                    ...params.filter_conditions,
                    rated: value?.value === 'true' ? true :
                          value?.value === 'false' ? false : ''
                },
                page:1,
                value:{
                    ...params.value,
                    [key]:value ? value : '',
                }
            })
        }
        if( key === 'filter_domain_user_id'){
            return  handleSetFilterWork({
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
        else{
            handleSetFilterWork({
                page:1,
                value:{
                    ...filterListWork.value,
                    [key]:value?.value||false
                }
            })
        }
    };

    const handleSetFilterWork = (ob)=>{
        setFilterWork({
            ...filterWork,
            params:{
                ...filterWork.params,
                ...ob,
            },
        })
    }

    const changeTypeActions = (type) => {
        type =='WaitingRate' && setDialogAction(type);
    };

    const callRatingWork =(data)=>{
        // const {workEvaluate} = workActionCreators;
        // workEvaluate(data);
    };

    const getListStaff=()=>{
        const {getListPersonnel} = personnelActionsCreators;
        getListPersonnel({
            limit:10,
            page:1
        });
    };
    // danh gia cong viec
    const [visibleDialog,setVisibleDialog] = useState(false);
    const [typeDialog,setTypeDialog] = useState('');
    const statusWork = useSelector(state=>state?.work?.status);
    const statusCommon = useSelector(state=>state?.common.status);

    const openDialog=(key)=>{
        setVisibleDialog(true);
        setTypeDialog(key);
    };

    const closeDialog=()=>{
        setVisibleDialog(false);
        setTypeDialog('key');
        const { actionResetListDepartmentEvalution } = workActionCreators
        actionResetListDepartmentEvalution()
    };
    const handleActionsWork =(key)=>{
        const ListPopup = ['reassignment', 'refuse','confirmCompleted', 'rating', 'refuseCompleted','inviteRate', 
            'approveSLA', 'updateResult', 'changeTimeComplete', 'personal_reviews', 'department_reviews'];
        if( _.includes(ListPopup, key)) {
            return openDialog(key);
        }
    };
    useEffect(() => {
        const { isAction } = statusCommon

        const {isActionDoneSuccess} = statusWork;
        if (isActionDoneSuccess || isAction) {
            handleGetListNewWaitingRate(filterWork);
        }
    }, [statusWork,statusCommon]);

    return(
        <WorkWaitingRateComponent
            dialogAction={dialogAction}
            visibleDialog={visibleDialog}
            closeDialog={closeDialog}
            dialogTitle={dialogTitle}
            handleTypeActions={changeTypeActions}
            ChangePageDetail={ChangePageDetail}
            filterWork={filterWork}
            callRatingWork={callRatingWork}
            dataListPersonnel={dataListPersonnel}
            handleChangeFilterWork={handleChangeFilterWork}
            handleActionsWork={handleActionsWork}
            typeDialog={typeDialog}
            handleSearchDataStaff={handleSearchDataStaff}
            onClickSearch={onClickSearch}
        />
    );
}
const mapStateToProps = (state) => ({
    dataWorkEvaluate: state?.work?.dataWorkEvaluate,
    dataListPersonnel:state?.personnel?.dataListPersonnel,
    dataListWaitingRate:state?.work?.dataListWaitingRate
});

const mapDispatchToProps = (dispatch) => ({
    workActionCreators: bindActionCreators(workActions, dispatch),
    personnelActionsCreators : bindActionCreators(personnelActions,dispatch),
    searchActionCreators:bindActionCreators(searchActions, dispatch),
    commonRequestCreators:bindActionCreators(commonActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default  compose(
    withRouter,
    withConnect,
)(WorkWaitingRateContainer);