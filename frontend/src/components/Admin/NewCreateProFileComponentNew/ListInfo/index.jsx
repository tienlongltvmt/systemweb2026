import React, { memo, useEffect, useState, useMemo, useCallback } from 'react';
import { Box, Tabs, Tab, Typography } from '@material-ui/core';
import useStyles from './styles';
import Content from './Content';
import InfoMation from './InfoMation';
import UploadFileCustom from './UploadFile';
import { useDispatch, useSelector } from 'react-redux';
import { convertDataList, convertDataListDescription, handleDownLoadFile,convertItemFundLine } from '@constants/shared';
import './style.css';
import ActionComponent from './ActionComponent';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams, useLocation } from 'react-router';
import TreeBusiness from './TreeBusiness';
import AddInfo from './AddInfo';
import * as workActions from '@actions/work';
import DialogComponent from '@helpers/DialogComponent';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import CommentAndAttachComponent from './CommentAndAttachment';
import GroupChannelRocketComponent from './GroupChannelRocket';
import DialogListFile from '@helpers/DialogListFile';
import {map} from "lodash";
import {mapKeyTab,mapLabelTab} from "../constants";
import {getTabFieldsByPosition} from "../helpers";
import ListRating from './ListRatingComponent';
import HistorySLAComponent from './HistorySLAComponent';

