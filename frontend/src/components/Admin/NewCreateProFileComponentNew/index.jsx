import React, { useCallback, useEffect, useState, useMemo } from 'react';
import validate from './validate';
import { LoadingHelper, PageComponent } from '@helpers/index';
import { useForm } from 'react-hook-form';
import Additional from './Additional';
import ProfileInfomation from './ProfileInfomation';
import ListInfo from './ListInfo';
import { yupResolver } from '@hookform/resolvers/yup';
import {
  Box,
  Typography,
} from '@material-ui/core';
import useStyles from './styles';
import Submit from './Submit';
import GroupButton from '@helpers/GroupButton';
import { useHistory, useLocation, useParams } from 'react-router';

import * as searchActions from '@actions/search';
import { getTemplate, getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as uploadFileAction from '@actions/uploadFile';
import { setTemplate } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringLocalToISOUTC, getModelName } from '@constants/shared';
import * as workActions from '@actions/work';
import DiaLogHandle from './DialogHandle';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { BoxHeader } from '@helpers/index';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import ResultDoneComponent from './ResultDoneComponent';
import * as commonActions from '@actions/common';
import * as themeActions from '@actions/theme';
import Footer from './Footer';
import { checkShowByField } from "./helpers";
import { mapKeyTab } from "./constants";
import { apiRequest } from '@services/apis/work';
import axios from 'axios';
import { API_V2_REQUEST } from '@services/types/apiEndPoint';
import { getUserLoginForUrl } from '@commons/utils';
import { toastFail ,toastSuccess} from '@commons/utils';
import { getDeadline } from '@services/actions/config';
import moment from 'moment';

