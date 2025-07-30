import React, { memo, useEffect, useState } from 'react';
import { LoadingHelper } from '@helpers/';
import PageComponent from '@helpers/PageComponent';
import { Box, Button, Typography } from '@material-ui/core';
import { getKeyByFiledName, listFiled } from './contant';
import { useForm } from 'react-hook-form';
import validate from './validate';
import { yupResolver } from '@hookform/resolvers/yup';
import useStyles from './styles';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { useHistory, useParams } from 'react-router';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import * as _ from 'lodash';
import ListInfoProject from './ListInfoProject';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as commonActions from '@actions/common';
import * as commentActions from '@actions/comment';
import {
  convertObjectValue,
  convertDataList,
  convertDateStringToLocal,
  checkValidateString
} from '@constants/shared';
import Infomation from './Infomation';
import { listProjectLevel } from './contant';
import { uploadProject } from '@services/apis/uploadFile';
import Footer from './Footer';
import GantChartComponent from './GantChartComponent';
import { toastFail, toastSuccess } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import DialogProject from './DialogProject';
import Divider from '@material-ui/core/Divider';
import { PATH_ROUTE } from '@constants/pathRoute';

const NewCreateProject = (props) => {
  // useStyles
  const classes = useStyles();
  // props
  const {
    onClickSave,
    handleChangeFile,
    dataItem,
    handleCheckFileMax, // check file max
    handleCheckTypeSupported, // check type file support
    onClickUploadComment, // click upload comment
    handleDataComment, // handle get data comment
    dataComment, // data comment / tab nd trao doi
    handleChangefileRejections,
    handleDownloadFile,
    isLoadingHelper,
    setIsLoadingHelper,
    fileUpload,
    getDataDetail,
    isLoadingComment,
    dataShowComment,
    handleStartProject, // start dự án
    handleChangeToDetailPage,
    //reset files uploaded
    setFileUpload,
    // list files delete 
    deleteFileIds,
    // reset list files delete
    setDeleteFileIds
  } = props;
  // dispatch
  const dispatch = useDispatch();
  // useForm
  const {
    values,
    formState: { errors },
    handleSubmit,
    control,
    watch,
    register,
    reset,
    methods,
    getValues,
    setValue,
    clearErrors,
    setError,
    resetField,
    
  } = useForm({
    resolver: yupResolver(validate),
  });

  // use history
  const history = useHistory();
  // useState
  const [isDisabled, setIsDisabled] = useState(false);
  const [errorElementId, setErrorElementId] = useState('');
  const [isSearching, setIsSearching] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [type,setType] = React.useState('chart');
  const [open,setOpen] = useState(false);
  const login = getUserInfoAruze().login;
  const { id } = useParams();
  const [currentKey,setCurrentKey] = useState('')
  // useSelector data
  const dataActionCommon = useSelector((state) => state.common.dataAction);
  const dataCommon = useSelector((state) => state.common.dataCommon);
  const statusCommon = useSelector((state) => state.common.status);
  const dataSearch = useSelector((state) => state.common.dataSearch);
  const detailCommon = useSelector((state) => state.common.dataDetail);
  const errorWork = useSelector((state) => state.common.errors);
  const convertCommonData =
    !_.isEmpty(dataCommon) && dataCommon.length > 0
      ? convertDataList(dataCommon, true)
      : [];
  const dataOption =
    !_.isEmpty(dataSearch) && dataSearch.length > 0
      ? convertDataList(dataSearch, true)
      : convertCommonData;
  //
  const handleOnChangeText = (fielName, content, contentLengt, editor) => {
    setValue('editor', editor.getContent());
    setValue('description', editor.getContent({ format: 'text' }));
  };

  //  sử dụng để click vào filed select and call api nếu key có tồn tại
  const handleFocus = (name) => {
    setIsLoading(true);
    const { actionCommonRequest, actionResetDataCommon } = commonActions;
    const key = getKeyByFiledName(name);
    setCurrentKey(key)
    let payload = {
      login,
      params: {
        args: [],
        limit:20,
      },
    };
    if(key === 'res.partner'){
      payload = {
        login,
        params: {
          args: [ ['is_company', '=', true] ],
          limit:20,
        },
      };
    }
    if( key === 'hr.department'){
      payload = {
        login
      };
    }
    if (!key || key == '') {
      dispatch(actionResetDataCommon());
      setIsLoading(false);
      return;
    }
    dispatch(actionCommonRequest({ data: payload, key, method: key === 'hr.department' ? 'get_department_list' :'search' }));
  };

  //  sử dụng search filed
  const handleSearch = (data) => {
    const { inputValue, fieldName } = data;
    if (!_.isEmpty(String(inputValue))) {
      setIsSearching(true);
      let keySearch = ''
      if(fieldName.split('.')?.length > 2){
        keySearch = getKeyByFiledName(fieldName.split('.')[2])
      }else{
        keySearch = getKeyByFiledName(fieldName);
      }
      setParamsSearch({
        key_word: String(inputValue).trim(),
        key: keySearch,
      });
    }
    if (_.isEmpty(String(inputValue))) {
      setIsSearching(false);
      setParamsSearch({
        key_word: '',
        key: '',
      });
      dispatch(commonActions.actionRestDataSearch());
    }
  };
  // loading list select option
  useEffect(() => {
    if (statusCommon.isLoading && dataCommon) {
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
    }
  }, [statusCommon, dataCommon]);
  // new ticket set default department if length === 1
  useEffect(() => {
    if(dataCommon && !isLoading){
      if(currentKey === 'hr.department'){
        setValue('department_id',convertObjectValue(dataCommon[0]))
      }
    }
  },[dataCommon,isLoading])
  // 
  const [paramsSearch, setParamsSearch] = useState({
    key_word: '',
    key: '',
  });
  // effect check search bởi keyword và filed name
  useEffect(() => {
    if (!_.isEmpty(paramsSearch.key_word) && !_.isEmpty(paramsSearch.key)) {
      const timeOutId = setTimeout(() => {
        const { actionCommonSearchRequest } = commonActions;
        const payloadSearch = {
          login: login,
          params: {
            args: [['name', 'ilike', paramsSearch?.key_word]],
            limit:20,
          },
        };
        if(paramsSearch.key === 'res.partner'){
          payloadSearch.params.args =  [['name', 'ilike', paramsSearch?.key_word],['is_company', '=', true]]
        }
        return dispatch(
          actionCommonSearchRequest({
            data: payloadSearch,
            key: paramsSearch.key,
            method: 'search',
          })
        );
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [paramsSearch]);

  useEffect(() => {
    const isGetSearch = statusCommon;
    if (isGetSearch) {
      setIsSearching(false);
    }
  }, [statusCommon]);
  //  go to div have error field
  // useEffect(() => {
  //   if (errors && Object.keys(errors)?.length > 0) {
  //     const listElementOutsideTab = listFiled.map((item) => item.name);
  //     const firstErrorElementId = Object.keys(errors)[0];
  //     let elem = document.getElementById(firstErrorElementId);
  //     if (listElementOutsideTab.includes(firstErrorElementId)) {
  //       elem.scrollIntoView();
  //     } else {
  //       return setErrorElementId(firstErrorElementId);
  //     }
  //   }
  // }, [errors]);
  //

  const handleChange = (data, fieldName , key , name) => {
    // todo
    if(Array.isArray(dataCommon) && dataCommon.length <= 0) return
    // case user_id  
    if(name !== 'user_id') return
    let dataDetail = { } 
    if(dataSearch?.length > 0){
      dataDetail = dataSearch.find(item => item.id === data.id)
    }else{
      dataDetail = dataCommon.find(item => item.id === data.id)
    }
    const { employee_id = { },department_id = {} } = dataDetail
    // check employee and set
    setValue(`${fieldName}.${key}.email`,!_.isEmpty(employee_id) && employee_id?.work_email !== false ? employee_id?.work_email : null)
    // check empty department and set
    setValue(`${fieldName}.${key}.department_id`,!_.isEmpty(department_id) ? convertObjectValue(department_id) : null)
  };
  const handleSetDataDetail = (data) => {
    let res;
    if(_.isEmpty(data)) return
    const listKey = Object.keys(data);
    if (listKey?.length > 0) {
      listKey?.forEach((key) => {
        const keySplit = key.split('_');
        if (typeof data[key] === 'object') {
          res = convertObjectValue(data[key], true);
          if(!_.isEmpty(res) && res?.id && res?.label !=='') {
          setValue(key, res);
          }
        }
        if (typeof data[key] === 'string') {
          res = data[key] ? data[key] : '';
          setValue(key, res);
        }
        if (typeof data[key] === 'number') {
          res = data[key] ? data[key] : 0;
          setValue(key, res);
        }
        if (keySplit[keySplit.length - 1] === 'date') {
          setValue(key, convertDateStringToLocal(data[key]));
        }
        if (key === 'project_level') {
          const dataDetail = listProjectLevel.find((i) => i.id === data[key]);
          setValue(key, convertObjectValue(dataDetail, true));
        }
        setValue('editor', data['description']);
        if (Array.isArray(data[key]) && data[key]?.length > 0 && id) {
          let dataList = [];
          data[key]?.forEach((item, index) => {
            const childKey = Object.keys(item);
            let view = {};
            if (Array.isArray(childKey) && childKey.length > 0) {
              childKey.forEach((child) => {
                const childSplit = child.split('_')
                if (typeof item[child] === 'object') {
                  view[child] = convertObjectValue(item[child]);
                }
                if (typeof item[child] === 'string') {
                  view[child] = item[child] || '';
                }
                if (typeof item[child] === 'number') {
                  view[child] = item[child] || 0;
                }
                if (child === 'deadline') {
                  view[child] = convertDateStringToLocal(item[child])
                }
                if (childSplit[childSplit.length - 1] === 'date') {
                  view[child] = setValue(key, convertDateStringToLocal(item[child]));
                }
              });
            }
            dataList.push(view);
          });
          setValue(key, dataList);
        }
        // add case code clone
        if(!id && key === 'code'){
          setValue(key,'')
        }
      });
    }
  };

  useEffect(() => {
    if (!_.isEmpty(detailCommon)) {
      handleSetDataDetail(detailCommon.DATA);
    }
  }, [detailCommon,id]);

  useEffect(() => {
    reset(dataItem);
    dispatch(commentActions.actionResetDataComment())
  }, []);

  const handleUploadFile =  (data,project_id) => {
      uploadProject(data)
      .then((response)=>{
        const { data } = response
        if(data.RESULT){
          toastSuccess(data?.MESSAGE ? data?.MESSAGE : 'Upload file thành công')
          if(getValues().start){
            return handleStartProject(project_id)
          }
        }else{
        toastFail(data?.MESSAGE ? data?.MESSAGE : 'Upload file thất bại')
        }
      })
      .catch((err)=>{
        toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : 'Đã có lỗi xảy ra khi upload file')
      })
      .finally(()=>{
        setFileUpload([])
        setDeleteFileIds([])
        // case start break finnaly --> pending finally start project
        if(getValues().start) return
        // check lại case chinh sua du an 
        if(!id){
          handleChangeToDetailPage(project_id)
        }else{
          getDataDetail(id)
        }
        setIsLoadingHelper(false)
        setIsDisabled(false)
      })
  };
  const typePopup = watch('typePopup')
  useEffect(() => {
    if (errorWork && !statusCommon.isAction) {
      setIsLoadingHelper(false);
    }
    if(statusCommon.isAction){
      if(typePopup && typePopup !== '') return setIsLoadingHelper(true)
      handleCheckSuccess()
    }
    if(statusCommon.isGetDetail === true) {
      if(!id) {
        dispatch(commonActions.actionResetCloneProject())
      }
      setIsLoadingHelper(false)
    }
  }, [statusCommon,typePopup]);

  // #case 1 : tạo mới
  // #case 2 : tạo mới kèm file 
  // #case 3 : tạo mới kèm bắt đầu dự án
  // #case 4 : tạo mới , dính kèm file , bắt đầu dự án
  // #case 5 : chỉnh sửa
  // #case 6 : chỉnh sửa kèm file 

  
   const handleCheckSuccess = async() =>{
      if (fileUpload && fileUpload.length > 0 || deleteFileIds && deleteFileIds?.length > 0) {
        const transactionObjId = id ? id : dataActionCommon.DATA;
        const emailLogin = login;
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('project_id', transactionObjId);
        formDataUploadFile.append('login', emailLogin);

        for (let i = 0; i < fileUpload.length; i++) {
          formDataUploadFile.append('file', fileUpload[i]);
        }
        if(id) {
           return handleUploadFile(formDataUploadFile,id);
        }
        return handleUploadFile(formDataUploadFile,transactionObjId);
      }
      if(getValues().start){
        return handleStartProject(dataActionCommon.DATA)
      }
      if(id){
        setIsLoadingHelper(false);
        setIsDisabled(false)
        return getDataDetail(id)
      }else {
        handleChangeToDetailPage(dataActionCommon.DATA)
        setIsLoadingHelper(false);
      }
  }
  const maxTime = watch('estimate_end_date')
  // STATE PROJECT STYLE
  const dataViewState = detailCommon?.DATA?.state?.light_mode
  // background color state
  const bgColorStatus = dataViewState?.bg_color ? dataViewState?.bg_color : ''
  // border state
  const borderStatus = dataViewState?.border_color && dataViewState?.border_color !== '' ?  `1px solid ${dataViewState.border_color}` : ''
  // text color state
  const colorTextStatus = dataViewState?.label_color ? dataViewState?.label_color : ''
  // label state project
  const labelStatus = detailCommon?.DATA?.state?.name || ''
  // handle close popup
  const closeDialog = (action = false) => {
    setOpen(false)
    setValue('typePopup','')
    if(action) {
      // open loading for action continue,doing,...
      setIsLoadingHelper(true)
      // pending for update data id server
      setTimeout(()=> {
        getDataDetail(id)
      },700)
    } 
  }
  // on change text field
  const handleOnChange = (name,text) => {
    const isError = checkValidateString(text)
    // only check code error
    if(isError && name === 'code'){
      return setError(name,{ type:'focus',message:'Không được nhập kí tự đặc biệt'})
    }
    clearErrors(name)
  }
  
  const onSubmit = (values) => {
    const milestoneErrors = hanldeValidationMilestone(values.milestones)

    if(milestoneErrors.length > 0) {
      milestoneErrors.forEach((item)=>{
        setError(item,{type:'manual',message:'Chọn thời gian'})
      })
      return
    }
    if(values?.errorsFile?.length > 0){
      setError("filesError",{ type:"manual",message:"Vui lòng xóa file lỗi" })
      return 
    }
    onClickSave(values)
  }
  const hanldeValidationMilestone = (arr) => {
    let errors = []
    arr.forEach((item,index) => {
      if(item?.name && !item?.deadline){
          errors.push(`milestones.${index}.deadline`)
      }
    })
    return errors
  } 
  // view ganttchart and request_count
  const viewRight = () => {
    if(!id) return
    
    if(_.get(detailCommon?.DATA,'request_count',false) === false) return

    return<div className={classes.viewRight}>
      <Typography className={classes.ganttText}>Gantt Chart</Typography>
      <div className={classes.countRequest} onClick={()=>handleChangeWorkCompleted()}>
        <Typography className={classes.qty}>{detailCommon?.DATA?.request_count}</Typography>
        <Divider style={{    
          backgroundColor: "white",
        width: "100%"
        }}/>
        <Typography className={classes.txtReq}>Công việc</Typography>
      </div>
    </div>
  }

  // change and search work complete 
   const handleChangeWorkCompleted = () =>{
    history.push({
      pathname:PATH_ROUTE.businessCompleted,
      search:'?project_id='+id,
      state:{...detailCommon?.DATA,id:id}
    })
   }
  return (
    <PageComponent
      showAll
      onClickSave={onSubmit}
      handleSubmit={handleSubmit}
    > 
      <LoadingHelper openDialog={isLoadingHelper} onCloseDialog={()=>setIsLoadingHelper(false)}/>
      <DialogProject
      type={typePopup}
      open={open}
      onClose={closeDialog}
      />
      {
        type === 'chart' ? 
        <Box className={classes.root}>
        <Box className={classes.rootHeader}>
          <Box className={classes.rootTitle}>
          <Typography className={classes.heading}>
            {
            !id ? "Tạo mới dự án" : detailCommon?.DATA?.name
            }
          </Typography>
            {
              id && 
              <Box className={classes.rootStatus}>
                <Typography className={classes.headingStatus} style={{backgroundColor:bgColorStatus,color:colorTextStatus,border:borderStatus}}>
                    {labelStatus}
                </Typography>
                <Typography className={classes.headingNameRequest}>
                    {detailCommon.DATA && detailCommon.DATA?.code ? `Mã DA: ${detailCommon.DATA?.code } ` : ''}
                </Typography>
              </Box>  
            }
          </Box>
        </Box>
        <CollapseTaskComponent
          title="Thông tin chung"
          defaultShow={true}
          actionsRight
          viewRight={viewRight}
        >
          <Infomation
            control={control}
            isLoading={isLoading}
            isSearching={isSearching}
            dataOption={dataOption}
            fields={listFiled}
            errors={errors}
            handleSearch={handleSearch}
            handleFocus={handleFocus}
            isDisabled={isDisabled}
            getValues={getValues}
            data={detailCommon.DATA}
            setValue={setValue}
            watch={watch}
            handleOnChange={handleOnChange}
          />
        </CollapseTaskComponent>
        <div style={{ marginTop:16 }} ></div>
        <TinyMCEFieldCustom
          handleOnChange={handleOnChangeText}
          require
          title="Mô tả dự án"
          isNoLabel={false}
          idError="editor"
          placeholder="Mô tả công việc"
          control={control}
          multiline
          rows={3}
          name="editor"
          error={_.get(errors, 'description', '')}
          defaultValue={getValues().editor}
          maxLength={8000}
          disabled={id && !isDisabled}
        />
        <ListInfoProject
          setErrorElementId={setErrorElementId}
          errorElementId={errorElementId}
          errors={errors}
          control={control}
          getValues={getValues}
          clearErrors={clearErrors}
          setError={setError}
          setValue={setValue}
          isDisabled={isDisabled}
          isSearching={isSearching}
          handleChangeFile={handleChangeFile}
          handleCheckFileMax={handleCheckFileMax}
          handleCheckTypeSupported={handleCheckTypeSupported}
          onClickUploadComment={onClickUploadComment}
          handleDataComment={handleDataComment}
          dataComment={dataComment}
          handleChangefileRejections={handleChangefileRejections}
          handleDownloadFile={handleDownloadFile}
          handleFocus={handleFocus}
          handleSearch={handleSearch}
          dataOption={dataOption}
          isLoading={isLoading}
          handleChange={handleChange}
          fileUpload={fileUpload}
          maxTime={maxTime}
          isLoadingComment={isLoadingComment}
          dataShowComment={dataShowComment}
        />
        <Footer
          id={id}
          isDisabled={isDisabled}
          handleSetDataDetail={handleSetDataDetail}
          setIsDisabled={setIsDisabled}
          detailCommon={detailCommon}
          setValue={setValue}
          handleStartProject={handleStartProject}
          setOpen={setOpen}
          getDataDetail={getDataDetail}
        />
      </Box> :
      <GantChartComponent/>
      }
    
    </PageComponent>
  );
};

export default memo(NewCreateProject);
