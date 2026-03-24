import React, { useState, useEffect, useCallback } from 'react';
import { bindActionCreators, compose } from 'redux';
import { useHistory, useParams, withRouter } from 'react-router';
import { connect, useSelector } from 'react-redux';
import NewCreateProject from '@components/Admin/NewCreateProject';
import { dataItem } from './contant';
import { downloadFileRequest } from '@services/apis/work';
import * as commentActions from '@actions/comment';
import * as commonActions from '@actions/common';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { convertDateStringLocalToISOUTC  } from '@constants/shared';
import moment from 'moment';
import { addCommentProject } from '@services/apis/comment';
import { toastFail , toastSuccess } from '@commons/utils';
import { getTextMessageComment } from '@components/Admin/NewCreateProject/contant';
import { PATH_ROUTE } from '@constants/pathRoute';

function NewCreateProjectContainer(props) {
  const { commentActionCreators, commonActionCreators } = props;
  // history
  const history = useHistory();
  // get id param
  const { id } = useParams();
  const userInfoAruze = getUserInfoAruze();
  // state
  const [fileUpload, setFileUpload] = useState([]);
  const [deleteFileIds,setDeleteFileIds] = useState([])
  const [txtMaxFile,setTxtMaxFile] = useState([])
  const [dataComment, setDataComment] = useState({
    comment: '',
    files: [],
    errorFiles: [],
    fileRejections: [],
    isCheckfileMax: true,
    isCheckTypeFileNotSupported: true,
  });
  const [isLoadingHelper,setIsLoadingHelper] = useState(false)
  const [listAcceptFiles, setlistAcceptFiles] = useState([]);
  const [listErrorFiles, setlistErrorFiles] = useState([]);
  const [listfileRejections, setlistfileRejections] = useState([]);
  // add loading comment 
  const [dataShowComment,setDataShowComment] = useState([]);
  const [isLoadingComment,setIsLoadingComment] = useState(false)
  // useSelector value
  const detailCommon = useSelector(state => state.common.dataDetail)
  // 
  
  // handle get file upload and delete id 
  const handleChangeFile = (files,id) => {
    if(id){
      setDeleteFileIds([...deleteFileIds,id])
    } 
    setFileUpload(files);
  };
  //

  // noi dung trao doi
  var listFiles = [];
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
            listFiles = [...listFiles, item];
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

  useEffect(() => {
    setDataComment({
      ...dataComment,
      files: listAcceptFiles,
      errorFiles: listErrorFiles,
      fileRejections: listfileRejections,
      isCheckfileMax: listErrorFiles?.length > 0,
    });
  }, [listAcceptFiles, listErrorFiles, listfileRejections]);

  const onClickUploadComment = async() => {
    if (dataComment?.comment || dataComment?.files.length > 0) {
      const formDataComment = new FormData();
      formDataComment.append('login', userInfoAruze?.login);
      formDataComment.append('project_id', +id);
      formDataComment.append('comment', dataComment.comment);
      for (let i = 0; i < dataComment?.files.length; i++) {
          formDataComment.append('files', dataComment?.files[i]);
      }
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
      setIsLoadingComment(true)
      addNewCommentProject(formDataComment)
    }
  };

  const addNewCommentProject = (data) => {
    addCommentProject(data)
      .then((res)=>{
        if(res.data.RESULT && res.status === 200){
          let payload = {
            login:userInfoAruze?.login,
            id:+id
          }
        return  commonApi({
            data: payload,
            key: 'bas.project.management',
            method: 'detail_project_from_api',
          })
        }
      })
      .then(res => {
        const { data = {} } = res
        const { result = {} } = data
        if(result.RESULT === 'SUCCESS' && res.status === 200){
          const comments = hanlderDataComment(result?.DATA?.DATA?.comments)
          setDataShowComment(comments)
        }
      })
      .catch((err) => {
        toastFail("Đã có lỗi xảy ra ")
      })
      .finally(() => {
        // todo
        setIsLoadingComment(false)
      })
  }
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

  const handleChangefileRejections = (item) => {
    setlistfileRejections([...listfileRejections, ...item]);
  };

  useEffect(() => {
    setDataComment({
      ...dataComment,
      files: listAcceptFiles,
      errorFiles: listErrorFiles,
      fileRejections: listfileRejections,
      isCheckfileMax: listErrorFiles?.length > 0,
    });
  }, [listAcceptFiles, listErrorFiles, listfileRejections]);

  async function handleDownloadFile(attachmentID) {
    const data = await downloadFileRequest({
      request_id: id,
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
  // noi dung trao doi
 
  // action edit or create project
  const onClickSave = async(values) => {
    const { typePopup = '' ,start = false} = values
    if(typePopup && typePopup !== '') return
    // set loading for create or update
    setIsLoadingHelper(true)
    const { actionCrudRequest } = commonActionCreators;
    const res = handleConvertData(values)
    let payload
    if(id){
      payload = {
        login: userInfoAruze?.login,
        ids:[+id],
        params: {
          json_value:{
           data:{
            ...res,
            description:values.editor,
            delete_attachment_ids:deleteFileIds
           }
          }
        },
      };
      delete payload.params.json_value.data.editor
      return actionCrudRequest({
        data: payload,
        key: 'bas.project.management',
        method: 'update_project_from_api',
        message:'Chỉnh sửa dự án'
      })
    }
    else{
      payload = {
        login: userInfoAruze?.login,
        params: {
          json_value:{
            ...res,
            description:values.editor,
          }
        },
      };
      delete payload.params.json_value.editor
      return actionCrudRequest({
        data: payload,
        key: 'bas.project.management',
        method: 'create_project_from_api',
        // case bắt đầu dự án
        message: start ? '' : 'Tạo mới dự án'
      })
    }
  };

  //  Remove Empty In Object
  function removeEmptyInObject(obj) {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, v]) => v != null && v !== '' && v !== false)
        .map(([k, v]) => [k, v === Object(v) ? removeEmptyInObject(v) : v])
    );
  }

  // Remove Empty Object In Array
  const removeEmptyObjInArray = (array) => array.filter(value => Object.keys(value).length !== 0);
  // covert data to submit Form
  const handleConvertData = (data) => {
    const listKey = Object.keys(data)
    let res = {}
    if(listKey?.length > 0 ) {
      listKey.forEach((ele) => {
        const keySplit = ele.split('_');
       
        if(typeof data[ele] === 'object'){
          res[ele] = data[ele]?.id || false
        }
        if(typeof data[ele] === 'string'){
          res[ele] = data[ele] || ''
        }
        if(typeof data[ele] === 'number'){
          res[ele] = data[ele]
        }
        if (keySplit[keySplit.length - 1] === 'date') {
          res[ele] = convertDateStringLocalToISOUTC(data[ele])
        }
        if (keySplit[keySplit.length - 1] === 'total') {
          res[ele] = data[ele] !== '' ?  +data[ele] : false
        }
        if(ele === 'deadline'){
          res[ele] = convertDateStringLocalToISOUTC(data[ele])
        }
        if(Array.isArray(data[ele]) && data[ele]?.length > 0 ){
          res[ele] =removeEmptyObjInArray(data[ele].map((item) => {
            return removeEmptyInObject(handleConvertData(item))
          }))
        }
        if(res[ele] === 'Invalid date') {
          delete res[ele]
        }
      })
    }
    return res
  }
  // get detail value 
  useEffect(()=>{
    if(id){
      getDataDetail(+id)
    }
  },[id])

  const getDataDetail = (id) =>{
    // loading page 
    setIsLoadingHelper(true)
    const { actionGetDeatailProject } = commonActionCreators;
    let payload = {
      login:userInfoAruze?.login,
      id:+id
    }
    actionGetDeatailProject({
      data: payload,
      key: 'bas.project.management',
      method: 'detail_project_from_api',
    })
  }

  // set files detail attchments
  useEffect(() => {
    if (id && detailCommon.DATA) {
      const data  = detailCommon.DATA
      setDataShowComment(hanlderDataComment(data.comments))
    }
  }, [detailCommon]);

    // Handle start project  
    const handleStartProject = (project_id) => {
      setIsLoadingHelper(true);
      const login = userInfoAruze?.login;
      const payload = {
        data:{login,ids:[+project_id]},
        key:'bas.project.management',
        method:'action_doing'
      };
      commonApi(payload)
      .then((res)=>{
        const { data = {} } = res
        if(data?.result?.RESULT === 'SUCCESS'){
          toastSuccess(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Bắt đầu dự án thành công')
        }else{
          toastFail(data?.result?.MESSAGE ? data?.result?.MESSAGE : 'Bắt đầu dự án thất bại')
        }
      })
      .catch((err)=>{
        toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : 'Đã có lỗi xảy ra')
      })
      .finally(()=>{
        setIsLoadingHelper(false);
        if(id) return getDataDetail(id)
        handleChangeToDetailPage(project_id)
      })
    } 
  // change detail page
  const handleChangeToDetailPage = (id) => {
      history.push(`${PATH_ROUTE.viewProject}/${id}`);
  }
  // xử lí  data comment // ndtd
  const hanlderDataComment = (data) => {
    if(data?.length <= 0) return
    let newCommentArray = []
         newCommentArray = data.map((item) =>{
           if(_.isEmpty(item.type)) return item
           return {
             ...item,
             comment: checkCommentRender(item)
           }
         })
    return newCommentArray
  }
  // handle show comment 
  const checkCommentRender = (data) => {
    const { type = '' ,comment = '' } = data
      if(!_.isEmpty(type) && !_.isEmpty(comment)) {
        return `[ ${getTextMessageComment(type)} ] - ${comment}`
      }
      if(!_.isEmpty(type)){
        return `[ ${getTextMessageComment(type)} ]`
      }
      return String(comment) || ''
  }
  //clear files 
  useEffect(()=>{
    setFileUpload([])
  },[])
  return (
    <NewCreateProject
      dataItem={dataItem}
      handleChangeFile={handleChangeFile}
      onClickSave={onClickSave}
      fileUpload={fileUpload}
      handleCheckFileMax={handleCheckFileMax}
      handleCheckTypeSupported={handleCheckTypeSupported}
      onClickUploadComment={onClickUploadComment}
      handleDataComment={handleDataComment}
      handleChangefileRejections={handleChangefileRejections}
      dataComment={dataComment}
      handleDownloadFile={handleDownloadFile}
      handleConvertData={handleConvertData}
      isLoadingHelper={isLoadingHelper}
      setIsLoadingHelper={setIsLoadingHelper}
      getDataDetail={getDataDetail}
      isLoadingComment={isLoadingComment}
      dataShowComment={dataShowComment}
      handleStartProject={handleStartProject}
      handleChangeToDetailPage={handleChangeToDetailPage}
      setFileUpload={setFileUpload}
      deleteFileIds={deleteFileIds}
      setDeleteFileIds={setDeleteFileIds}
    />
  );
}

const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  commentActionCreators: bindActionCreators(commentActions, dispatch),
  commonActionCreators: bindActionCreators(commonActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(NewCreateProjectContainer);