const ListInfo = (props) => {
  const {
    listAttachments,
    setListAttachments,
    errors,
    control,
    setChangeDataCustom,
    onChangeSearch,
    getValues,
    clearErrors,
    setError,
    setValue,
    handleActionsWork,
    isDisabled,
    handleActionsWorkAprroved,
    isSearching,
    handleDataComment,
    dataComment,
    isReload,
    handleCheckTypeSupported,
    txtMaxFile,
    handleChangefileRejections,
    onClickUploadComment,
    handleDownloadFileComment,
    handleCheckFileMax,
    onClickSearchStaff,
    handleShowChat,
    createGroupChat,
    userLogged,
    errorElementId,
    setErrorElementId,
    watch,
    dataBakupRef,
    dataForEdit,
    setDataForEdit,
    handleButtonApproveHistorySLA,
    handleButtonRejectHistorySLA
  } = props;
  const { id } = useParams();
  const [tab, setTab] = useState();
  const dispatch = useDispatch();
  const classes = useStyles();
  const history = useHistory();
  const handleChange = (event, newValue) => {
    setTab(newValue);
  };
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
  //use selector
  const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
  const listFundConvert = listFundCenter && convertDataList(listFundCenter);
  const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
  const listCommitmentConvert = listCommitment && convertDataList(listCommitment);
  const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
  const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
  const files = useSelector((state) => state?.work?.listFiles);

  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const {DATA = {}} = dataWorkDetailNewV2;
  const { DATA : dataNew ={},VIEW={}} = DATA;
  const { 
    children =[],
    additional_request =[],
    // attachments =[],
    messages =[],
    fund = {},
    request_text =""
    } = dataNew;
    // const {  attachments =[],} = dataForEdit;
    const {fields =[]} = VIEW;
  // state
  const [isLoading, setIsLoading] = useState(false);
  const [isVisble, setIsVisible] = useState(false);
  React.useEffect(() => {
      if (dataForEdit.fund_lines) {
        handleSetData(dataForEdit.fund_lines);
        // handleSetData(dataNew.fund_lines);
      }
      if(dataNew.fund_reason_id){
        setValue(`fund_reason_id`, convertItemFundLine(dataNew.fund_reason_id));
      }
      if(dataNew.name_request){
        setValue(`name_request`, dataNew.name_request);
      }
      if(dataNew.short_name){
        setValue(`short_name`, dataNew.short_name);
      }
      if(dataNew.request_text){
        setValue(`request_text`, dataNew.request_text);
      }

      //for tab thong tin bo sung
      if(dataNew.partner_name){
        setValue(`partner_name`, dataNew.partner_name);
      }
      if(dataNew.contract_department_sign){
        setValue(`contract_department_sign`, dataNew.contract_department_sign);
      }
      if(dataNew.note){
        setValue(`note`, dataNew.note);
      }

  }, [dataWorkDetailNewV2,dataForEdit]);

  const checkAdvance = (item) => {
    return item.advance_amount > 0 && item.advance_amount - item.budget_amount > 0 ;
  };

  const handleSetData = (data) => {
    if (!_.isEmpty(data) && Array.isArray(data) && data?.length > 0) {
      // const isHaveAdvance = data.every(checkAdvance);

      // const isHaveOneAdvance = data.some((item)=>item.advance_amount > 0)
    
      // const isCreateWithAdvance = getValues().isAdvance && !isHaveAdvance  && !isHaveOneAdvance ;

      // setValue('isAdvance', isCreateWithAdvance);
      const dataConvert = map(data,(item)=>{
        const {amount_fund,amount_advance,amount_related_advance,amount_related_fund} = item;
        const fund_center_id = item.fund_center_id ? convertItemFundLine(item.fund_center_id) : false;
        const commitment_group_id = item.commitment_group_id ? convertItemFundLine(item.commitment_group_id) : false;
        const itemR = {
          amount_fund,
          amount_advance,
          amount_related_advance,
          amount_related_fund,
          };

        if(fund_center_id){
          itemR.fund_center_id = fund_center_id
        }
        if(commitment_group_id){
          itemR.commitment_group_id = commitment_group_id
        }
        return itemR;
      })

      setValue('fund_lines',dataConvert);

      dataConvert.map((item, index) => {
        for (const [key, value] of Object.entries(item)) {
          setValue(`fund_lines.${index}.${key}`,value);
        }
      });
    }
  };
  const handleOnChangeText = (fielName, content, contentLengt) => {
    setValue('request_text',content)
    setChangeDataCustom('request_text',content)
    if (content && typeof content === 'string' && content !== '') {
      clearErrors('request_text')
    }
  }


  // useEffect(() => {
  //    handleSetValueDetail(dataNew);
  // }, [dataNew]);
  // const handleSetValueDetail = (data) => {
  //   const { request_text = ""} = data;
  //   // setValue('name_request', data?.name_request);
  //   request_text &&  setValue('request_text', request_text);
  //   // if(id){
  //   //   setValue('partner_name', data?.partner_name ? data?.partner_name : '');
  //   //   setValue('contract_department_sign', data?.contract_department_sign ? data?.contract_department_sign : '');
  //   // }
  //   // dispatch(workActions.actionAddContentProfile(data?.request_text_html));
  // };


  const handleChangeCreateSubtask = () => {
    history.push({ pathname: `${PATH_ROUTE.createSubrequest}/${id}` });
  };
  const handleChangeBudgetAdvance = () => {
    history.push({ pathname: `${PATH_ROUTE.createSubTaskCMS}/${id}` });
  };
  const listReason = useSelector((s) => s.work.fundReasons);

  const keyAddInfo = !id ? 3 : 4;
  const styleSubTask = {
    minWidth: '70px',
    marginRight: '3px',
    padding: 0,
    marginLeft: 2,
  };

  function arrayMin(arr) {
    return arr.reduce(function (p, v) {
      return p < v ? p : v;
    });
  }

  const dataParent = useSelector((state) => state?.work?.dataParentDetail);

  // const handleReverse = (data) => {
  //   if (Array.isArray(data) && data?.length > 0) {
  //     return _.reverse(data)
  //   }
  // };
  const dataTree = Object.keys(dataParent)?.length > 0 ? dataParent?.DATA : detailWorkV2;
  const list = useMemo(() => {
    const listChildren = dataTree?.children?.length > 0 ? dataTree.children : [];
    //   const listChildren = listChildren?.length > 0 ? listChildren.filter((child) => child.org_level === 4) : [];
    // bỏ reserve theo ý kiến của BA và BE
    const listSubTask = Array.isArray(listChildren)
      ? listChildren?.map((item) => {
          return {
            name: item.department_name ? item.department_name : 'Hồ sơ trình tạm ứng',
            listSubTask: item.subtask,
            step: arrayMin(item.subtask)?.step,
          };
        })
      : listChildren
      ? Object.keys(listChildren).map((key) => {
          return { name: key, listSubTask: listChildren[key] };
        })
      : [];
    const taskFundLine = listSubTask.filter((i)=>i.name === 'Hồ sơ trình tạm ứng').map((item)=>{
      return {
        ...item,
        listSubTask:item.listSubTask,
      }
    })
    const result = _.uniqBy([...taskFundLine,...listSubTask],'name')
    return result;
  }, [dataTree]);

  const onClose = () => {
    setIsVisible(false);
    dispatch(workActions.actionResetFile());
  };

  const handleClickFile = (item) => {
    handleDownloadFileComment(item.id);
  };

  // const renderContent = () => {
  //   return (
  //     <>
  //       <div className={classes.listFileModal}>
  //         {Array.isArray(files) && files.length > 0 ? (
  //           files.map((e) => {
  //             return (
  //               <div className={classes.list}>
  //                 <div className={classes.groupList}>
  //                   <img src={iconAttachActive} className={classes.iconFile} />
  //                   <Typography noWrap className={classes.textFileModal}>
  //                     {e?.file_name ? e.file_name : ''}
  //                   </Typography>
  //                 </div>
  //                 <div className={classes.groupList}>
  //                   <img src={iconDownloadFile} className={classes.iconFile} onClick={() => handleClickFile(e)} />
  //                 </div>
  //               </div>
  //             );
  //           })
  //         ) : (
  //           <div
  //             style={{
  //               marginTop: 24,
  //               display: 'flex',
  //               justifyContent: 'center',
  //               alignItems: 'center',
  //             }}
  //           >
  //             Không có file đính kèm
  //           </div>
  //         )}
  //       </div>
  //     </>
  //   );
  // };
  const isFund = getValues()?.is_fund ? true : false;
  const isCreateNotFund = !id && !isFund;
  const isCreateHaveFund = !id && isFund;
  const isHaveInfoMationTable = true;

  const location = useLocation();
  const isTypeCms = id && processWork && processWork?.type === 'cms';
  const isNotTypeCms = id && processWork.type !== 'cms';
  const isNewPage = !id && location.pathname === PATH_ROUTE.newCreateProfile;
  const handleChangeTab = (tab) =>{
    setTab(tab)
    setErrorElementId('')
  }

  // const checkRenderTab = (tab) => {
  //   if(errorElementId && errorElementId !== ''){
  //       if(errorElementId === 'name_request' || errorElementId === 'request_text'){
  //         return 'isShowContent'
  //       }
  //       if(errorElementId === 'short_name' || errorElementId ===  'fund_reason_id' || errorElementId ===  'fund_lines' || errorElementId ===  'budget_lines'){
  //         return 'isShowInfoMation'
  //       }
  //   }
  //   if (isTypeCms) {
  //     if(processWork.last_approval_request){
  //       switch (tab) {
  //         case 0:
  //           return 'isShowTree';
  //         case 1:
  //           return 'isShowInfoMation';
  //         case 2:
  //           return 'isShowFileUpload';
  //         case 3:
  //           return 'isShowComment';
  //         case 4:
  //           return 'isShowAddInfo';
  //         case 5:
  //           return 'isShowChat';
  //         default:
  //           return '';
  //       }
  //     }
  //     else if (isHaveInfoMationTable) {
  //       switch (tab) {
  //         case 0 :
  //           return 'isShowContent';
  //         case 1 :
  //           return 'isShowInfoMation';
  //         case 2:
  //           return 'isShowTree';
  //         case 3:
  //           return 'isShowAction';
  //         case 4:
  //           return 'isShowFileUpload';
  //         case 5:
  //           return 'isShowComment';
  //         case 6:
  //           return 'isShowAddInfo';
  //         case 7:
  //           return 'isShowChat';
  //         default:
  //           return '';
  //       }
  //     } else {

  //       switch (tab) {
  //         case 0 :
  //           return 'isShowContent';
  //         case 1:
  //           return 'isShowTree';
  //         case 2:
  //           return 'isShowAction';
  //         case 3:
  //           return 'isShowFileUpload';
  //         case 4:
  //           return 'isShowComment';
  //         case 5:
  //           return 'isShowAddInfo';
  //         case 6:
  //           return 'isShowChat';
  //         default:
  //           return '';
  //       }
  //     }
  //   } else if(typePage === 'schedule'){
  //     switch (tab) {
  //       case 0:
  //           return 'isShowContent';
  //       case 1:
  //         return 'isShowFileUpload';
  //       case 2:
  //         return 'isShowComment';
  //       case 3:
  //         return 'isShowChat';
  //       default:
  //         return '';
  //    }
  //   }else {
  //     if(processWork.last_approval_request){
  //       switch (tab) {
  //         case 0:
  //           return 'isShowTree';
  //         case 1:
  //           return 'isShowFileUpload';
  //         case 2:
  //           return 'isShowComment';
  //         case 3:
  //           return 'isShowAddInfo';
  //         case 4:
  //           return 'isShowChat';
  //         default:
  //           return '';
  //       }
  //     }
  //     if (isNotTypeCms) {
  //       switch (tab) {
  //         case 0 :
  //           return 'isShowContent';
  //         case 1:
  //           return 'isShowTree';
  //         case 2:
  //           return 'isShowAction';
  //         case 3:
  //           return 'isShowFileUpload';
  //         case 4:
  //           return 'isShowComment';
  //         case 5:
  //           return 'isShowChat';
  //         default:
  //           return '';
  //       }
  //     }
  //   }
  //   if (isCreateHaveFund) {

  //     switch (tab) {
  //       case 0 :
  //         return 'isShowContent';
  //       case 1:
  //         return 'isShowInfoMation';
  //       case 2:
  //         return 'isShowFileUpload';
  //       case 3:
  //         return 'isShowAddInfo';
  //       default:
  //         return '';
  //     }
  //   } else {
  //     switch (tab) {
  //       case 0 :
  //         return 'isShowContent';
  //       case 1:
  //         return 'isShowFileUpload';
  //       case 2:
  //         return 'isShowAddInfo';
  //       default:
  //         return '';
  //     }
  //   }
  // };

  const checkRenderTabNew = (tab)=>{
    if(errorElementId && errorElementId !== ''){
      if(errorElementId === 'name_request' || errorElementId === 'request_text'){
        return 'isShowContent'
      }
      if(errorElementId === 'short_name' || errorElementId ===  'fund_reason_id' || errorElementId ===  'fund_lines' || errorElementId ===  'budget_lines'){
        return 'isShowInfoMation'
      }
  }
  const currentTab= tab || 'cms_content_tab';
    switch (currentTab) {
      case mapKeyTab['noidunghoso'] :
        return 'isShowContent';
      case mapKeyTab['noidungcongviec'] :
        return 'isShowContent';
      case mapKeyTab['noidungdichvuhotro'] :
        return 'isShowContent';
      case mapKeyTab['ttngansach'] :
        return 'isShowInfoMation';
      case mapKeyTab['ketquaxuly'] :
        return 'isShowTree';
      case mapKeyTab['lichsuSLA'] :
        return 'isShowHistorySLA';
        // the case does not exist
      case mapKeyTab['...']:
        return 'isShowAction';
      case mapKeyTab['filedinhkem']:
        return 'isShowFileUpload';
      case mapKeyTab['noidungtraodoi']:
        return 'isShowComment';
        // the case does not exist
      case mapKeyTab['ttbs']:
        return 'isShowAddInfo';
      case mapKeyTab['nhomtraodoi']:
        return 'isShowChat';
      case mapKeyTab['danhgia']:
        return 'isShowRate';
      default:
        return '';
    }
  };

  const isShowContent = checkRenderTabNew(tab) === 'isShowContent' || (tab === 0 && !id) ? 'block' : 'none';

  const isShowInfoMation = checkRenderTabNew(tab) === 'isShowInfoMation' || (isNewPage && tab === 1 && isFund) ? 'block' : 'none';
  const isShowTree = checkRenderTabNew(tab) === 'isShowTree' ? 'block' : 'none';

  const isShowAction = checkRenderTabNew(tab) === 'isShowAction' ? 'block' : 'none';

  const isShowComment = checkRenderTabNew(tab) === 'isShowComment' ? 'block' : 'none';

  const isShowFileUpload = checkRenderTabNew(tab) === 'isShowFileUpload' ? 'block' : 'none';

  const isShowAddInfo = checkRenderTabNew(tab) === 'isShowAddInfo' ? 'block' : isCreateNotFund && tab === 2 ? 'block' : 'none';
  
  const isShowChat = checkRenderTabNew(tab) === 'isShowChat' ? 'block' : 'none';

  const isShowRate = checkRenderTabNew(tab) === 'isShowRate' ? 'block' : 'none';

  
  const isShowHistorySLA = checkRenderTabNew(tab) === 'isShowHistorySLA' ? 'block' : 'none';

  let listTaskRender = [];

  listTaskRender =id && processWork.last_approval_request === true ? listLastApproved : isCreateHaveFund ? listDefault : isCreateNotFund ? listNotFund : isTypeCms && !isHaveInfoMationTable ? listNotFundDetail : isTypeCms && isHaveInfoMationTable ? listApprove : listTaskService;
  useEffect(()=>{
    if(processWork.last_approval_request){
      setTab(0)
    }
  },[processWork])
  useEffect(()=>{
    if(errorElementId && errorElementId !== ''){
      if(checkRenderTabNew() === 'isShowContent'){
        setTab(0)
      } 
      if(checkRenderTabNew() === 'isShowInfoMation'){
        setTab(1)
      }
      let elem = document.getElementById(errorElementId);
      if(elem) {
        elem.scrollIntoView()
      }
    }

  },[errorElementId])

  const listTabByPosition = getTabFieldsByPosition(fields, dataNew?.type?.code);
  if(listTabByPosition && listTabByPosition.length > 0 && !listTabByPosition.find(e=>e == mapKeyTab["nhomtraodoi"]))
  {
    listTabByPosition.push(mapKeyTab["nhomtraodoi"]);
  }
  return (
    <Box className={classes.root}>
      <nav className="left">
        {Array.isArray(listTabByPosition) &&
          listTabByPosition?.length > 0 &&
          listTabByPosition.map((item, index) => {
            const currentTab= tab || listTabByPosition[0];
            const isSelected = currentTab === item ? true : false;

            const isSubTask = item === 'Tác vụ' ? true : false;
            const isUploadFileBudget = item === 'File đính kèm'  && id && getValues().is_fund ? true : false;
            return (
             <>
             {
              !isSubTask &&  <p
                className={`tab ${isSelected ? 'selected' : ''}`}
                // style={{ zIndex: listTaskRender.length - index ,display:isSubTask ? 'none' :'block' }}
                onClick={() => handleChangeTab(item)}
                style={isSubTask ? styleSubTask : { minWidth: 'unset', marginLeft: isUploadFileBudget ? '-4px' : '-1px' }}
              >
                {mapLabelTab[item]}
              </p>
             }
             </>
            );
          })}
      </nav>
      <div style={{ display: isShowContent }}>
        <Content
          control={control}
          errors={errors}
          clearErrors={clearErrors}
          setError={setError}
          setValue={setValue}
          handleOnChangeText={handleOnChangeText}
          getValues={getValues}
          isDisabled={isDisabled}
          data ={request_text}
        />
      </div>
      {
        <div style={{ display: isShowInfoMation }}>
          <InfoMation
            setChangeDataCustom={setChangeDataCustom}
            onChangeSearch={onChangeSearch}
            getValues={getValues}
            errors={errors}
            control={control}
            setValue={setValue}
            isDisabled={isDisabled}
            isSearching={isSearching}
            watch={watch}
            data = {dataNew}
            dataBakupRef={dataBakupRef}
            dataForEdit={dataForEdit}
            setDataForEdit={setDataForEdit}
          />
        </div>
      }
      <div style={{ display: isShowTree }}>
        <TreeBusiness
          isDisabled={isDisabled}
          listSubTaskSort={list}
          handleActionsWork={handleActionsWork}
          handleActionsWorkAprroved={handleActionsWorkAprroved}
          setIsVisible={setIsVisible}
          setIsLoading={setIsLoading}
          detailWorkV2={detailWorkV2}
          children ={children}
          additional_request ={additional_request}
          handleClickFile={handleClickFile}
        />{' '}
      </div>
      <div style={{ display: isShowAction }}>
        <ActionComponent
          isDisabled={isDisabled}
          subTaskWork={processWork?.subtask}
          listSubTaskSort={list}
          handleChangeCreateSubtask={handleChangeCreateSubtask}
          detailWorkV2={detailWorkV2}
          handleActionsWork={handleActionsWork}
        />
      </div>
      <div style={{ display: isShowRate }}>
        <ListRating />
      </div>
      <div style={{ display: isShowFileUpload }}>
        {' '}
        <UploadFileCustom 
          listAttachments={listAttachments}
          setListAttachments={setListAttachments}
          isDisabled={!isDisabled} 
          setChangeDataCustom={setChangeDataCustom}
          // data = {attachments}
          dataForEdit={dataForEdit}
          setDataForEdit = {setDataForEdit}
          errors={errors}
          control={control}
          setValue={setValue}
        />{' '}
      </div>
      {id && (
        <div
          style={{
            display: isShowComment,
          }}
        >
          <CommentAndAttachComponent
            stateComment={dataComment}
            isReload={isReload}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            txtMaxFile={txtMaxFile}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={processWork?.history || []}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleDownloadFile={handleDownloadFileComment}
            control={control}
            setValue={setValue}
            getValues={getValues}
            messages = {messages}
          />
        </div>
      )}

      <div
        style={{
          display: isShowAddInfo,
        }}
      >
        <AddInfo isDisabled={isDisabled} control={control} setValue={setValue}  setChangeDataCustom={setChangeDataCustom} />{' '}
      </div>
      <div
        style={{
          display: isShowChat,
        }}
      >
        <GroupChannelRocketComponent
          user_id={userLogged}
          handleShowChat={handleShowChat}
          onClickSearchStaff={onClickSearchStaff}
          createGroupChat={createGroupChat}
        />
      </div>
      <div
        style={{
          display: isShowHistorySLA,
        }}
      >
        <HistorySLAComponent
          handleButtonApproveHistorySLA={handleButtonApproveHistorySLA}
          handleButtonRejectHistorySLA={handleButtonRejectHistorySLA}
        />
      </div>
       <DialogListFile
          openDialog={isVisble}
          onCloseDialog={onClose}
          loading={isLoading}
          handleClickFile={handleClickFile}
          files={files}
          isPreview={true}
       />
    </Box>
  );
};

