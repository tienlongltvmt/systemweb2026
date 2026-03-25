import  React,{useState,useEffect} from 'react';
import DetailBusinessComponent from '@components/Admin/DetailBusiness';
import * as workActions from '@services/actions/work';
import * as personnelActions from '@actions/personnel';
import * as slaActions from '@actions/SLA';
import * as commentActions from '@actions/comment';
import * as chatActions from '@actions/chat';
import * as searchActions from '@actions/search';
import { getUserInfoAruze } from '@commons/storage';
import { withRouter } from 'react-router';
import { connect,useSelector,useDispatch } from 'react-redux';
import {PATH_ROUTE} from '@constants/pathRoute';
import {
    bindActionCreators, compose,
} from 'redux';
import {
    showIconImpact,showIconUrgency,
    showIconSecurity,convertNameGroup,toastFail,
    isTop3TimeStamp
} from '@commons/utils';
import {useHistory} from 'react-router';
import { useParams,useLocation } from 'react-router-dom';
import * as taskActions from '@actions/task';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import {downloadFileRequest }from '@services/apis/work';
import queryString from 'query-string';
import {getBubbleChatSession, setBubbleChatSession,removeBubbleSession} from '@commons/storage';
import { DEFAULT_DATA_SCROLL, DEFAULT_LIMIT } from '../../../constants/shared';
import {makeId} from "../../../commons/utils";

