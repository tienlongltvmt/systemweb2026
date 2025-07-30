import  React,{useState,useEffect} from 'react';
import DetailBusinessApprovedComponent from '@components/Admin/DetailBusinessApproved';
import * as workActions from '@services/actions/work';
import { getUserInfoAruze } from '@commons/storage';
import { withRouter } from 'react-router';
import { connect,useSelector,useDispatch } from 'react-redux';
import {PATH_ROUTE} from '@constants/pathRoute';
import {
    bindActionCreators, compose,
} from 'redux';
import { toastSuccess,toastFail} from '@commons/utils';

import {useHistory} from 'react-router';
import { useParams,useLocation } from 'react-router-dom';
import * as taskActions from '@actions/task';
import * as departmentAction from '@actions/department';
import {getWorkStartApi} from '@services/apis/work';

function DetailBusinessApproved(props) {
    const {workActionCreators,} = props;
    const [statusWork,setStatusWork] = useState(false);
    const [visibleDialog,setVisibleDialog] = useState(false);
    const [typeDialog,setTypeDialog] = useState('');
    const isStatusSuccessReject = useSelector(state => state.work.status.isRejectWork)
    const detailWorkV2 = useSelector(state=>state?.work?.dataWorkDetailV2);
   
    //selector
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);
    const processWork = useSelector(state=>state?.work?.dataWorkDetail);
    const isReloadWork = useSelector(state=>state?.work?.status?.isReload);
    const statusAction = useSelector(state=>state.work.status)
    let params = useParams();
    let request_id =params?.id  ? parseInt(params?.id,10) :'';
    //    const request_id = 574;
    const userInfoAruze = getUserInfoAruze();

    useEffect(()=>{
        getDetailWork();
    },[params]);

    useEffect (()=>{
        if(isReloadWork){
            getDetailWork();
        }
    },[isReloadWork]);

    useEffect(()=>{
       if(isStatusSuccessReject) {
            getDetailWork();
       }
    },[isStatusSuccessReject])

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

    async function handleActionsWork(){   
        const data = await getWorkStartApi({
            request_ids:[request_id]
        });
        if(data?.data?.result?.RESULT=='SUCCESS'){
        }else{
            // toastFail(data?.data?.result?.MESSAGE);
            return ;
        }
    };
   
    const getDetailWork =()=>{
        const {getWorkDetail,workDetailContent,getDetailApprovedInfo,getWorkDetailV2} = workActionCreators;
        workDetailContent({request_id});
        getWorkDetail({request_id, type_api:'web'});
        getDetailApprovedInfo({request_id});
        getWorkDetailV2({login:userInfoAruze.info,id:request_id,org_level:4})
    };

    useEffect(()=>{
        if(detailWorkV2 && detailWorkV2?.parent_id && detailWorkV2?.parent_id?.id) return handleGetDataParent(detailWorkV2?.parent_id?.id)
    },[detailWorkV2])

    const handleGetDataParent = (id) =>{
        const { actionGetParent }= workActionCreators
        actionGetParent({ login:userInfoAruze?.login,id,org_level:4})
    }
    
    //action start work 
    const handleStartWork =()=>{
        const {workStartNoNotification} = workActionCreators;
        workStartNoNotification({
            request_ids:[request_id]
        });
    };

    //action done 
    const handleDoneWork =(reason)=>{
        const {actionDoneWork} = workActionCreators;
        actionDoneWork({
            personal_attitude:'0',
            quality_of_work:'0',
            comment:'',
            reason,
            request_id
        });
    };
    //action cancel
    const handleCancelWork =(reason)=>{
        const {workCancel} = workActionCreators;
        workCancel({
            request_id,
            reason
        });
    };

    const handleRejectWork = (reason) =>{
        const {rejectWorkAction } = workActionCreators

        rejectWorkAction({
            login:userInfoAruze.login,
            request_id:request_id,
            comment:reason.comment
        })
    }
    
    useEffect(() => {
        if(statusAction.isActionDoneSuccess){
            setVisibleDialog(false);
        }
    }, [statusAction])
    return(
        <DetailBusinessApprovedComponent
            onClickSave={null}
            // dataDetailWork = {dataDetailApprovedInfo}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}  
            statusWork={statusWork}
            closeDialog={closeDialog}
            request_id={request_id}
            handleDoneWork={handleDoneWork}
            handleCancelWork={handleCancelWork}
            handleRejectWork={handleRejectWork}
            openDialog={openDialog}
        />
    );
}
const mapStateToProps = (state) => ({

});
const mapDispatchToProps = (dispatch) => ({
    workActionCreators: bindActionCreators(workActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(DetailBusinessApproved);