function NewCreateProFileNew(props) {
  const {
    listAttachments,
    setListAttachments,
    changeData,
    setChangeData,
    onClickSave,
    isLoading,
    setIsLoading,
    fileUpload,
    visibleDialog,
    typeDialog,
    closeDialog,
    handleActionsWork,
    onClickSaveRefuse,
    onClickSaveReAssignment,
    onSearchUser,
    deliverableItem,
    onClickUpdateWork,
    handleChangeFileUpdateWork,
    onClickWorkRate,
    submitChangeSLA,
    InfoSLA,
    handleValidationWork,
    handleRefuseDoneWork,
    handleRejectWork,
    setDepartment,
    department,
    convertDepartmentList,
    isVisibleDone,
    closeDoneDialog,
    handleCompleteWork,
    handleDoneWork,
    handleCloneWork,
    handleCancelWork,
    handleReceiveWork,
    handleActionsWorkAprroved,
    handleCancelWorkAprroved,
    handleRefreshData,
    dataComment,
    isReload,
    handleDataComment,
    handleDownloadFile,
    handleChangefileRejections,
    onClickUploadComment,
    handleCheckFileMax,
    handleCheckTypeSupported,
    handleShowChat,
    onClickSearchStaff,
    createGroupChat,
    dataItem,
    getWorkDetail,
    setFileUpload,
    errorElementId,
    setErrorElementId,
    currentId,
    serviceChangeID,
    setIsFund,
    dataBakupRef,
    dataForEdit,
    setDataForEdit,
  } = props;
  const {
    formState: { errors },
    handleSubmit,
    control,
    watch,
    reset,
    getValues,
    setValue,
    clearErrors,
    setError,
    resetField,
  } = useForm({
    resolver: yupResolver(validate),
  });
  const classes = useStyles();
  const userLogged = getUserInfoAruze()?.uid;
  const userInfo = getUserInfoAruze();
  const history = useHistory();
  const location = useLocation();
  const { state } = location;
  const { id } = useParams();
  const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
  const statusCommon = useSelector((state) => state.common.status);
  const statusTheme = useSelector(state => state.theme.status);
  const statusWork = useSelector((state) => state.work.status);
  const errorWork = useSelector((state) => state.work.errors);
  const loadingWork = statusWork.isLoading;
  const [listActions, setListActions] = useState([]);
  const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
  const dataDetailV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const dataCreateWork = useSelector((state) => state.work.dataCreateWork);
  const detailWork = useSelector((state) => state?.work?.dataWorkDetailContent);
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const statusUploadFile = useSelector((state) => state?.uploadFile?.status);
  const [isDisabled, setIsDisabled] = useState(true);
  const [type, setType] = useState('');
  const dataDetailApprovedInfo = useSelector(
    (state) => state?.work?.dataDetailApprovedInfo
  );
  const userInfoAruze = getUserInfoAruze();
  const dispatch = useDispatch();
  const statusSearch = useSelector((state) => state.search.status);
  const workStatus = useSelector((state) => state.work.status);

  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const attachments = useSelector((state) => state?.work?.dataWorkDetailNewV2?.DATA?.DATA?.attachments)
  const { DATA = {} } = dataWorkDetailNewV2;
  const { DATA: dataNew = {}, VIEW: dataView = {} } = DATA;

  const { fields = [] } = dataView;

  const [isSearching, setIsSearching] = React.useState(false);
  const [dataListSearchProfile, setDataListSearchProfile] = useState([]);
  const [idSLA, setIdSLA] = useState('');
  const [paramsSearchListFundCode, setParamsSearchListFundCode] =
    React.useState({
      login: userInfoAruze?.login,
      page: 1,
      limit: 100,
      filter_condition: {},
    });
  const [paramsSearchListFundReason, setParamsSearchListFundReason] =
    React.useState({
      login: userInfoAruze?.login,
      page: 1,
      limit: 100,
      filter_condition: {},
    });

  let paramsSearchDefault = {
    login: userInfoAruze?.login,
    modelName: false,
    key_word: '',
    limit: 100,
    type_menu: 'cms',
  };
  const setChangeDataCustom = (key, value) => {
    const tempChangeData = { ...changeData };
    const currentData = { ...dataForEdit };

    //handle edit for fun tab
    if (key === 'newFileds') {
      const R = currentData?.fund_lines || [];
      // const [{ fund_id }] = R;
      const payload = {
        // fund_id
      };
      R.push(payload);
      setDataForEdit({ ...currentData, fund_lines: R });
      return;
    }
    if (key === 'deleteFileds') {
      currentData.fund_lines.splice(value, 1);
      setDataForEdit({ ...currentData });
      return;
    }

    if (["fund_center_id", "commitment_group_id", "amount_fund", "amount_advance", "excluded"].indexOf(key) !== -1) {
      const { position, item } = value;
      currentData.fund_lines[position][key] = item;
      setDataForEdit(currentData);
      return;
    }
    if (key === 'refreshAdvance') {
      currentData.fund_lines = currentData?.fund_lines?.length > 0 ?
       currentData?.fund_lines.map((bud) => { 
        let amount_advance = ''
        if(bud?.is_fund_related){
          amount_advance = bud?.amount_related_advance
        }
        return { ...bud, amount_advance } 
      }) : []
      setDataForEdit({ ...currentData })
    }
    tempChangeData[key] = value;
    setChangeData(tempChangeData);
  }
  const handleSearchListFundCode = (val) => {
    dispatch(
      workActions.actionSearchListFundCode({
        ...paramsSearchListFundCode,
        filter_condition: { key_word: val },
      })
    );
  };
  const [searchKey, setSearchKey] = React.useState('');
  const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
  const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  const isParent = id && dataNew?.root_request_id?.id === dataNew?.id ? true : false;
  const isHaveChildren = dataNew?.children?.length > 0 ? true : false;
  const lastApproved = isHaveChildren
    ? dataNew?.children
      ?.find((item) => {
        if (item?.subtask?.length > 0) {
          const isLast = item?.subtask?.some((s) => s?.last_approval_request === true);
          return isLast;
        }
      })
      ?.subtask?.find((s) => {
        return s?.last_approval_request === true;
      })
    : {};
  // if (paramsSearchListFundCode) {
  //   const timeOutId = setTimeout(() => {
  //     dispatch(
  //       workActions.actionSearchListFundCode(paramsSearchListFundCode)
  //     );
  //   }, 700);
  //   return () => clearTimeout(timeOutId);
  // }
  // }, [paramsSearchListFundCode]);
  React.useEffect(() => {
    if (paramsSearchListFundReason && getValues().is_fund) {
      const timeOutId = setTimeout(() => {
        dispatch(
          workActions.actionSearchingListFundSeason(paramsSearchListFundReason)
        );
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [paramsSearchListFundReason, getValues().is_fund]);

  React.useEffect(() => {
    if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
      const timeOutId = setTimeout(() => {
        if (paramsSearch.modelName === 'topic') {
          const { getListSearchThemeGroupBy } = themeActions;
          setDataListSearchProfile([]);
          return dispatch(
            getListSearchThemeGroupBy({
              keyword: paramsSearch?.key_word,
              service_ids: [parseInt(serviceChangeID)],
              limit: 100, // todo next page select
              page: 1,
              type_menu: 'cms',
            })
          );
        }
        return dispatch(searchActions.search({ ...paramsSearch }));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [searchKey]);
  const onChangeSearch = useCallback((params) => {
    const selected = getValues(params.fieldName);
    if (
      !_.isEmpty(String(params.inputValue)) &&
      !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
    ) {
      setIsSearching(true);
      let filterSearch = {
        ...paramsSearch,
        modelName: getModelName(params.fieldName),
        key_word: _.trim(params?.inputValue),
      };
      setParamsSearch({ ...filterSearch });
      if (params.fieldName === 'type_id') {
        setParamsSearch({
          ...filterSearch,
          filter_domain_service: Number(getValues('service_id').value),
        });
      }
      if (params.fieldName === 'category_id') {
        setParamsSearch({
          ...filterSearch,
          filter_domain_type: Number(getValues('type_id').value),
        });
      }
      if(params.fieldName === 'user_id'){
        setParamsSearch({
          ...filterSearch,
          filter_domain_ad:Number(getValues()?.department_id?.id),
        })
      }
      // if (params.fieldName === 'fund_info') {
      //   setParamsSearchListFundCode({
      //     ...paramsSearchListFundCode,
      //     filter_condition: {
      //       ...paramsSearchListFundCode.filter_condition,
      //       keyword: String(params.inputValue),
      //     },
      //   });
      // }
      if (params.fieldName === 'fund_reason_id') {
        setParamsSearchListFundReason({
          ...paramsSearchListFundReason,
          filter_condition: {
            ...paramsSearchListFundReason.filter_condition,
            keyword: String(params.inputValue),
          },
        });
      }

      setSearchKey(_.trim(String(params.inputValue)));
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
      dispatch(searchActions.resetSearch());
      dispatch(themeActions.resetSearchThemeGroupBy());
      // dispatch(workActions.actionResetListFundCode());
      dispatch(workActions.actionResetListFundReasonSearch());
      dispatch(commonActions.actionRestDataSearch());
    }
  }, []);
  React.useEffect(() => {
    if (isReloadWork) {
      setIsDisabled(true);
    }
  }, [isReloadWork]);

  React.useEffect(() => {
    const isSearch = workStatus?.isLoadingSearchFundCode;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [workStatus]);

  React.useEffect(() => {
    const isSearch = workStatus?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [workStatus]);

  React.useEffect(() => {
    const isSearch = statusSearch?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusSearch]);

  React.useEffect(() => {
    const isSearch = statusCommon?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusCommon]);

  React.useEffect(() => {
    const isSearchThemeProfile = statusTheme?.isLoading;
    if (!isSearchThemeProfile) {
      setIsSearching(false);
    }
  }, [statusTheme]);


  const dataParent = useSelector((state) => state?.work?.dataParentDetail);
  // const isShowSendProfile =
  // id &&
  // processWork?.started &&
  // processWork?.type === 'cms' &&
  // !processWork?.parent_name_request &&
  // processWork?.created_by_id == userLogged &&
  // processWork?.user_id !== userLogged;

  // const isShowButtonEdit = id && !processWork?.closed && processWork?.started
  const isNotUserCreated = processWork?.created_by_id === userInfo?.uid;
  useEffect(() => {

    if (dataView) {
      const listBtn = dataView.buttons?.length > 0 ? dataView.buttons.sort((a, b) => b.sequence - a.sequence) : []
      setListActions(listBtn)
    }
  }, [dataView]);
  const isCMSParent =
    dataDetailV2?.parent_id && !dataDetailV2?.parent_id?.id ? true : false;
  const data = dataParent && dataParent?.DATA ? dataParent.DATA : processWork;
  const dataTree =
    Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
  // check ẩn hiện button trình vượt cấp user yêu cầu
  const isCreateUser =
    data?.created_by_id === userLogged || data?.create_uid?.id === userLogged;
  const isReject =
    Array.isArray(dataDetailV2.children) &&
    dataDetailV2?.children?.length > 0 &&
    dataDetailV2.children.some((ele) => {
      if (ele?.subtask?.length > 0) {
        const isHaveReject = ele?.subtask.some(
          (item) => item?.flag_reject === true
        );
        return isHaveReject;
      }
    });
  const isActive =
    id && userLogged == detailWorkV2?.created_by_id?.id ? true : false;

  const checkStarted = (item) => {
    return item.started === true;
  };

  const isNotChildStart =
    Array.isArray(dataDetailV2.children) && dataDetailV2?.children?.length > 0
      ? dataDetailV2.children.every((ele) => {
        if (ele?.subtask?.length > 0) {
          const flag = ele?.subtask?.every(checkStarted);
          return flag === true;
        }
      })
      : true;

  const isHiddenBypassReject =
    isParent &&
      isCreateUser &&
      processWork.type === 'cms' &&
      isActive &&
      isReject ? true : false
  const handleBypassRejection = () => {
    const { actionBypassRejection } = workActions;
    const payload = {
      login: userInfo?.login,
      request_id: id,
    };
    dispatch(actionBypassRejection(payload));
  };

  // check ẩn hiện button cancel
  const checkCancel = (item) => {
    return item.flag_cancel === true;
  };

  const isCancelAdvance =
    detailWorkV2?.children?.length > 0 &&
    detailWorkV2.children
      ?.find((i) => i.department_name === 'Trình Hồ sơ tạm ứng')
      ?.subtask.every(checkCancel);
  const isShowCancel =
    (isParent || detailWorkV2.children?.length < 0 && detailWorkV2.parent_id && !detailWorkV2?.parent_id?.id) &&
      isCreateUser &&
      data.started || (isNotChildStart || (isCancelAdvance))
      && processWork?.flag_cancel === false
      && processWork?.closed === false
      ? true
      : false;
  const handleCancel = () => {
    reset(dataItem);
    handleRefreshData();
    history.push(PATH_ROUTE.businessCompleted);
  };

  function arrayMin(arr) {
    return arr.reduce(function (p, v) {
      return p < v ? p : v;
    });
  }

  const handleClickUpdate = () => {
    let params = getValues();

    if (!params.frequency) {
      setError('frequency', {
        type: 'manual',
        message: 'Chọn tần suất',
      });

    }
    else if (!params.start_date) {
      setError('start_date', {
        type: 'manual',
        message: 'Chọn thời gian bắt đầu hiệu lực'
      }
      );

    } else if (params.frequency?.value === 'week' && (!('selected_week_day' in params) || params?.selected_week_day.length < 1)) {
      setError('isAllWeek', {
        type: 'manual',
        message: 'Chọn ngày'
      })

    } else if (params.frequency?.value === 'month' && (!('selected_month' in params) || params?.selected_month.length < 1)) {
      setError('selected_month', {
        type: 'manual',
        message: 'Chọn tháng'
      })

    } else if (params.frequency?.value === 'month' && params?.typeDateStart?.value === 'calender' && params?.selected_day_in_month?.length < 1) {
      setError('typeDateStart', {
        type: 'manual',
        message: 'Chọn ngày trong tháng'
      })

    } else if (params.frequency?.value === 'month' && !params?.typeDateStart) {
      setError('typeDateStart', {
        type: 'manual',
        message: 'Chọn ngày'
      })

    }
    else {
      onClickSave(params);
    }
  }

  const list = useMemo(() => {
    const listChildren =
      dataTree?.children?.length > 0 ? dataTree.children : [];
    //   const listChildren = listChildren?.length > 0 ? listChildren.filter((child) => child.org_level === 4) : [];
    // bỏ reserve theo ý kiến của BA và BE
    const listSubTask = Array.isArray(listChildren)
      ? listChildren?.map((item) => {
        return {
          name: item.department_name
            ? item.department_name
            : 'Hồ sơ trình tạm ứng',
          listSubTask: item.subtask,
          step: arrayMin(item.subtask)?.step,
        };
      })
      : listChildren
        ? Object.keys(listChildren).map((key) => {
          return { name: key, listSubTask: listChildren[key] };
        })
        : [];
    const taskFundLine = listSubTask
      .filter((i) => i.name === 'Hồ sơ trình tạm ứng')
      .map((item) => {
        return {
          ...item,
          listSubTask: item.listSubTask,
        };
      });
    const result = _.uniqBy([...taskFundLine, ...listSubTask], 'name');
    return result;
  }, [dataTree]);

  const handleButtonCancel = () => {
    if (!isDisabled) {
      return handleClear();
    }
    return handleActionsWork('cancel');
  };

  const handleClear = () => {
    setListAttachments([])
    reset(dataItem);
    getWorkDetail(+id);
    setIsDisabled(true);
  };

  const handleButtonApproveHistorySLA = (data) => {
    setIdSLA(data);
    return handleActionsWork('action_change_approve_SLA');
  };

  const handleButtonRejectHistorySLA = (data) => {
    setIdSLA(data);
    return handleActionsWork('action_change_reject_SLA');
  };

  const handleChangeCreateSubtask = () => {
    history.push({ pathname: `${PATH_ROUTE.createSubrequest}/${id}` });
  };
  // check exist offer
  const isExistOffer = dataNew.offer_list?.length > 0  ? dataNew.offer_list.some(i=>i.state.code === 'offer') : false
  // 
  const handleActionNewButton = (key) => {
    if (isExistOffer && key === 'adjust_sla'){
      const payload = {
        data:{
            login: userInfo.login,
            params: {
                request_id: [+id],
                reason: "",
                deadline_date: convertDateStringLocalToISOUTC(new Date()),
            }
        },    
        key:"request.request",
        method:"action_offer_change_deadline",
        message:"Đề xuất điều chỉnh SLA"
    }
      return dispatch(commonActions.actionCommonRequest(payload))
    }
    if (key === 'add_request') {
      return handleChangeCreateSubtask()
    }
    if (key === 'edit') {
      return setIsDisabled(!isDisabled)
    }
    if (key === 'level_pass') {
      return handleBypassRejection()
    }
    if (key === 'personal_reviews' || key === 'department_reviews') {
      statusCommon.isGetCommon = false
    }
    if (processWork?.flag_approved) {
      return handleActionsWorkAprroved(
        key,
        dataDetailApprovedInfo?.started
      )
    }
    if(key === 'download_report'){
      return handleDownloadFileReport()
    }
    // bật popup
    return handleActionsWork(key)
  }

  const handleDownloadFileReport = async() =>{
    setIsLoading(true)
    const login = getUserLoginForUrl();
    // get token 
    const token = getTokenAzure();
    // open new tab and download pdf file
    const headers = {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    };
    const url =`${API_V2_REQUEST}/${id}/download_report`
    const result = await axios({
      url: url,
      method: 'GET',
      params:{login:login},
      responseType: 'blob', // important
      headers: headers,
    })
    if(result?.data){
      const { root_request_id = {},name_request = ''} = dataNew
      const nameFile = `${root_request_id?.name}_${name_request}.pdf`
     handlerFileBinaryPdf(result?.data,nameFile)
    }else{
      toastFail('Tải tờ trình không thành công')
    }
    setIsLoading(false)
  }
  
  const handlerFileBinaryPdf = (data,name = '') => {
    var file = window.URL.createObjectURL(data)
    var a = document.createElement("a");
    a.href = file;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    window.onfocus = function () {                     
      document.body.removeChild(a)
    }
  }
  const handleSaveTemplate = (e) => {
    setIsSaveTemplate(!isSaveTemplate);
    setValue('isSaveTemplate', !isSaveTemplate);
  };
  const [requestId, setRequestId] = useState(null);

  // set by old logic to call data for all dropdown in fund tab for edit case. althought logic is not right. because of old flow.
  useEffect(() => {
    !isDisabled && setIsFund(true)
  }, [isDisabled])

  useEffect(() => {
    const { isCreateWork } = statusWork;
    if (errorWork && !isCreateWork) {
      setIsLoading(false);
    }
    if (isCreateWork) {
      setRequestId(dataCreateWork.request_id);
      if (isSaveTemplate) {
        setTemplate('cms', {
          value: dataCreateWork.request_id,
          label: getValues('name_clone'),
        });
      }
      if (fileUpload && fileUpload.length > 0) {
        const transactionObjId = dataCreateWork.request_id;
        const emailLogin = userInfoAruze?.login;
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', transactionObjId);
        formDataUploadFile.append('login', emailLogin);

        for (let i = 0; i < fileUpload.length; i++) {
          formDataUploadFile.append('file', fileUpload[i]);
        }
        dispatch(uploadFileAction.upLoadFile(formDataUploadFile));
      } else {
        setIsLoading(false);
        handleChangeRouter(dataCreateWork.request_id);
        if (type === 'startRequest') {
          handleReceiveWork(dataCreateWork.request_id);
        }
      }
      handleRefreshData();
    }
  }, [statusWork]);

  const handleClose = () => {
    setIsLoading(false);
  };

  useEffect(() => {
    if (!statusWork.isLoading) {
      setIsLoading(false);
    }
  }, [statusWork]);

  useEffect(() => {
    if (statusWork.isEditProfileSuccess) {
      if (isSaveTemplate) {
        setTemplate('cms', {
          value: +id,
          label: getValues('name_clone'),
        });
      }
      if (fileUpload && fileUpload.length > 0) {
        const transactionObjId = +id;
        const emailLogin = userInfoAruze?.login;
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', transactionObjId);
        formDataUploadFile.append('login', emailLogin);

        for (let i = 0; i < fileUpload.length; i++) {
          formDataUploadFile.append('file', fileUpload[i]);
        }
        dispatch(uploadFileAction.upLoadFile(formDataUploadFile));
      } else {
        setIsLoading(false);
        getWorkDetail(+id);
      }
      setIsDisabled(true);
    }
  }, [statusWork]);

  useEffect(() => {
    const isUploadFileSuccess = statusUploadFile?.isUploadFile;
    if (isUploadFileSuccess && !id) {
      handleChangeRouter(requestId);
      setIsLoading(false);

      setFileUpload([]);

      if (type === 'startRequest') {
        handleReceiveWork(requestId);
      }
    } else {
      if (isUploadFileSuccess && id) {
        getWorkDetail(+id);
        setIsLoading(false);
        setFileUpload([]);
      }
    }
  }, [statusUploadFile]);

  const handleChangeRouter = (request_id) => {
    history.push(`${PATH_ROUTE.detailRequestNew}/${request_id}`)
  }
  const listTemplate = getTemplate('cms') || [];

  const dataOptions = _.isEmpty(listTemplate)
    ? []
    : listTemplate.map((temp) => {
      const newTemp = {
        id: temp.value,
        text: temp.label,
        icon: folderBoldIcon,
      };
      return newTemp;
    });

  useEffect(() => {
    reset(dataItem);
    clearErrors();
  }, []);
  useEffect(() => {
    if (errors && Object.keys(errors)?.length > 0) {
      const listElementOutsideTab = ['category_id', 'service_id', 'type_id'];
      const firstErrorElementId = Object.keys(errors)[0];
      let elem = document.getElementById(firstErrorElementId);
      if (listElementOutsideTab.includes(firstErrorElementId)) {
        elem.scrollIntoView();
      } else {
        return setErrorElementId(firstErrorElementId);
      }
    }
  }, [errors]);
  const isLastApproved = lastApproved?.id === dataNew?.id || !_.isEmpty(lastApproved) && isParent ? true : false
  const checkStateCode = (code = '') => {

    if (_.isEmpty(code)) return false

    return code === 'closed' || code === 'flag_reject' ? true : false
  }
  const isShowResultApproved = id && checkStateCode(dataNew?.state?.code) && isLastApproved ? true : false
  const dataViewStage = dataNew?.state?.light_mode
  const bgColorStatus = dataViewStage?.bg_color ? dataViewStage?.bg_color : ''
  const borderStatus = dataViewStage?.border_color && dataViewStage?.border_color !== '' ? `1px solid ${dataViewStage.border_color}` : ''

  const colorTextStatus = dataViewStage?.label_color ? dataViewStage?.label_color : ''

  const listCheckType = [
    'rating',
    'inviteRate',
    'approveSLA',
    'changeTimeComplete',
  ];
  const isShowPopup = listCheckType.includes(typeDialog);

  const isNotPreviewDetailWork =
    !_.isEmpty(processWork) &&
      !_.isEmpty(dataDetailV2) &&
      !_.isEmpty(detailWork)
      ? true
      : false;
  const isShowDetail =
    (id &&
      isNotPreviewDetailWork &&
      userLogged === processWork.created_by_id) ||
      userLogged === processWork.user_id
      ? true
      : false;

  const openLoading =
    statusWork.isWorkDetailContent ||
      statusWork.isGetWorkDetail ||
      loadingWork ||
      isLoading ||
      statusWork.isCalling || statusUploadFile.isUploading || statusCommon.isLoading
      ? true
      : false;
  // check  phân quyền xem detail page
  const [isCheckRole, setIsCheckRole] = useState(true)
  useEffect(() => {
    if (id && !processWork && !dataDetailV2 && !detailWork) {
      if (userLogged !== processWork.created_by_id || userLogged !== processWork.user_id) {
        setIsCheckRole(false)
      }
    }
  }, [processWork, dataDetailV2, detailWork])
  const isLoadingUpdateSchedule = useSelector(state => state?.scheduleRequest?.status?.isLoading);

  const renderTitleCollapse = () => {
    if (!id) {
      return "Thông tin hồ sơ"
    }
    const { code } = type;
    if (code === 'cms') {
      return "Thông tin hồ sơ"
    }
    if (code === 'task') {
      return "Thông tin công việc"
    }
    return "Thông tin công việc"
  }


  const onSubmit = (values) => {
    if(values?.errorsFile?.length > 0){
      setError("filesError",{ type:"manual",message:"Vui lòng xóa file lỗi" })
      return 
    }
    onClickSave(values)
  }

  const handleCreateNewTeamplate = async() => {
    const name  =  await getValues('name_clone');
    if(!name){
      return toastFail('Chưa nhập tên biểu mẫu')
    }
      setTemplate(dataNew?.type?.code, {
        value: id,
        label: name,
      });
      toastSuccess('Lưu biểu mẫu thành công')
      resetField('name_clone')
  }

  const getDeadLineRequest = (params) => {
    const {department_id ,default_urgency} = params
    dispatch(getDeadline({
        login:userInfoAruze?.login,
        category_id:+getValues()?.category_id?.id,
        type_id:+getValues()?.type_id?.id,
        default_urgency: default_urgency || changeData?.default_urgency || '1',
        assign_department: +department_id,
        attribute_ids: dataNew?.attribute_value_ids?.map(i => i.attribute?.id),
        attribute_value_ids: dataNew?.attribute_value_ids?.map(i => i.id),
        date_created: convertDateStringLocalToISOUTC(
            moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
        ),
    }));
  };
  return (
    <PageComponent
      showAll
      onClickSave={onSubmit}
      handleSubmit={handleSubmit}
    >
      <LoadingHelper onCloseDialog={handleClose} openDialog={openLoading | isLoadingUpdateSchedule} />
      {isCheckRole ? (
        <>
          <Box className={classes.root}>
            <Box className={classes.rootHeader}>
              <Box className={classes.rootTitle}>

                <Typography className={classes.heading}>
                  {id
                    ? dataNew && dataNew?.name_request
                      ? `${dataNew.name_request} `
                      : ''
                    : 'Tạo mới hồ sơ'}
                </Typography>
                {!id && (
                  <BoxHeader
                    styleBox={{ width: '25%' }}
                    eleType="linkPopOver"
                    eleLeft="Danh sách biểu mẫu"
                    noPaddingHorizontal
                    dataOptions={dataOptions}
                    onCLickLink={handleCloneWork} // todo clone
                    flex="flex-end"
                  />
                )}
                {
                  id &&
                  <Box>
                    {
                      <Box className={classes.rootStatus}>
                        <Typography className={classes.headingStatus} style={{ backgroundColor: bgColorStatus, color: colorTextStatus, border: borderStatus }}>
                          {dataNew?.state?.name || ''}
                        </Typography>
                        <Typography className={classes.headingNameRequest}>
                          {dataNew && dataNew?.name ? `Mã CV: ${dataNew.name} ` : ''}
                        </Typography>
                      </Box>
                    }
                  </Box>
                }
              </Box>

            </Box>

            <CollapseTaskComponent
              title={renderTitleCollapse()}
              defaultShow={true}
              actionsRight
            // titleActions='Tạo tác vụ'
            >
              <ProfileInfomation
                getDeadLineRequest={getDeadLineRequest}
                errors={errors}
                control={control}
                setChangeDataCustom={setChangeDataCustom}
                onChangeSearch={onChangeSearch}
                getValues={getValues}
                isSearching={isSearching}
                setValue={setValue}
                state={state}
                isDisabled={isDisabled}
                resetField={resetField}
                handleSearchListFundCode={handleSearchListFundCode}
                setError={setError}
                clearErrors={clearErrors}
                setErrorElementId={setErrorElementId}
                dataListSearchProfile={dataListSearchProfile}
                paramsSearch={paramsSearch}
                serviceChangeID={serviceChangeID}
                watch={watch}
              />
              <Additional
                control={control}
                setChangeDataCustom={setChangeDataCustom}
                setValue={setValue}
                state={state}
                getValues={getValues}
              />
              <Submit
                control={control}
                errors={errors}
                setChangeDataCustom={setChangeDataCustom}
                onChangeSearch={onChangeSearch}
                getValues={getValues}
                setValue={setValue}
                state={state}
                isDisabled={isDisabled}
                id={id}
                getDeadLineRequest={getDeadLineRequest}
              />
            </CollapseTaskComponent>
            {/* {id && dataNew && dataNew?.last_approval_request && ( */}
            {/* {id && isShowResultApproved && !isParent && (
          <div style={{ padding: '16px 0' }}>
            <ItemRichText text={dataNew.request_text} />
          </div>
        )} */}
            {isShowResultApproved ? (
              <ResultDoneComponent
                statusWork={statusWork}
                processWork={lastApproved}
                handleActionsWork={handleActionsWork}
                generalInfo={detailWork?.general_info}
                isParent={isParent}
                userAvatar={processWork.created_by_avatar_url || ''}
                handleDownloadFile={handleDownloadFile}
              />
            ) : null}
            <ListInfo
              listAttachments={listAttachments}
              setListAttachments={setListAttachments}
              setErrorElementId={setErrorElementId}
              errorElementId={errorElementId}
              handleActionsWorkAprroved={handleActionsWorkAprroved}
              handleActionsWork={handleActionsWork}
              errors={errors}
              control={control}
              setChangeDataCustom={setChangeDataCustom}
              onChangeSearch={onChangeSearch}
              getValues={getValues}
              clearErrors={clearErrors}
              setError={setError}
              setValue={setValue}
              state={state}
              isDisabled={isDisabled}
              isSearching={isSearching}
              dataComment={dataComment}
              isReload={isReload}
              handleDataComment={handleDataComment}
              onClickUploadComment={onClickUploadComment}
              handleCheckFileMax={handleCheckFileMax}
              handleCheckTypeSupported={handleCheckTypeSupported}
              handleChangefileRejections={handleChangefileRejections}
              handleDownloadFileComment={handleDownloadFile}
              userLogged={userLogged}
              handleShowChat={handleShowChat}
              onClickSearchStaff={onClickSearchStaff}
              createGroupChat={createGroupChat}
              watch={watch}
              dataBakupRef={dataBakupRef}
              dataForEdit={dataForEdit}
              setDataForEdit={setDataForEdit}
              handleButtonApproveHistorySLA={handleButtonApproveHistorySLA}
              handleButtonRejectHistorySLA={handleButtonRejectHistorySLA}
            />
          </Box>
          <Footer
            handleActionNewButton={handleActionNewButton}
            handleSaveTemplate={handleSaveTemplate}
            processWork={dataNew}
            getValues={getValues}
            isDisabled={isDisabled}
            listActions={listActions}
            list={list}
            handleButtonCancel={handleButtonCancel}
            control={control}
            handleCreateNewTeamplate={handleCreateNewTeamplate}
          />
          <DiaLogHandle
            handleCancelWorkAprroved={handleCancelWorkAprroved}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse}
            onClickSaveReAssignment={onClickSaveReAssignment}
            onSearchUser={onSearchUser}
            deliverableItem={deliverableItem}
            onClickUpdateWork={onClickUpdateWork}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            onClickWorkRate={onClickWorkRate}
            submitChangeSLA={submitChangeSLA}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            isVisibleDone={isVisibleDone}
            closeDoneDialog={closeDoneDialog}
            handleCompleteWork={handleCompleteWork}
            handleDoneWork={handleDoneWork}
            fileUpload={fileUpload}
            InfoSLA={InfoSLA}
            currentId={currentId}
            idSLA={idSLA}
          />
        </>
      ) : (
        <>{!statusWork.isWorkDetailContent && !isShowDetail && <div className={classes.divNoData}>Bạn không có quyền xem chi tiết công việc</div>}</>
      )}
    </PageComponent>
  );
}

// NewCreateProFile.propTypes = {
//   onClickSave: PropTypes.func,
// };

export default NewCreateProFileNew;