function DetailBusiness(props) {
    const {workActionCreators, personnelActionsCreators,searchActionCreators,
        slaActionCreators,commentActionCreators,chatActionCreators,
        taskActionCreators, departmentActionCreators,getfundCenterActionCreators,
        getCommitmentActionCeators, isReload,
    } = props;
    const [statusWork,setStatusWork] = useState(false);
    const [channelIDs,setChannelIds] = useState([]);
    const [visibleDialog,setVisibleDialog] = useState(false);
    const [typeDialog,setTypeDialog] = useState('');
    const [fileUpload, setFileUpload] = useState([]);
    const [txtMaxFile, setTxtMaxFile] = useState('');
    const [deliverableItem, setDeliverableItem] = useState(null);
    const [dataRequire,setDataRequire]= useState([]);
    const [dataUpdateWorkList,setDataUpdateWorkList]= useState([]);
    const [isWorkStartSuccess,setIsWorkStartSuccess]= useState(false);
    const [department,setDepartment] = React.useState([])

    // FETCH RESET
    useEffect(()=>{
        workActionCreators.actionResetParentDetail();
    },[])


    // let paramSrc = queryString.parse(props.location.search);
    const [dataComment,setDataComment] = useState({
        comment:'',
        files:[],
        errorFiles: [],
        fileRejections: [],
        isCheckfileMax: true,
        isCheckTypeFileNotSupported: true,
    });

    //selector
    const detailWork = useSelector(state=>state?.work?.dataWorkDetailContent);
    const detailWorkV2 = useSelector(state=>state?.work?.dataWorkDetailV2);
    const processWork = useSelector(state=>state?.work?.dataWorkDetail);
    const isWorkReassign = useSelector(state=>state?.work?.status?.isWorkReassign);
    const isReloadComment = useSelector(state=>state?.comment?.status?.isReload);
    const isReloadWork = useSelector(state=>state?.work?.status?.isReload);
    const isApproveSLA = useSelector(state=>state?.SLA?.status?.isApproveSLA);
    const isReloadSLA = useSelector(state=>state?.SLA?.status?.isReloadDetail);
    const statusSearch = useSelector(state => state.search.status);
    const dataSearch = useSelector(state => state.search.dataSearch) || [];
    const isStatusSuccessReject = useSelector(state => state.work.status.isRejectWork)

    const isCreateChatChannel = useSelector(state=> state?.chat?.status?.isCreateChatChannel);
    const dataListTask = useSelector(state => state.task.dataListTask) || [];
    const dataListTaskByRequestId = useSelector(state => state.task.dataListTaskByRequestId)
    //rocket chat
    const isCreateChannelRocket = useSelector(state=> state?.chat?.status?.isCreatedChannel);
    const countTotalChannelRocket = useSelector(state=> state?.chat?.countTotalChannelRocket);
    const dataGroupChat = useSelector(state=>state?.chat?.dataListChatChannel);
    const listChannelsSelected = useSelector(state=>state?.chat?.listChannelsSelected);
    const listMemberRocket =useSelector(state=>state?.chat?.listMemberRocket);
    const dataCreateChannel = useSelector(state=>state?.chat?.dataCreateChannel);

    const isSuccess  = useSelector(state => state.fundCenter.isSuccess);
    const [listFundAll, setListFundAll] = React.useState({page: 1, listData: [], hasMore: true});
    const statusFund = useSelector(state => state.fundCenter.status);
    const listFundCenter = useSelector(state => state.fundCenter.dataListFundCenter) || [];
    const [dataSearchAll, setDataSearchAll] = React.useState({page: 1, listData: [], hasMore: true});
    const [listCommitmentAll, setListCommitmentAll] = React.useState({page: 1, listData: [], hasMore: true});
    const statusCommitment = useSelector(state => state.commitment.status);
    const listCommitment = useSelector(state => state.commitment.dataListCommitment) || [];
    const statusWorks = useSelector(state => state.work.status);
    let params = useParams();
    let request_id =params?.id  ? parseInt(params?.id,10) :'';
    const userInfoAruze = getUserInfoAruze();
    const history =useHistory();

    const [listAcceptFiles, setlistAcceptFiles] = useState([]);
    const [listErrorFiles, setlistErrorFiles] = useState([]);
    const [listfileRejections, setlistfileRejections] = useState([]);
    const [isVisibleDone,setIsVisibleDone] = useState(false);
    const getFundCenter = (page = 1) => {
        getfundCenterActionCreators.getListFundCenter({
            login:userInfoAruze?.login,
            limit: DEFAULT_LIMIT,
            page: page
        });
    };
    const ChangePageDetail = (requestID,flag_approved) => {
        if (requestID && flag_approved) {
            return history.replace({pathname: `${PATH_ROUTE.detailBusinessApproved}/${requestID}`});  
        }
    };
    useEffect(() => {
        if(!_.isEmpty(detailWorkV2) && request_id === detailWorkV2.id){
            ChangePageDetail(request_id, detailWorkV2.flag_approved);
            
        }
    }, [detailWorkV2])

   

    const getCommitment = (page = 1) => {
        getCommitmentActionCeators.getListCommitment({
            login:userInfoAruze?.login,
            limit: DEFAULT_LIMIT,
            page: page
        });
    }

    useEffect(() => {
        const {isSearchFund , isSearchCommitment} = statusSearch;
        if (isSearchFund || isSearchCommitment) {
            setDataSearchAll(
                {
                    page: dataSearchAll.page,
                    listData: dataSearchAll.listData.concat(dataSearch),
                    hasMore: dataSearch.length < DEFAULT_LIMIT ? false : true
                }
            )
        }
    }, [statusSearch]);

    useEffect(()=>{
        if(statusWorks.isCalling===true){
            setIsWorkStartSuccess(false)
        }
    },[statusWorks.isCalling])
    useEffect(() => {
        taskActionCreators.resetTask();
    }, []);

    useEffect(()=>{
        if(processWork?.worklist &&
            processWork?.worklist.length>0){
            setDataRequire(processWork?.worklist);
        }
    },[processWork?.worklist]);

    useEffect(()=>{
        searchActionCreators.resetSearch();
        getDetailWork();
        getInfoSLA();
        getFundCenter();
        getCommitment();
        onClickSearchStaff('key_word','');
        getRequestDepartment();
    },[params,isSuccess]);
    useEffect(() => {
        if(processWork?.name){
            getListChannelByTopic(); //rocket chat
        }
    }, [processWork?.name])
    //rocket chat
    useEffect(() => {
        if(isCreateChannelRocket){
            getListChannelByTopic();
        }
    }, [isCreateChannelRocket]);

    useEffect(() => {
        if(listMemberRocket && listMemberRocket.length>0 && isCreateChannelRocket){
            inviteMemberJoinChannel();
        }
    }, [listMemberRocket,isCreateChannelRocket]);

    useEffect(() => {
        if(isReloadComment || isReloadSLA){
            getDetailWork();
        }
    }, [isReloadComment, isReloadSLA]);

    useEffect(() => {
        if(isWorkReassign){
            getDetailWork();
        }
    }, [isWorkReassign]);

    useEffect(() => {
        if(isReloadWork){
            getDetailWork()
        }
    }, [isReloadWork]);

    useEffect(() => {
        if(isApproveSLA){
            getInfoSLA();
        }
    }, [isApproveSLA]);

    useEffect(()=>{
        if(detailWork?.general_info){
            const {impact_id,urgency_id,security_level} = detailWork?.general_info;
            setStatusWork({
                urgency:showIconUrgency(urgency_id),
                impact:showIconImpact(impact_id),
                security:showIconSecurity(security_level)
            });
        }
    },[detailWork?.general_info]);

    useEffect(() => {
        return async()=>{
            handleUpdateWorkList();
        };
    }, []);
    const resetDataSearch = () => {
        setDataSearchAll(DEFAULT_DATA_SCROLL)
    }
    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(dataUpdateWorkList && dataUpdateWorkList?.length>0){
                handleUpdateWorkList();
            }
        }, 2000);
        return () => clearTimeout(timeOutId);
    }, [dataUpdateWorkList]);

    //setListFund
    useEffect(() => {
        const {isGetList} = statusFund
        if (isGetList) {
            setListFundAll
            (
                {
                    page: listFundAll.page,
                    listData: listFundAll.listData.concat(listFundCenter),
                    hasMore: listFundCenter.length < DEFAULT_LIMIT ? false : true
                }
            )
        }
    }, [statusFund])

    useEffect(() => {
        const {isGetList} = statusCommitment
        if (isGetList) {
            setListCommitmentAll
            (
                {
                    page: listCommitmentAll.page,
                    listData: listCommitmentAll.listData.concat(listCommitment),
                    hasMore: listCommitment.length < DEFAULT_LIMIT ? false : true
                }
            )
        }
    }, [statusCommitment])

    const handleDataSearch = (pageSearch) => {
        setDataSearchAll(
            {
                page: pageSearch,
                listData: dataSearchAll.listData,
                hasMore: dataSearchAll.hasMore
            }
        )
    }

    const handleChangefileRejections = (item)=> {
        setlistfileRejections([...listfileRejections, ...item])
    }

    //handleScroll
    const handleUpdatePage = (page, name, onSearch) => {
        if (name.includes('fund_center_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page)
            }
            if (listFundAll.hasMore && !onSearch) {
                setListFundAll(
                    {page: page,
                        listData: listFundAll.listData,
                        hasMore: listFundAll.hasMore})
                getFundCenter(page)
            }
        }
        if (name.includes('commitment_group_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page)
            }
            if (listCommitmentAll.hasMore && !onSearch) {
                setListCommitmentAll(
                    {page: page,
                        listData: listCommitmentAll.listData,
                        hasMore: listCommitmentAll.hasMore})
                getCommitment(page)
            }
        }
    }


    async function handleDownloadFile(attachmentID){
        const data =await downloadFileRequest({
            request_id,
            attachment_ids:[attachmentID]
        });
        const result = data?.data?.result;
        if(result?.RESULT == 'SUCCESS' && result?.list_file &&
            result?.list_file.length>0){
            result?.list_file.map(item=> {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();  // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        }
    };

    const fetchListMember =(channel_id)=>{
        const { getListChatMember} = chatActionCreators;
        getListChatMember({
            limit:100,
            page:1,
            channel_id
        });
    };
    const fetchListFileShared =(channel_id)=>{
        const { getFileShared} = chatActionCreators;
        getFileShared({
            limit:100,
            page:1,
            channel_id
        });
    };

    const inviteMember=({channel_ids, member_ids})=>{
        const {inviteMember} = chatActionCreators;
        if(channel_ids && channel_ids.length>0 &&member_ids&&
            member_ids.length>0){
            inviteMember({  member_ids,channel_ids  });
        }
    };

    const onClickSearchStaff = (key, value) => {
        if (key == 'key_word') {
            const {searchStaff} = searchActionCreators;
            searchStaff({
                limit:6, page:1,
                key_word:value
            });
        }
    };

    //ROCKET CHAT
    const getListChannelByTopic=()=>{
        if(processWork?.name && id){
            const topic = `REQ_${id}_${processWork?.name}`;
            const {getListChannelRocket}= chatActionCreators;
            getListChannelRocket({
                query:{
                    'topic':{'$regex':topic}
                },
                count:5,
                offset:0
            });
        }
    };

    const inviteMemberJoinChannel=()=>{
        const {inviteMemberChannelRocket}= chatActionCreators;
        const listMember = [];
        if(listMemberRocket && listMemberRocket.length>0 && dataCreateChannel?._id){
            listMemberRocket.map(item=>{
                listMember.push(item?._id);
            });
            inviteMemberChannelRocket({
                roomId:dataCreateChannel?._id,
                userIds:listMember
            });
        }
    };

    const handleListMemberByEmail = (list_user)=>{
        const {getAllMemberRocket}= chatActionCreators;
        return getAllMemberRocket({
            fields:{
                active:false,
                name:false,
                roles:false,
                avatarETag:false
            },
            query:{
                'emails.address':{
                    '$in':list_user
                }
            }
        });
    };

    const createChannelRocket =({name,list_user})=>{
        if(Array.isArray(dataGroupChat) && dataGroupChat.length<5
            && processWork?.name && request_id){
            const {fetchCreateChannelRocket}= chatActionCreators;
            const topic = `REQ_${request_id}_${processWork?.name}`
            handleListMemberByEmail(list_user);
            const uniqueId = makeId(5);
            return fetchCreateChannelRocket({
                name:name + "_" + uniqueId,
                topic:name,
                members:[],
                readOnly:false,
                extraData:{
                    broadcast:false,
                    encrypted:false,
                    topic,
                    description:name,
                }
            })
        }};

    //getlist member rocketchat
    const searchMemberRocket=(key,value)=>{
        const {searchMemberRocket} =chatActionCreators;
        searchMemberRocket({
            selector:{
                term:value
            }
        });
    };
    //
    const openDialog=(key)=>{
        setVisibleDialog(true);
        setTypeDialog(key);
        if(key ==='rating'){
          getListRequestDeparment(request_id)
        }
    };

    const closeDialog=()=>{
        setVisibleDialog(false);
        setTypeDialog('key');
        getDetailWork();
        getInfoSLA();
        const { actionResetListDepartmentEvalution } = workActionCreators
       actionResetListDepartmentEvalution()
    };


    useEffect(()=>{
        if(isStatusSuccessReject){
            setVisibleDialog(false);
            searchActionCreators.resetSearch();
            getDetailWork();
            getInfoSLA();
            getFundCenter();
            getCommitment();
            getRequestDepartment();
        }
    },[isStatusSuccessReject])

    useEffect(()=> {
        setDataComment({
            ...dataComment,
            files :listAcceptFiles,
            errorFiles:listErrorFiles,
            fileRejections: listfileRejections,
            isCheckfileMax: listErrorFiles?.length > 0,
        });
    }, [listAcceptFiles, listErrorFiles, listfileRejections])

    const handleDataComment = (key,value, remove)=>{
        let listAgree = [];
        let listError = []
        if(key === "files"){
            if (!_.isEmpty(value)) {
                value.map(item => {
                    if(item.size > 104857600){
                        listError = [...listError, item]
                        setTxtMaxFile('File sẽ không được gửi do vượt quá 100MB')
                    }else{
                        listAgree = [...listAgree, item]
                    }
                })
                if(remove){
                    setlistErrorFiles([]);
                    setlistAcceptFiles([...listAgree]);
                    setlistfileRejections([])
                    setDataComment({
                        ...dataComment,
                        isCheckfileMax: false,
                        isCheckTypeFileNotSupported: false,
                    });
                    } else {
                    setlistErrorFiles([...listErrorFiles, ...listError])
                    setlistAcceptFiles([...listAcceptFiles, ...listAgree])
                }

            }else{
                setDataComment({
                    ...dataComment,
                    files :value,
                    errorFiles:[],
                    isCheckfileMax: false,
                });
            }
        }
        if(key === "comment"){
            setDataComment({
                ...dataComment,
                comment :value,
            });
        }
    };

    const onClickUploadComment =()=>{
        const {createComment} = commentActionCreators;
        if(dataComment?.comment|| dataComment?.files.length>0){
            const params ={
                login:userInfoAruze?.login,
                request_id,...dataComment,
            };
            setDataComment({
                comment:'',
                files:[],
                errorFiles:[],
                fileRejections: [],
                isCheckfileMax: false,
                isCheckTypeFileNotSupported: false,
            });
            setlistAcceptFiles([]);
            setlistErrorFiles([]);
            setlistfileRejections([]);
            createComment(params);
        }
    };

    const handleCheckFileMax = (bool, check)=> {
        setDataComment({
            ...dataComment,
            isCheckfileMax: bool,
        })
        if(check) {
            setlistErrorFiles([]);
        }
    }
    const handleCheckTypeSupported = (bool, check)=> {
        setDataComment({
            ...dataComment,
            isCheckTypeFileNotSupported: bool,
        })
        if(check) {
            setlistfileRejections([]);
        }
    }

    const handleChangeDataWorkList = (key) => {
        let dataTmp = [...dataRequire];
        dataTmp[key].completed = !dataTmp[key].completed;
        setDataUpdateWorkList(dataTmp);
        return setDataRequire(dataTmp);
    };

    const handleCallPopupDone = (key) =>{
        setIsVisibleDone(true);
        setTypeDialog(key)
    }

    const handleActionsWork =(key)=>{
        switch (key) {
            case 'reassignment':
            case 'refuse':
            case 'confirmCompleted':
            case 'refuseCompleted':
            case 'inviteRate':
            case 'rating':
            case 'approveSLA':
            case 'changeTimeComplete':
            case 'updateResult':
            case 'expertise':
                return openDialog(key);

            case 'receive':
            case 'sendProfile':
                return handleReceiveWork();

            case 'cancel':
                return handleCancelWork();

            case 'completed':
                return handleCallPopupDone(key);

            case 'cloneWork':
                return handleCloneWork();

            case 'save':
                return handleActiveWork();

            case 'continue':
                return handleContinueWork();

            case 'completed10':
                return handleCallPopupDone(key);

            default:
                break;
        }

    };
    // get department
    const getRequestDepartment =()=>{
        departmentActionCreators.getListDepartment({
            login:userInfoAruze?.login,
            limit: 100,
            page: 1
        });
    };
    const getRequestDetail =()=>{
        const {workDetailContent,getWorkDetail, getWorkDetailV2,getDetailApprovedInfo} = workActionCreators;
        getWorkDetail({request_id, type_api:'web'});
        getWorkDetailV2({
          login: userInfoAruze?.login,
          id: request_id,
          org_level: 4    // level phòng ban để group
        })
    };

    const getDetailWork =()=>{
        const {workDetailContent,getWorkDetail, getWorkDetailV2} = workActionCreators;
        workDetailContent({request_id});
        getWorkDetail({request_id,
            type_api:'web'});
        getWorkDetailV2({
            login: userInfoAruze?.login,
            id: request_id,
            org_level: 4    // level phòng ban để group
            })
    };

    //update Worklist
    const handleUpdateWorkList =()=>{
        const dataTmp =dataUpdateWorkList;
        const {updateWorkList} = workActionCreators;
        let worklist_ids = [];
        if(dataTmp && Array.isArray(dataTmp)&& dataTmp.length>0){
            dataTmp.map(item=>{
                worklist_ids.push({
                    worklist_id:item?.id,
                    completed:item?.completed ? 1 : 0
                });
            });
            updateWorkList({
                worklist_ids,
            });
        }
    };

    //action validation
    const handleValidationWork =(data)=>{
        const {actionValidationWork} = workActionCreators;
        actionValidationWork({
            request_id,
            reason:data?.reason,
            flag_ok:data?.flag_ok
        });
    };

    //action refuse done
    const handleRefuseDoneWork =(data)=>{
        const {actionRefuseDoneWork} = workActionCreators;
        actionRefuseDoneWork({
            request_id,
            comment:data?.comment
        });
    };

    //action done
    const handleDoneWork =(reason)=>{
        const {actionDoneWork} = workActionCreators;
        actionDoneWork({
            personal_attitude:'0',
            quality_of_work:'0',
            comment:'',
            request_id,
            done_reason:reason
        });
    };

    //action continue
    const handleContinueWork =()=>{
        const {actionContinueWork} = workActionCreators;
        actionContinueWork({request_id});
    };
    //action active
    const handleActiveWork =()=>{
        const {actionActiveWork} = workActionCreators;
        actionActiveWork({request_id});
    };
    //
    const handleCloneWork =()=>{
        const {cloneWork} = workActionCreators;
        cloneWork({request_id});
        const request_type = _.get(processWork, 'type', '');
        request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
        request_type === 'cms' && history.push(PATH_ROUTE.createProfile);
        request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
    };

    const handleReceiveWork =()=>{
        const {workStart} = workActionCreators;
        workStart({
            login:userInfoAruze?.login,
            request_ids:[+request_id],
        });
        setIsWorkStartSuccess(true)
    };

    const handleCancelWork =()=>{
        const {workCancel} = workActionCreators;
        workCancel({request_id});
    };

    const handleRejectWork = (data) =>{
        const { comment } = data
        const {rejectWorkAction } = workActionCreators
        const payload = {
                login:userInfoAruze.login,
                request_id:request_id,
                comment:comment
        }

        rejectWorkAction(payload)
    }
    const handleCompleteWork =(wait_done_reason)=>{
        const {waitRate} = workActionCreators;
        if(processWork?.deliverables){
            const currentIndex = processWork?.deliverables.findIndex((item=>item?.completed === false));
            if(currentIndex !== -1){
                toastFail('Bạn chưa cập nhật đủ các Kết quả')
            }else{
                const payload = {request_id,wait_done_reason,login:userInfoAruze.login}
                waitRate(payload);
            }
        }
    };

    const  handleChangeCreateSubtask=()=>{
        history.push({pathname: `${PATH_ROUTE.createSubrequest}/${request_id}`,state:{type:detailWorkV2 && detailWorkV2?.type}});
    };
    const  handleChangeBudgetAdvance=()=>{
        history.push({pathname: `${PATH_ROUTE.createSubTaskCMS}/${request_id}`,state:{type:detailWorkV2 && detailWorkV2?.type}});
    };

    //odoo chat
    const handleShowChat = (channel) => {
        const listTmp=[...listChannelsSelected];
        const timeShow= new Date().getTime();
        const checkUnique = listTmp.findIndex(item=>item?.channel_id === channel?.channel_id);
        if(checkUnique===-1){
            return handleSaveChannelSelected([...listTmp,{...channel,isHidden:false,showAt:timeShow}]);
        }else{
            if(!isTop3TimeStamp(listTmp[checkUnique].showAt,listTmp,listTmp[checkUnique]?.isHidden)){
                listTmp[checkUnique].showAt=timeShow;
                listTmp[checkUnique].isHidden=false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };
    //rocket chat
    const handleSaveChannelSelected = (data)=>{
        const {updateChannelSelectedLocal} = chatActionCreators;
        updateChannelSelectedLocal(data);
        //rocket chat
        // if(paramSrc?.type =='rocketchat'){
        setBubbleChatSession(data);
        // }
    };

    const handleShowRocketChat = (channel) => {
        const listTmp=[...listChannelsSelected];
        const timeShow= new Date().getTime();
        const checkUnique = listTmp.findIndex(item=>item?._id === channel?._id);
        if(checkUnique===-1){
            return handleSaveChannelSelected([...listTmp,{...channel,isHidden:false,showAt:timeShow,isMaximize:false}]);
        }else{
            if(!isTop3TimeStamp(listTmp[checkUnique].showAt,listTmp,listTmp[checkUnique]?.isHidden)){
                listTmp[checkUnique].showAt=timeShow;
                listTmp[checkUnique].isHidden=false;
                listTmp[checkUnique].isMaximize=false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };

    //odoo chat
    const handleCloseChat = (channelID) => {
        const listTmp=[...listChannelsSelected];
        const itemTmp = listTmp.findIndex(item=>item?.channel_id ==channelID);
        if(itemTmp!==-1){
            listTmp[itemTmp].isHidden=true;
            listTmp[itemTmp].showAt=false;
        }
        return handleSaveChannelSelected(listTmp);
    };

    const onClickSave = (event) => {
        // todo
    };

    // refuse
    const onClickSaveRefuse = (data) => {
      handleRejectWork(data)
    };
    // refuse end

    // reAssiagn
    // const getListStaff=()=>{
    //     const {getListPersonnel} = personnelActionsCreators;
    //     getListPersonnel({
    //         limit:100,
    //         page:1
    //     });
    // };

    const onClickSaveReAssignment = (data) => {
        workActionCreators.workReassign({
            login: userInfoAruze?.login,
            user_id: parseInt(data.user_id?.value),
            request_id: request_id,
            assign_department: parseInt(data?.assign_department.value),
            comment: data.comment
        });
    };
    const onSearchUser = (data) => {

    };
    // update work

    const workContent = useSelector(state => state.work.dataWorkDetailContent); // chi tietnoi dung cong viec
    const workDetail = useSelector(state => state.work.dataWorkDetail); // chi tiet cong viec
    const statusWorkUpdate = useSelector(state => state.work.status);
    const InfoSLA = useSelector(state => state.SLA.dataInfoSLA);
    const statusSLA = useSelector(state => state.SLA.status);

    const onClickUpdateWork = (data) => {
        // eslint-disable-next-line no-undef
        const formDataUpdate = new FormData();
        formDataUpdate.append('login', userInfoAruze?.login);
        formDataUpdate.append('deliverables_id', deliverableItem.id);
        formDataUpdate.append('result', data.result);
        formDataUpdate.append('completed', data.completed);

        if (!_.isEmpty(fileUpload)) {
            for (let i = 0; i < fileUpload.length; i++) {
                formDataUpdate.append('file', fileUpload[i]);
            }
        }

        workActionCreators.updateWorkResult(formDataUpdate);
    };
    const getDataDeliverable = (dataDeliverable) => {
        setDeliverableItem(dataDeliverable);
    };

    const handleChangeFileUpdateWork = (listFile) => {
        setFileUpload(listFile);
    };

    // danh gia cong viec
    const onClickWorkRate = (data) => {
        //
    };

    const getProposeSla = ()=>{
        const {getDetailProposeSla} = workActionCreators;
        getDetailProposeSla({
            request_id
        });
    };
    // duyet sla
    const getInfoSLA = () => {
        slaActionCreators.infoSLA({
            login: userInfoAruze?.login,
            request_id: request_id
        });
    };
    const submitChangeSLA = (data, reason_reject='') => {
        slaActionCreators.approveSLA({
            login: userInfoAruze?.login,
            request_id: request_id,
            flag_action: data, // approve || refuse
            reason_reject: reason_reject
        });
    };

    useEffect(() => {
        if (detailWork?.general_info?.type_id?.id && detailWork?.general_info?.category_id?.id && processWork?.type ) {
            const { category_id, type_id, assign_department_id, urgency_id,project
            } = detailWork?.general_info;
            const {attribute_web} = detailWork;
            const convertAttribute = async () => {
                let list_attribute_id = [];
                let list_attribute_value_id = [];
                const list_attribute = await _.isEmpty(attribute_web)
                    ? []
                    : attribute_web.map((attr) => {
                        list_attribute_id = list_attribute_id.concat(attr.attribute_id);
                        return list_attribute_id;
                    });

                const list_attribute_value = await _.isEmpty(attribute_web)
                    ? []
                    : attribute_web.map((attr) => {
                        !_.isEmpty(attr?.attribute_value) && (
                            attr?.attribute_value.map(attrValue => {
                                list_attribute_value_id = list_attribute_value_id.concat(attrValue?.attribute_value_id);
                                return list_attribute_value_id;
                            })
                        );
                        return list_attribute_value_id;
                    });
                // taskActionCreators.getListTask({
                //     login: userInfoAruze?.login,
                //     request_type: _.get(processWork, 'type', ''),
                //     project_management_id: false,
                //     project_id: _.isInteger(detailWork?.project?.id) ? detailWork?.project?.id : false,
                //     assign_department: _.isInteger(assign_department_id) ? assign_department_id : false,
                //     type_id: parseInt(type_id?.id),
                //     category_id: parseInt(category_id?.id),
                //     attribute_value_ids: _.isEmpty(list_attribute_value_id) ? [] : list_attribute_value_id,
                //     default_urgency: urgency_id,
                //     attribute_ids: _.isEmpty(list_attribute_id) ? [] : list_attribute_id
                // });
                return {
                    list_attribute_value: list_attribute_id,
                    list_attribute: list_attribute_value_id
                };
            };

            convertAttribute();

            // if (_.isInteger(processWork?.parent_info?.id)) {
            //     taskActionCreators.getListSubTaskByRequestId({
            //         login: userInfoAruze.login,
            //         request_id: processWork?.parent_info.id
            //     })
            // } else {
            //     convertAttribute()
            // }

            departmentActionCreators.getListDepartmentByServiceId({
                login: userInfoAruze?.login,
                filter_domain_service: Number(detailWork?.general_info?.service_id?.id),
                limit: 100,
                page: 1
            });
        }
    }, [detailWork, processWork]);

    // useEffect(()=>{
    //     const {isUpdateWorkResult} = statusWorkUpdate;
    //     if(isUpdateWorkResult) {

    //         if (!_.isEmpty(fileUpload)) {
    //             workActionCreators.resetWork();
    //             const emailLogin =  userInfoAruze?.login;
    //             // eslint-disable-next-line no-undef
    //             const formDataUploadFile = new FormData();
    //             formDataUploadFile.append('deliverables_id', deliverableItem.id);
    //             formDataUploadFile.append('login', emailLogin);

    //             for (let i = 0; i < fileUpload.length; i++) {
    //                 formDataUploadFile.append('file', fileUpload[i]);
    //             }
    //             setTimeout(() => {
    //                 workActionCreators.uploadFileWorkResult(formDataUploadFile);
    //             }, 3000);
    //         }
    //     }
    // },[statusWorkUpdate]);

       useEffect(()=>{
        if(detailWorkV2) return handleGetDataParent(detailWorkV2?.parent_id?.id)
    },[detailWorkV2])

    const handleGetDataParent = (id) =>{
        const { actionGetParent }= workActionCreators
        actionGetParent({ login:userInfoAruze?.login,id,org_level:4})
    }
 
    const getListRequestDeparment  = (request_id) =>{
        const { getRequestDeparmentAction } = workActionCreators
        getRequestDeparmentAction({login:userInfoAruze.login,request_id})
    }

    useEffect(() => {
        if(request_id){
            getListFile(request_id)
        }
    }, [request_id])
    const getListFile = (id) =>{
            const { getAttchmentFiles } = workActionCreators
            getAttchmentFiles({login:userInfoAruze.login,request_id:id})
    }

    useEffect(()=>{
        if(Array.isArray(department) && department.length > 0){
            handleGetDetail(department)
        }
    },[department])
    
    const handleGetDetail = (data)=>{
        const { actionGetEvalutionByDepartment } = workActionCreators
     const convertDepartment = convertDepartmentList.filter(item=>data.indexOf(item.label) !== -1).map(item=>item.id)
     //todo
     const payload = {
         login:userInfoAruze.login,
         request_id:request_id,
         departments:convertDepartment
     }
    actionGetEvalutionByDepartment(payload)
    }

    const listDepartment = useSelector((s)=>s.work.dataRequestListDeparment)
    
    const convertDepartmentList =  Array.isArray(listDepartment?.department_list) && listDepartment?.department_list?.length > 0 ?  listDepartment?.department_list?.map((item)=>{
        return {
            id:item.id,
            value:item.id,
            label:item.name
        }
    }) : []
    
    useEffect(()=>{
        if(convertDepartmentList && Array.isArray(convertDepartmentList) && convertDepartmentList.length === 1){
         const item = convertDepartmentList.map(i=>i.label)
         if(department.length > 0) return
          return setDepartment(item)
        }
    },[convertDepartmentList])

    const closeDoneDialog = () =>{
        setIsVisibleDone(false)
    }

    return(
        <DetailBusinessComponent
            typeDetail={typeDetail}
            onClickSave={onClickSave}
            handleShowChat={handleShowRocketChat}
            // handleCloseChat={handleCloseChat}
            dataDetailWork = {detailWork}
            detailWorkV2={detailWorkV2}
            processWork={processWork}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            statusWork={statusWork}
            txtMaxFile ={txtMaxFile}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
            onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
            onSearchUser={onSearchUser}
            onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
            getDataDeliverable={getDataDeliverable}
            deliverableItem={deliverableItem}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            onClickWorkRate={onClickWorkRate} // danh gia cong viec
            submitChangeSLA={submitChangeSLA}
            InfoSLA={InfoSLA}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={dataComment}
            isReload={isReloadComment}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            listChannelSelected={listChannelsSelected}
            fetchListMember={fetchListMember}
            fetchListFileShared={fetchListFileShared}
            onClickSearchStaff={onClickSearchStaff}
            inviteMember={inviteMember}
            request_id={request_id}
            createGroupChat={createChannelRocket}
            dataListTask={dataListTask}
            dataListTaskByRequestId={dataListTaskByRequestId}
            handleUpdateWorkList={handleUpdateWorkList}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            dataRequire={dataRequire}
            handleChangeDataWorkList={handleChangeDataWorkList}
            handleChangeCreateSubtask={handleChangeCreateSubtask}
            handleChangeBudgetAdvance={handleChangeBudgetAdvance}
            handleDownloadFile={handleDownloadFile}
            searchMemberRocket={searchMemberRocket}
            handleUpdatePage={handleUpdatePage}
            listFundAll={listFundAll} // don vi nhan ngan sach
            listCommitmentAll={listCommitmentAll} // nhom chi phi
            dataSearchAll={dataSearchAll}
            resetDataSearch={resetDataSearch}
            openPopupLoading={isWorkStartSuccess}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            handleCompleteWork={handleCompleteWork}
            closeDoneDialog={closeDoneDialog}
            isVisibleDone={isVisibleDone}
            handleDoneWork={handleDoneWork}
        />
    );
}
const mapStateToProps = (state) => ({
});
const mapDispatchToProps = (dispatch) => ({
    workActionCreators: bindActionCreators(workActions, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions,dispatch),
    slaActionCreators: bindActionCreators(slaActions, dispatch),
    commentActionCreators:bindActionCreators(commentActions,dispatch),
    chatActionCreators :bindActionCreators(chatActions,dispatch),
    searchActionCreators:bindActionCreators(searchActions, dispatch),
    taskActionCreators: bindActionCreators(taskActions, dispatch),
    departmentActionCreators : bindActionCreators(departmentAction, dispatch),
    getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
    getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(DetailBusiness);