ListInfo.propTypes = {};

export default ListInfo
const listDefault = ['Nội dung hồ sơ', 'Thông tin ngân sách', 'File đính kèm', 'Thông tin bổ sung'];
const listNotFund = ['Nội dung hồ sơ', 'File đính kèm', 'Thông tin bổ sung'];

const listTabShowPageSchedule = ['Nội dung công việc', 'File đính kèm', 'Nội dung trao đổi', 'Nhóm trao đổi'];
const listNotFundDetail = ['Nội dung hồ sơ', 'Kết quả xử lý', 'Tác vụ', 'File đính kèm', 'Nội dung trao đổi', 'Thông tin bổ sung', 'Nhóm trao đổi'];
const listApprove = [
  'Nội dung hồ sơ',
  'Thông tin ngân sách',
  'Kết quả xử lý',
  'Tác vụ',
  'File đính kèm',
  'Nội dung trao đổi',
  'Thông tin bổ sung',
  'Nhóm trao đổi',
];

const listTaskService = ['Nội dung xử lý', 'Kết quả xử lý', 'Tác vụ', 'File đính kèm', 'Nội dung trao đổi', 'Nhóm trao đổi'];

const listLastApproved = ['Kết quả xử lý', 'File đính kèm', 'Nội dung trao đổi', 'Thông tin bổ sung', 'Nhóm trao đổi'];
