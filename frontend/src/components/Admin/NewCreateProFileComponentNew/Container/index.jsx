import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, useDispatch, useSelector, useStore } from 'react-redux';
import { useHistory, useLocation, useParams, withRouter } from 'react-router';
import { useState, useEffect } from 'react';
import * as _ from 'lodash';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';  
import * as uploadFileAction from '@actions/uploadFile';
import * as taskAction from '@actions/task';
import { getUserInfoAruze, setBubbleChatSession } from '@commons/storage';
import * as personnelActions from '@actions/personnel';
import NewCreateProFileNew from '@components/Admin/NewCreateProFileComponentNew/index';
import * as getListRequestAction from '@actions/configurationTopic';
import * as chatActions from '@actions/chat';
import * as commentActions from '@actions/comment';
import * as slaActions from '@actions/SLA';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import * as workFlowActions from '@actions/workflow';
import {makeId} from "../../../../commons/utils";
import { convertNameGroup, isTop3TimeStamp, toastFail } from '@commons/utils';
import { downloadFileRequest, getWorkStartApi } from '@services/apis/work';
import {getAllMemberRocketApi} from '@services/apis/chat';
import {omit} from "lodash";
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringLocalToISOUTC } from '@constants/shared';

const NewCreateProFileContainerNew = (props) => {
  const {
    getConfigInfoActionCreators,
    getThemeActionCreators,
    getCategoryActionCreators,
    getReasonActionCreators,
    getfundCenterActionCreators,
    getCommitmentActionCeators,
    departmentActionCreators,
    workActionCreators,
    topicActionsCreators,
    UploadFileActionCreators,
    taskActionCreators,
    personnelActionsCreators,
    commentActionCreators,
    searchActionCreators,
    chatActionCreators,
    slaActionCreators,
    commonActionCreators,
    workFlowCreators
  } = props;
  const history = useHistory()
  const dispatch = useDispatch();
  // account hiện tại
  const currentUser = getUserInfoAruze()?.login;
  const userInfoAruze = getUserInfoAruze();
  const [changeData, setChangeData]= useState({})

  const [serviceId, setServiceId] = useState(null);
  const [typeId, setTypeId] = useState(null);
  const [categoryId, setCategoryId] = useState(null);
  const [partnerDepartmentId, setPartnerDepartmentId] = useState(null);
  const [listAttachments, setListAttachments]= useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fileUpload, setFileUpload] = useState([]);
  const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const detailWork = useSelector((state) => state?.work?.dataWorkDetailContent);

  const statusCommon = useSelector(s => s.common.status)
  const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
  const processWork = processWorkResponse?.DATA?.DATA;
  const dataBakupRef = React.useRef({});
  const [dataForEdit,setDataForEdit] = useState({});
  const dataDetailRate = useSelector((state=>state.common.dataDetail))
  // add group chat
  const dataGroupChat =useSelector(state=>state?.chat?.dataListChatChannel);
  const attributesList = useSelector(
    (state) => state.configTopic.listAttributes
  );
  const InfoSLA = useSelector((state) => state.SLA.dataInfoSLA);
  const dataCreateChannel = useSelector(state=>state?.chat?.dataCreateChannel);

  const listChannelsSelected = useSelector(
    (state) => state?.chat?.listChannelsSelected
  );
  const [listFundAll, setListFundAll] = React.useState({
    page: 1,
    listData: [],
    hasMore: true,
  });
  const [listCommitmentAll, setListCommitmentAll] = React.useState({
    page: 1,
    listData: [],
    hasMore: true,
  });
  const [dataSearchAll, setDataSearchAll] = React.useState({
    page: 1,
    listData: [],
    hasMore: true,
  });
  const listDepartment = dataDetailRate.DATA;
  const isStatusSuccessReject = useSelector(
    (state) => state.work.status.isRejectWork
  );

  const dataListTaskByRequestId = useSelector(
    (state) => state.task.dataListTaskByRequestId
  );
  const dataListTask = useSelector((state) => state.task.dataListTask) || [];
  const isReloadComment = useSelector(
    (state) => state?.comment?.status?.isReload
  );
  const isCreateChannelRocket = useSelector(state=> state?.chat?.status?.isCreatedChannel);
  const listMemberRocket =useSelector(state=>state?.chat?.listMemberRocket);
  const listTheme = useSelector((state) => state.theme.dataListTheme);
  const [idClone,setIdClone] = useState(null)
  const [statusWork, setStatusWork] = useState(false);
  const [visibleDialog, setVisibleDialog] = useState(false);
  const [typeDialog, setTypeDialog] = useState('');
  const [txtMaxFile, setTxtMaxFile] = useState('');
  const [deliverableItem, setDeliverableItem] = useState(null);
  const [dataRequire, setDataRequire] = useState([]);
  const [dataUpdateWorkList, setDataUpdateWorkList] = useState([]);
  const [isWorkStartSuccess, setIsWorkStartSuccess] = useState(false);
  const [department, setDepartment] = React.useState([]);
  const [isVisibleDone, setIsVisibleDone] = useState(false);
  const [currentId, setCurrentId] = useState('');
  const [serviceChangeID, setServiceChangeID] = useState('');
  const [dataComment, setDataComment] = useState({
    comment: '',
    files: [],
    errorFiles: [],
    fileRejections: [],
    isCheckfileMax: true,
    isCheckTypeFileNotSupported: true,
  });
  const [listAcceptFiles, setlistAcceptFiles] = useState([]);
  const [listErrorFiles, setlistErrorFiles] = useState([]);
  const [listfileRejections, setlistfileRejections] = useState([]);
  const [errorElementId,setErrorElementId] = useState('') 

  const listNewAttribute =
    Array.isArray(attributesList.attribute) &&
    attributesList.attribute.length > 0
      ? attributesList.attribute
      : [];
  const listConvertAttribute =
    listNewAttribute.length > 0
      ? listNewAttribute.map((item) => {
          return {
            id: item?.attribute_id,
            label: item?.attribute,
            value: item?.attribute_id,
            value_ids:
              Array.isArray(item?.value_ids) &&
              item?.value_ids?.length > 0 &&
              item?.value_ids.map((v) => {
                return {
                  id: v?.id,
                  label: v?.name,
                  value: v?.id,
                };
              }),
          };
        })
      : [];
  const budgetRecods = useSelector((s) => s.work.listFundCode);
  const listBudgetRecords = budgetRecods?.DATA;
  const { id } = useParams();
  let request_id = +id;
  const [isFund,setIsFund] = useState(false)

  const location = useLocation();
  const { state } = location;

  useEffect(() => {
    if (id) {
      getWorkDetail(+id);
    }
  }, [id]);

  useEffect(()=>{
    if(detailWorkV2 && Object.keys(detailWorkV2)?.length > 0 && detailWorkV2?.flag_approved === true){
      getDetailApproved(+id)
    }
  },[detailWorkV2])
  const getDetailApproved = (request_id) =>{
    const {
      getDetailApprovedInfo,
    } = workActionCreators;
    getDetailApprovedInfo({ request_id });
  }

  const getWorkDetail = (request_id) => {
    const {
      getWorkDetailNewV2,
    } = workActionCreators;
    // reset action common
    commonActionCreators.actionRestDataSearch();
    commentActionCreators.actionResetDataComment();
    // workDetailContent({ request_id });
    // getWorkDetail({ request_id, type_api: 'web' });
    // getWorkDetailV2({
    //   login: currentUser,
    //   id: +request_id,
    //   org_level: 4, // level phòng ban để group
    // });
    getWorkDetailNewV2({
      login: currentUser,
      id: +request_id,
      org_level: 4, // level phòng ban để group
      type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : ''
    });
  };

 // useEffect(() => {
  //   if (detailWorkV2 && detailWorkV2?.parent_id && detailWorkV2?.parent_id?.id)
  //     return handleGetDataParent(detailWorkV2?.parent_id?.id);
  // }, [detailWorkV2]);

  // const handleGetDataParent = (id) => {
  //   const { actionGetParent } = workActionCreators;
  //   actionGetParent({ login: currentUser, id:+id, org_level: 4 });
  // };
  const workStatus = useSelector((state) => state.work.status);

  useEffect(() => {
    // get data clone TODO
    const { isCloneWork } = workStatus;
    if (isCloneWork) {
      getWorkDetail(state && state?.id ? state?.id : idClone ? +idClone : null);
      workActionCreators.resetWork();
    }
  }, [workStatus]);


  useEffect(() => {
    if (detailWork && Object.keys(detailWork).length > 0)
      return convertDataDetail(detailWork);
  }, [detailWork]);
  const convertDataDetail = (data) => {
    setServiceId(data.general_info?.service_id?.id);
    setTypeId(data.general_info?.type_id?.id);
  };

  // set isFund

  useEffect(()=>{
    if(listTheme && detailWork && Object.keys(detailWork)?.length > 0 ){
      const { general_info } = detailWork
      const { type_id } = general_info
      const { id } = type_id
      const is_fund = Array.isArray(listTheme) && listTheme?.length > 0 && listTheme.find((i)=>i.id === id)?.is_fund;
      setIsFund(is_fund)
    }
  },[listTheme,detailWork])
  // Effect các list không điều kiện

  useEffect(() => {
    getListDataService();
  }, []);
  // refactor call api
  useEffect(()=>{
    if(isFund){
      getListDataUnConditioned();
      getListReason();
    }
  },[isFund])
  const getListDataUnConditioned = () => {
    const { getListFundCenter } = getfundCenterActionCreators;
    const { getListDepartment } = departmentActionCreators;
    const { getListReason } = getReasonActionCreators;
    const { getListCommitment } = getCommitmentActionCeators;
    const payload = {
      login: currentUser,
      limit: 100, // todo next page select
      page: 1,
    };
    getListFundCenter(payload);
    getListReason(payload);
    getListCommitment(payload);
    getListDepartment(payload);
  };

  // func lấy nhóm chức năng
  const getListDataService = () => {
    const { getConfigInfo } = getConfigInfoActionCreators;
    const payload = {
      login: currentUser,
      config_type: 'service', // cms => ho so, service desk => dich vu ho tro, task => giao việc
      limit: 100, // todo next page select
      page: 1,
    };
    getConfigInfo(payload);
  };

  // effect get list chức năng nhiệm vụ
  useEffect(() => {
    if (serviceId) {
      const payloadTest = {
        login: currentUser,
        type_menu: 'cms',
        service_ids: [parseInt(serviceId)],
        limit: 100, // todo next page select
        page: 1,
      }
      getListDataTheme(payloadTest);
     }
    }, [serviceId]);
    const getListDataTheme = (payload) => {
      const { getListThemeGroupBy } = getThemeActionCreators;
      getListThemeGroupBy(payload);
    };
  // effect get list lcv , thuộc tính

  useEffect(() => {
    if (typeId) {
      handleGetListDataByTypeId(typeId);
    }
  }, [typeId]);

  const handleGetListDataByTypeId = (id) => {
    // action dispatch get value
    const { getUrgencyConfig, getImpactConfig, getAttributeConfig } =
      getConfigInfoActionCreators;

    const { getListCategory } = getCategoryActionCreators;
    const payload = {
      login: currentUser,
      limit: 100,
      page: 1,
      type_menu: 'cms',
      request_type: 'cms',
      type_id: +id,
    };

    // call dispatch
    getListCategory(payload);
    getUrgencyConfig({ ...payload, config_type: 'urgency' });
    getImpactConfig({ ...payload, config_type: 'impact' });
    getListAttributes(+id);
  };
  // effect get list người chủ trì
  useEffect(() => {
    if (partnerDepartmentId) {
      handleGetListUserByDepartmentId(partnerDepartmentId);
    }
  }, [partnerDepartmentId]);

  const handleGetListUserByDepartmentId = (id) => {
    const { getUserDepartment } = departmentActionCreators;
    const payload = {
      login: currentUser,
      limit: 50,
      partner_department_id: Number(id),
      page: 1,
    };
    getUserDepartment(payload);
  };
  const onClickSave = (values) => {
    if (typeDialog === '' && !visibleDialog && typeDialog !== 'chat') {

      const {fund_lines=[],fund_reason_id} = dataForEdit;
      const fund_lines_payload = fund_lines.map((e)=>{
        const { amount_fund = 0 , amount_related_fund = 0 ,amount_advance = 0 ,amount_related_advance = 0} = e
        const ob = {
          ...e,
          amount_fund: amount_fund - amount_related_fund,
          amount_advance: amount_advance - amount_related_advance,
          fund_center_id: e?.fund_center_id?.id,
          commitment_group_id: e?.commitment_group_id?.id,
          fund_id:e?.fund_id?.id,
        }
        return omit(ob,["request"]);
      })
      const fund_reason_id_payload = values?.fund_reason_id.id;

      const {attachments: attachmentsOriginal = []} = dataBakupRef.current;
      const {attachments: attachmentsRemain =[]} = dataForEdit;
      let to_delete_attachment_ids =[];
       attachmentsOriginal.forEach((e) =>{
        const find = attachmentsRemain.find(file => file.id === e.id);
        if(!find) to_delete_attachment_ids.push(e.id);
      }) ;

      const payloadWork ={
        request_id: id ? id : null,
        login: currentUser,
        data: {
          ...changeData,
          fund_lines:fund_lines_payload,
          fund_reason_id:fund_reason_id_payload,
          to_delete_attachment_ids,
          assign_department_id: values?.department_id?.value ? Number(values?.department_id?.value) : false,
          user_id: values?.user_id?.value ?Number(values?.user_id?.value) : false,
          deadline_date: convertDateStringLocalToISOUTC(values?.deadline_date), // deadline 'YYYY-MM-DD HH:mm:ss'
        }
      }
      if(!values?.department_id?.value){
        delete payloadWork.data.assign_department_id
      }
      if(!values?.user_id?.value){
        delete payloadWork.data.user_id
      }
      if(!values?.deadline_date){
        delete payloadWork.data.deadline_date
      }
      workActionCreators.actionUpdateProfile(payloadWork);

    }
  }
  // depend_ons : update_work
  useEffect(()=>{
    if(workStatus.isEditProfileSuccess){
      handleUploadToServer()
    }
  },[workStatus])
  // upload file to server
  const handleUploadToServer = () => {
    if(listAttachments.length > 0){
      const formDataAttachments = new FormData();
      formDataAttachments.append('login', currentUser);
      formDataAttachments.append('request_id', id ? id: null);
      for (let i = 0; i < listAttachments.length; i++) {
          formDataAttachments.append('file', listAttachments[i]);
      }
      UploadFileActionCreators.upLoadFile(formDataAttachments);
      setListAttachments([]);
    }
  }
  
  const getListReason = () => {
    const { actionGetListFundReason } = workActionCreators;
    const payload = {
      login: currentUser,
      page: 1,
      limit: 100,
      filter_condition: {},
    };
    actionGetListFundReason(payload);
  };
  const getListAttributes = (data) => {
    const { getAllListAttributes } = topicActionsCreators;

    const payload = {
      login: currentUser,
      type_id: data,
      page: 1,
      limit: 100,
    };
    getAllListAttributes(payload);
  };
  useEffect(() => {
    handleRefreshData();
  }, []);
  const handleRefreshData = () => {
    // data trong contant dang thay doi theo connect --> can tu set lai data default cho page
    const { resetWork, actionResetContentProfile } = workActionCreators;
    const { resetListAttributes } = topicActionsCreators;
    const { actionResetDefaultImpactUrgency } = getConfigInfoActionCreators;
    const { actionResetFundCenter} = getfundCenterActionCreators
    const { actionResetCommitment } = getCommitmentActionCeators;
    const { actionResetDataComment } = commentActionCreators
    actionResetDataComment()
    actionResetFundCenter()
    actionResetCommitment()
    actionResetDefaultImpactUrgency();
    actionResetContentProfile();
    resetWork();
    resetListAttributes();
    setServiceId(null);
    setTypeId(null);
    setCategoryId(null);
    setFileUpload([]);
    setPartnerDepartmentId(null);
    setIsLoading(false);
    setIdClone(null);
    setCurrentId(null);
    setIdClone(null)
   
  };
    //update Worklist
  const handleUpdateWorkList = () => {
    const dataTmp = dataUpdateWorkList;
    const { updateWorkList } = workActionCreators;
    let worklist_ids = [];
    if (dataTmp && Array.isArray(dataTmp) && dataTmp.length > 0) {
      dataTmp.map((item) => {
        worklist_ids.push({
          worklist_id: item?.id,
          completed: item?.completed ? 1 : 0,
        });
      });
      updateWorkList({
        worklist_ids,
      });
    }
  };

  //action validation
  const handleValidationWork = (data) => {
    const { actionValidationWork } = workActionCreators;
    actionValidationWork({
      request_id: currentId && currentId !== ' ' ? +currentId : request_id,
      reason: data?.reason,
      flag_ok: data?.flag_ok,
    });
  };

  //action refuse done
  const handleRefuseDoneWork = (data) => {
    const { actionRefuseDoneWork } = workActionCreators;
    actionRefuseDoneWork({
      request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
      comment: data?.comment,
    });
  };

  //action done
  const handleDoneWork = (reason) => {
    const { actionDoneWork } = workActionCreators;
    actionDoneWork({
      personal_attitude: '0',
      quality_of_work: '0',
      comment: '',
      request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
      done_reason: reason,
      action_type :  typeDialog === 'confirmApproved' ?  'approval' : null,
    });
  };

  //action continue
  const handleContinueWork = (id) => {
    const { actionContinueWork } = workActionCreators;
    if (id) {
      actionContinueWork({ request_id: +id });
    } else {
      actionContinueWork({ request_id: +request_id });
    }
  };
  //action active
  const handleActiveWork = (id) => {
    const { actionActiveWork } = workActionCreators;
    let payload = {};
    if (id && id !== '') {
      payload = {
        request_id: +id,
      };
    } else {
      payload = {
        request_id: +request_id,
      };
    }
    actionActiveWork(payload);
  };
  //
  // const handleCloneWork = () => {
  //   const { cloneWork } = workActionCreators;
  //   cloneWork({ request_id });
  //   const request_type = _.get(processWork, 'type', '');
  //   request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
  //   request_type === 'cms' && history.push(PATH_ROUTE.createProfile);
  //   request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
  // };

  const handleReceiveWork = (id) => {
    if(processWork?.sla_status === 'false'){
    /* sla_status values:
        - 'ok': request have valid sla,
        - 'waiting_approve': request have invalid sla (sla = 0), but it have an offer for changing sla that not approved yet
        - 'false': request have invalid sla (sla = 0) and don't have any offer for changing sla
    */
        openDialog('confirm_start_request', id);
          return
    }
    const { workStart } = workActionCreators;
    let payload = {};
    if (id && id !== '') {
      payload = {
        login: userInfoAruze?.login,
        request_ids: [+id],
      };
    } else {
      payload = {
        login: userInfoAruze?.login,
        request_ids: [+request_id],
      };
    }
    workStart(payload);
    setIsWorkStartSuccess(true);
  };

  const handleCancelWork = (id) => {
 
  };

  const handleRejectWork = (data) => {
    const { comment } = data;
    const { rejectWorkAction } = workActionCreators;
    const payload = {
      login: userInfoAruze.login,
      request_id: currentId && currentId !== ' ' ? +currentId : request_id,
      reason : comment,
    };

    rejectWorkAction(payload);
  };
  const handleCompleteWork = (wait_done_reason) => {
    const { waitRate } = workActionCreators;
    if (processWork?.deliverables) {
      const currentIndex = processWork?.deliverables.findIndex(
        (item) => item?.completed === false
      );
      if (currentIndex !== -1) {
        toastFail('Bạn chưa cập nhật đủ các Kết quả');
      } else {
        const payload = {
          request_id: currentId && currentId !== ' ' ? +currentId : request_id,
          wait_done_reason,
          login: userInfoAruze.login,
        };
        waitRate(payload);
      }
    }
  };
  //odoo chat
  const handleShowChat = (channel) => {
    const listTmp = [...listChannelsSelected];
    const timeShow = new Date().getTime();
    const checkUnique = listTmp.findIndex(
      (item) => item?._id === channel?._id
    );
    if (checkUnique === -1) {
      return handleSaveChannelSelected([
        ...listTmp,
        { ...channel, isHidden: false, showAt: timeShow },
      ]);
    } else {
      if (
        !isTop3TimeStamp(
          listTmp[checkUnique].showAt,
          listTmp,
          listTmp[checkUnique]?.isHidden
        )
      ) {
        listTmp[checkUnique].showAt = timeShow;
        listTmp[checkUnique].isHidden = false;
        return handleSaveChannelSelected(listTmp);
      }
    }
  };
  // phân công lại
  const onClickSaveReAssignment = (data) => {
    workActionCreators.workReassign({
      login: userInfoAruze?.login,
      user_id: parseInt(data.user_id?.value),
      request_id: currentId && currentId !== ' ' ? +currentId : request_id,
      assign_department: parseInt(data?.assign_department.value),
      comment: data.comment,
    });
  };
  const onClickSaveRefuse = (data) => {
    handleRejectWork(data);
  };
  //rocket chat
  const handleSaveChannelSelected = (data) => {
    const { updateChannelSelectedLocal } = chatActionCreators;
    updateChannelSelectedLocal(data);
    //rocket chat
    // if(paramSrc?.type =='rocketchat'){
    setBubbleChatSession(data);
    // }
  };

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

  const openDialog = (key, id) => {
    setVisibleDialog(true);
    setTypeDialog(key);
    setCurrentId(id);
    if(key === 'rating' || key === 'confirmCompleted'){
      getListRequestDeparment()
    }
    if(key === 'approveSLA' || key === 'changeTimeComplete'){
      getInfoSLA(id)
    }
  };

  const closeDialog = (action) => {
  
    setVisibleDialog(false);
    setTypeDialog('');
    setCurrentId('');  
    if(action === 'adjust_sla'){
     return openDialog(action,id)
    }
    if(action && id) return getWorkDetail(id)
  };

  const handleCallPopupDone = (key, id) => {
    setIsVisibleDone(true);
    setTypeDialog(key);
    setCurrentId(id);
  };
  const handleActionsWork = (key, id) => {
    switch (key) {
      case 'action_refuse':
      case 'action_wait_done':
      case 'action_reassign':
      case 'action_reject':
      case 'confirm_done':
      case 'reject_done':
      case 'invite_rating':
      case 'personal_reviews':
      case 'department_reviews':
      case 'personal_reviews':
      case 'approveSLA':
      case 'changeTimeComplete':
      case 'updateResult':
      case 'expertise':
      case 'action_cancel':
      case 'completed10':
      case 'department_reviews':
      case 'action_done':
      case 'action_execute_done':
      case 'action_reject_approve':
      case 'adjust_sla':
      case 'action_change_approve_SLA':
      case 'action_change_reject_SLA':
        return openDialog(key, id);

//       case 'start_request_receipt':
      case 'start_request_receipt':
      case 'start_request':
        return handleReceiveWork(id);

      case 'cloneWork':
        return handleCloneWork(id);

      case 'save':
        return handleActiveWork(id);

      case 'continue':
        return handleContinueWork(id);
      default:
        break;
    }
  };

  const getDataDeliverable = (dataDeliverable) => {
    setDeliverableItem(dataDeliverable);
  };
  // duyet sla
  const getInfoSLA = (id) => {
    slaActionCreators.infoSLA({
      login: userInfoAruze?.login,
      request_id: +id,
    });
  };
  const submitChangeSLA = (data, reason_reject = '') => {
    slaActionCreators.approveSLA({
      login: userInfoAruze?.login,
      request_id: +id,
      flag_action: data, // approve || refuse
      reason_reject: reason_reject,
    });
  };
  const handleChangefileRejections = (item) => {
    setlistfileRejections([...listfileRejections, ...item]);
  };

  var listFiles = []
  const handleDataComment = (key, value, remove) => {
    let listAgree = [];
    let listError = [];
   
    if (key === 'files') {
      if (!_.isEmpty(value)) {
        value.map((item) => {
          if (item.size > 104857600) {
            listError = [...listError, item];
            setTxtMaxFile('File sẽ không được gửi do vượt quá 100MB');
          } else {
            listAgree = [...listAgree, item];
            listFiles = [...listFiles, item]
          }
        });
        if (remove) {
          setlistErrorFiles([]);
          setlistAcceptFiles([...listAgree]);
          setlistfileRejections([]);
          setDataComment({
            ...dataComment,
            isCheckfileMax: false,
            isCheckTypeFileNotSupported: false,
          });
        } else {
          // const data = {
          //   ...dataComment
          // }
          // data.files = [...dataComment.files, ...listAgree]
          // setDataComment(data)
          setlistErrorFiles([...listErrorFiles, ...listError]);
          setlistAcceptFiles([...listAcceptFiles, ...listAgree]);
       
        }
      } else {
        setDataComment({
          ...dataComment,
          files: value,
          errorFiles: [],
          isCheckfileMax: false,
        });
      }
    }
    if (key === 'comment') {
      setDataComment({
        ...dataComment,
        comment: value,
      });
    }
  };

  useEffect(()=> {
    setDataComment({
        ...dataComment,
        files :listAcceptFiles,
        errorFiles:listErrorFiles,
        fileRejections: listfileRejections,
        isCheckfileMax: listErrorFiles?.length > 0,
    });
  }, [listAcceptFiles, listErrorFiles, listfileRejections])

  const onClickUploadComment = () => {
    const { createComment } = commentActionCreators;
    if (dataComment?.comment || dataComment?.files.length > 0) {
      const params = {
        login: userInfoAruze?.login,
        request_id,
        ...dataComment,
      };
      setDataComment({
        comment: '',
        files: [],
        errorFiles: [],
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
  const handleCheckFileMax = (bool, check) => {
    setDataComment({
      ...dataComment,
      isCheckfileMax: bool,
    });
    if (check) {
      setlistErrorFiles([]);
    }
  };
  const handleCheckTypeSupported = (bool, check) => {
    setDataComment({
      ...dataComment,
      isCheckTypeFileNotSupported: bool,
    });
    if (check) {
      setlistfileRejections([]);
    }
  };

  const fetchListMember = (channel_id) => {
    const { getListChatMember } = chatActionCreators;
    getListChatMember({
      limit: 100,
      page: 1,
      channel_id,
    });
  };
  const fetchListFileShared = (channel_id) => {
    const { getFileShared } = chatActionCreators;
    getFileShared({
      limit: 100,
      page: 1,
      channel_id,
    });
  };

  const inviteMember = ({ channel_ids, member_ids }) => {
    const { inviteMember } = chatActionCreators;
    if (
      channel_ids &&
      channel_ids.length > 0 &&
      member_ids &&
      member_ids.length > 0
    ) {
      inviteMember({ member_ids, channel_ids });
    }
  };

  useEffect(() => {
    if(processWork){
      dataBakupRef.current = processWork;
      processWork.fund_lines = processWork?.fund_lines?.map((item) =>{
        let is_fund_related = false
        const isRelated = item?.amount_related_fund > 0 && item?.request?.name === processWork?.related_fund_id?.name ? true : false
        if(isRelated){
          is_fund_related = true
        }
        return {
          ...item,
          is_fund_related
        }
      })
      setDataForEdit(processWork);
    }
}, [processWork])


  useEffect(() => {
    if(processWork?.name){
        getListChannelByTopic(); //rocket chat
    }
}, [processWork?.name])

useEffect(() => {
  if(listMemberRocket && listMemberRocket.length>0 && isCreateChannelRocket){
      inviteMemberJoinChannel();
  }
}, [listMemberRocket,isCreateChannelRocket]);
//rocket chat
useEffect(() => {
    if(isCreateChannelRocket){
        getListChannelByTopic();
    }
}, [isCreateChannelRocket]);
 //ROCKET CHAT
  const getListChannelByTopic=()=>{
    if(processWork?.name && request_id){
        const topic = `REQ_${request_id}_${processWork?.name}`;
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
    // TODO: Replace other function getAllMemberRocket
//     return getAllMemberRocket({
    return getAllMemberRocketApi({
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

  /**
  Create new rocket group for discussion on the request
  */
  const createChannelRocket =({name,list_user})=>{
    if(Array.isArray(dataGroupChat) && dataGroupChat?.length < 5
        && processWork?.name && request_id){
        const {fetchCreateChannelRocket}= chatActionCreators;
        const topic = `REQ_${request_id}_${processWork?.name}`
        return handleListMemberByEmail(list_user).then((response) => {
            var members = [];
            response?.data?.users && response?.data?.users.forEach((user) => {
                members.push(user.username)
            });
            const uniqueId = makeId(5);
            fetchCreateChannelRocket({
                name:name+"_"+uniqueId,
                members:members,
                readOnly:false,
                extraData:{
                    broadcast:false,
                    encrypted:false,
                    topic,
                    description:name,
                }
            })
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

  const handleChangeDataWorkList = (key) => {
    let dataTmp = [...dataRequire];
    dataTmp[key].completed = !dataTmp[key].completed;
    setDataUpdateWorkList(dataTmp);
    return setDataRequire(dataTmp);
  };

  const handleChangeCreateSubtask = () => {
    history.push({
      pathname: `${PATH_ROUTE.createSubrequest}/${request_id}`,
      state: { type: detailWorkV2 && detailWorkV2?.type },
    });
  };
  const handleChangeBudgetAdvance = () => {
    history.push({
      pathname: `${PATH_ROUTE.createSubTaskCMS}/${request_id}`,
      state: { type: detailWorkV2 && detailWorkV2?.type },
    });
  };

  async function handleDownloadFile(attachmentID) {
    const data = await downloadFileRequest({
      request_id,
      attachment_ids: [attachmentID],
    });
    const result = data?.data?.result;
    if (
      result?.RESULT == 'SUCCESS' &&
      result?.list_file &&
      result?.list_file.length > 0
    ) {
      result?.list_file.map((item) => {
        // eslint-disable-next-line no-undef
        var a = window.document.createElement('a');
        a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
        a.download = `${item?.file_name}`;
        a.click(); // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
      });
    }
  }
  const handleUpdatePage = (page, name, onSearch) => {
    if (name.includes('fund_center_id')) {
      if (dataSearchAll.hasMore && onSearch) {
        handleDataSearch(page);
      }
      if (listFundAll.hasMore && !onSearch) {
        setListFundAll({
          page: page,
          listData: listFundAll.listData,
          hasMore: listFundAll.hasMore,
        });
        getFundCenter(page);
      }
    }
    if (name.includes('commitment_group_id')) {
      if (dataSearchAll.hasMore && onSearch) {
        handleDataSearch(page);
      }
      if (listCommitmentAll.hasMore && !onSearch) {
        setListCommitmentAll({
          page: page,
          listData: listCommitmentAll.listData,
          hasMore: listCommitmentAll.hasMore,
        });
        getCommitment(page);
      }
    }
  };

  const resetDataSearch = () => {
    setDataSearchAll(DEFAULT_DATA_SCROLL);
  };

  const closeDoneDialog = () => {
    setIsVisibleDone(false);
  };
  const handleChangeFileUpdateWork = (listFile) => {
    setFileUpload(listFile);
  };

  const onClickSearchStaff = (key, value,type) => {
    setTypeDialog(type)
    if (key == 'key_word') {
      const { searchStaff } = searchActionCreators;
      searchStaff({
        limit: 100,
        page: 1,
        key_word: value,
      });
    }
  };
 
  const getListRequestDeparment  = () =>{
    const { getRequestDeparmentAction } = workActionCreators
    getRequestDeparmentAction({login:userInfoAruze.login,request_id: id ? +id : null})
}


  useEffect(() => {
    if (Array.isArray(department) && department.length > 0) {
      handleGetDetail(department);
    }
  }, [department]);

  const handleGetDetail = (data) => {
    const { actionGetEvalutionByDepartment } = workActionCreators;
    const convertDepartment = convertDepartmentList
      .filter((item) => data.indexOf(item.label) !== -1)
      .map((item) => item.id);
    //todo
    const payload = {
      login: userInfoAruze.login,
      //       request_id: request_id,
      departments: convertDepartment,
    };
    actionGetEvalutionByDepartment(payload);
  };
  const convertDepartmentList =
    Array.isArray(listDepartment?.departments) &&
    listDepartment?.departments?.length > 0
      ? listDepartment?.departments?.map((item) => {
          return {
            id: item.id,
            value: item.id,
            label: item.name,
            data:{...item}
          };
        })
      : [];

  useEffect(()=>{
        if(listDepartment?.departments && Array.isArray(listDepartment?.departments) && listDepartment?.departments?.length > 0){
         const item = listDepartment?.departments?.filter(i => i?.active === true)?.map(i=>i.name)
         const dataSet = item?.length === 1 ? item : item.slice(0,1)
         setDepartment(dataSet)   
        }
    },[dataDetailRate])

  const handleCloneWork = (event) => {
    const request_id = +event?.id;
    const { cloneWork } = workActionCreators;
    history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id}})
    setIdClone(request_id)
    cloneWork({ request_id });
  
  };

  const paramsForm = (data) => {
    setDataItem(data);
  };

  useEffect(() => {
    handleRefreshListAttribute();
  }, []);

  const handleRefreshListAttribute = () => {
    const { resetListAllAttribute } = topicActionsCreators;
    resetListAllAttribute();
  };

  const isWorkReassign = useSelector(
    (state) => state?.work?.status?.isWorkReassign
  );
  const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
  useEffect(() => {
    if (isWorkReassign) {
      getWorkDetail(+id);
      setCurrentId('');
    }
  }, [isWorkReassign]);

  useEffect(() => {
    if (isReloadWork) {
      commentActionCreators.actionResetDataComment();
      getWorkDetail(+id);
      setCurrentId('');
    }
  }, [isReloadWork]);

  useEffect(() => {
    if (statusWork.isActionDoneSuccess || statusWork.isInviteRateTask) {
      setVisibleDialog(false);
      setCurrentId('');
      getWorkDetail(+id);
    }
  }, [statusWork]);

  useEffect(() => {
    if (isStatusSuccessReject) {
      setVisibleDialog(false);
      setCurrentId('');
      getWorkDetail(+id);
    }
  }, [isStatusSuccessReject]);

 const handleActionsWorkAprroved = (key, started, id)  => {
    setCurrentId(id);
    if (key == 'confirmApproved') {
      openDialog('confirmApproved');
    }
    if(key === 'reassignment'){}
    return openDialog(key);
  }

  const handleCancelWorkAprroved = (reason) => {
    const { workCancel } = workActionCreators;
    workCancel({
      request_id,
      reason,
    });
  };
  const { user , active_to_noti ,flag_approved ,started } = detailWorkV2
  const isCallStart = id && started && flag_approved && active_to_noti && userInfoAruze?.uid === user?.id

  useEffect(()=>{
    if ( isCallStart) {
          const { workStart } = workActionCreators;
          workStart({
              login:currentUser,
              request_ids:[+id],
          });
      }
  },[detailWorkV2])

  const dataWorkStart = useSelector((state) => state.work.dataWorkStart)

  useEffect(()=>{
    const { isWorkStart,isBypassSuccess  } = workStatus
    if(isWorkStart || isBypassSuccess){
      getWorkDetail(+id)
    }
  },[workStatus])

  const statusComment = useSelector(state=>state.comment.status)
  useEffect(()=>{ 
    const { isCreateComment } = statusComment
    if( isCreateComment ) {
      getDataCommentDetail(+id)
      
    } 
  },[statusComment])
  // Lay data comment luc khoi tao
//   useEffect(()=>{ 
//     if(id){
//       getDataCommentDetail(+id)
//     }
// },[id])

  const getDataCommentDetail = (request_id) =>{
    const { actionGetListDataComment } = commentActionCreators
    const payload =  {   
      login: currentUser,
      id: +request_id,
      org_level: 4, 
    }
    actionGetListDataComment(payload)
  }

  useEffect(() => {
    if(statusCommon.isAction){
      getWorkDetail(id)
    }
  },[statusCommon])
  const workFlowStatus = useSelector( s => s.workFlow.status)
  useEffect(() => {
    const { isGetWorkDetail } = workStatus
    const { isNotiCreateSubTask }  = workFlowStatus
      if(isGetWorkDetail && dataWorkStart?.DATA?.notify_to_create_subtask || isNotiCreateSubTask){
        openDialog('not_workflow_start_request',id)
        workActionCreators.actionResetWorkStart();
        workFlowCreators.actionResetWorkflow();
      }
  },[workStatus,workFlowStatus])
  return (
    <NewCreateProFileNew
      listAttachments={listAttachments} 
      setListAttachments={setListAttachments}
      changeData={changeData}
      setChangeData={setChangeData}
      onClickSave={onClickSave}
      setIsLoading={setIsLoading}
      isLoading={isLoading}
      fileUpload={fileUpload}
      handleActionsWork={handleActionsWork}
      visibleDialog={visibleDialog}
      typeDialog={typeDialog}
      closeDialog={closeDialog}
      onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
      onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
      onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
      getDataDeliverable={getDataDeliverable}
      deliverableItem={deliverableItem}
      handleChangeFileUpdateWork={handleChangeFileUpdateWork}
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
      listCommitmentAll={listCommitmentAll} // nhom chi phionClickSaveReAssignment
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
      handleCloneWork={handleCloneWork}
      handleCancelWork={handleCancelWork}
      handleReceiveWork={handleReceiveWork}
      handleActionsWorkAprroved={handleActionsWorkAprroved}
      handleCancelWorkAprroved={handleCancelWorkAprroved}
      handleRefreshData={handleRefreshData}
      handleShowChat={handleShowChat}
      getWorkDetail={getWorkDetail}
      setFileUpload={setFileUpload}
      setErrorElementId={setErrorElementId}
      errorElementId={errorElementId}
      currentId={currentId}
      serviceChangeID={serviceChangeID}
      // setIsFund props to call all dropdown in fund tab for case edit
      setIsFund={setIsFund}
      dataBakupRef ={dataBakupRef}
      dataForEdit ={dataForEdit}
      setDataForEdit ={setDataForEdit}

    />
  );
};

const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
  getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
  getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
  getfundCenterActionCreators: bindActionCreators(
    getfundCenterAction,
    dispatch
  ),
  getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
  departmentActionCreators: bindActionCreators(departmentAction, dispatch),
  workActionCreators: bindActionCreators(workAction, dispatch),
  UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
  taskActionCreators: bindActionCreators(taskAction, dispatch),
  personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
  topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
  chatActionCreators: bindActionCreators(chatActions, dispatch),
  commentActionCreators:bindActionCreators(commentActions,dispatch),
  searchActionCreators:bindActionCreators(searchActions, dispatch),
  commonActionCreators:bindActionCreators(commonActions, dispatch),
  slaActionCreators: bindActionCreators(slaActions, dispatch),
  workFlowCreators: bindActionCreators(workFlowActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(NewCreateProFileContainerNew);
