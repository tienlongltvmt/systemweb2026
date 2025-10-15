import React, { forwardRef, useRef, useEffect } from 'react';
import Button from '@newCommon/Button';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogTitle from '@material-ui/core/DialogTitle';
import Slide from '@material-ui/core/Slide';
import useStyles from './styles';
import icons from '@assets/icon';
import { Box, Typography ,FormHelperText , Paper} from '@material-ui/core';
import ItemFile from '@helpers/DialogListFile/ItemFile';
import { UploadFileHelper } from '..';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router';
import clsx from 'clsx';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import Draggable from 'react-draggable';
import { useTranslation } from 'react-i18next';
import { colors } from '@constants/colors';

function PaperComponent(props) {
  return (
    <Draggable handle="#draggable-dialog-title" cancel={'[class*="MuiDialogContent-root"]'}>
      <Paper {...props} />
    </Draggable>
  );
}
const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const DiaLogActionComponent = (props, ref) => {
  const dispatch = useDispatch();
  const {
    defaultWidthHeight,
    typeDialog,
    openDialog = false,
    closeDialog,
    multiReAssign = false,
    selected,
    setSelected,
    showUpload = true,
    showPrivate = false,
    children,
    isNotSubmit = false,
    titleButtonRight,
    titleButtonLeft,
    title,
    require,
    requireSignal,
    handleAction,
    handleSubmit,
    reset,
    control,
    setValue,
    clearErrors,
    setError,
    errors,
    btnRight = true,
    btnLeft = true,
    isNoti = false,
    onScroll,
    showIconClose = true,
    headRight,
    allowPublicAttchment,
    listProtectFileAttchments,
    handleChangeProtectedAttachment,
    isNotScroll,
    unsetOverflow,
    overFlowVisible,
    WidthTitleBtnLeft
  } = props;
  const userInfoAruze = getUserInfoAruze();
  const classes = useStyles();
  const uploadFileRef = useRef();
  const uploadFileWFPrivateRef = useRef();
  const [listFile, setListFile] = React.useState('');
  const [listFileWFPrivate, setListFileWFPrivate] = React.useState('');
  const [visible, setVisible] = React.useState(false);
  const [fileErrors,setFileErrors] =React.useState([]);
  const [fileWFPrivateErrors,setFileWFPrivateErrors] =React.useState([]);
  const [listPublicFile, setListPublicFile] = React.useState([]);
  const {t} = useTranslation();
  const { id } = useParams();

  const onVisible = () => {
    reset && reset();
    uploadFileRef?.current?.onClearFile();
    uploadFileWFPrivateRef?.current?.onClearFile();
    setVisible(false);
    setListFile([]);
    setListFileWFPrivate([]);
    clearErrors &&clearErrors();
    closeDialog();
    setValue && setValue('user_id', '');
    if(!showPrivate && setValue)
      setValue('reason_validate_private_wf', 'not null');
  };

  useEffect(() => {
    if (openDialog) {
      setVisible(true);
    }
  }, [openDialog]);
  React.useImperativeHandle(
    ref,
    () => ({
      onVisible,
    }),
    []
  );

  const renderButtonUploadFile = () => {
    return (
      <div className={classes.containerImportFile}>
        <img src={icons.iconAddFile} width={24} height={24} />
        <Typography style={styleCustom} component="span">
          Nhập file
        </Typography>
      </div>
    );
  };

  const handleChangeFile = (data) => {
    const newPublicFile =  data?.length >0 ? data.map((index) => {
      return {
        value:listPublicFile[index]?.value ?? true
      }; 
    }) : [];
    setListPublicFile(()=>newPublicFile);
    setListFile(data);
  };

  const handleChangeFileWFPrivate = (data) => {
    setListFileWFPrivate(data);
  };

  const handleDeleteFile = (e, position) => {
    const newListPublicFile = listPublicFile?.filter((_,index) =>{
      return  index !== position;
    }) || [];
    setListPublicFile(newListPublicFile);
    uploadFileRef?.current?.deleteFile(e, listFile);
  };

  const handleDeleteFileWFPrivate = (e) => {
    uploadFileWFPrivateRef?.current?.deleteFile(e, listFileWFPrivate);
  };

  const handleClickSaveNotSubmit = () => {
    if (isNotSubmit === true) {
      handleAction();
    }
  };


  const onClickSave = (value) => {
    if(fileErrors?.length > 0){
      return setError('errorFile',{ type:'manual',message:t('vui_long_xoa_file_loi')});
    }
    if(showPrivate && fileWFPrivateErrors?.length > 0) {
      return setError('errorFile',{ type:'manual',message:t('vui_long_xoa_file_loi')});
    }
      handleAction(
        {
          ...value,
          // check empty reason if dont need reason to submit ... 
          listProtectFileAttchments,
          reason: value?.editor || ''
        },
        listFile,
        listFileWFPrivate,
        showPrivate ? value?.editorWFPrivate || '' : undefined,
        listPublicFile
      );
  };
  // get error file ,list file
  const handleGetFile = (data) => {
    const { errors = [] } = data;
    setFileErrors(errors);
  };
  const handleGetFileWFPrivate = (data) => {
    const { errors = [] } = data;
    setFileWFPrivateErrors(errors);
  };
  // delete file error
  const handleDeleteFileError = (file,listFileError) =>{
    uploadFileRef?.current?.deleteFileEror(file,listFileError);
  };
  const handleDeleteFileErrorWFPrivate = (file,listFileError) =>{
    uploadFileWFPrivateRef?.current?.deleteFileEror(file,listFileError);
  };
  // get file delete
  const handleGetDeleteFiles =(files) => {
    setListFile(files);
  };
  const handleGetDeleteFilesWFPrivate =(files) => {
    setListFileWFPrivate(files);
  };
  const handleOnChangeText = (fielName, content, contentLengt,editor) => {
    setValue('editorWFPrivate',editor.getContent());
    setValue('reason_validate_private_wf', editor.getContent({ format: 'text' }));
  };
  return (
    <>
      <Dialog
        open={visible}
        TransitionComponent={Transition}
        keepMounted
        onClose={onVisible}
        className={clsx(classes.rootDialogAction,{[classes.rootNoti]:isNoti})}
        paperWidthXl
        PaperComponent={PaperComponent}
        aria-labelledby="draggable-dialog-title"
      >
        <form
          autoComplete="off"
          role="presentation"
          onSubmit={handleSubmit && handleSubmit(onClickSave)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') e.preventDefault();
          }}
          style={defaultWidthHeight}
        >
          <DialogTitle className={classes.title} style={{ cursor: 'move' }} id="draggable-dialog-title">
            {typeof title === 'string' ? t(title) : title}
            {
              showIconClose &&
              <img
              onClick={onVisible}
              src={icons.iconCloseDialog}
              className={classes.iconClose}
            />
            }
            {headRight && headRight}
          </DialogTitle>
          <DialogContent onScroll={onScroll} className={clsx({[classes.contentNotScroll]:isNotScroll,[classes.overFlowUnset]:unsetOverflow,[classes.overFlowVisible]:overFlowVisible})} style={{overflow:unsetOverflow ? 'unset' : ''}}>
            {children}
            {showUpload === true && (
              <Box style={{ marginTop: 8 }}>
                <div className={classes.rootUpload}>
                  {listFile.length > 0 && (<>
                    <Typography className={classes.heading}>
                    {t('file_dinh_kem')}
                    </Typography>
                  </>
                  )}
                  {allowPublicAttchment && (listProtectFileAttchments?.length > 0 || listFile?.length > 0) &&
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px' }}>
                          <Typography className={classes.heading}>{t('vui_long_tich_chon_cac_file_dinh_kem_chia_se_cho_don_vi')}</Typography>
                          <Typography className={classes.heading}>Public</Typography>
                      </div>
                  }
                  <ItemFile
                    handleDeleteFile={handleDeleteFile}
                    files={listFile}
                    isDownloadFile={false}
                    isDeleteFile={true}
                    isShowTime={false}
                    isShowNotFile={false}
                    isCheckBoxPublic={allowPublicAttchment}
                    listProtectFileAttchments={listProtectFileAttchments}
                    handleChangeProtectedAttachment={handleChangeProtectedAttachment }
                    fileErrors={fileErrors}
                    handleDeleteFileError={handleDeleteFileError}
                    setListPublicFile={setListPublicFile}
                    listPublicFile={listPublicFile}
                  />
                  {/* error for file */}
               
                </div>

                <UploadFileHelper
                  id={`dialog-action-${typeDialog}`}
                  styleInputUploadFile={{ display: 'none' }}
                  buttonCustomElement={renderButtonUploadFile()}
                  renderListFileUploaded={() => <></>}
                  handleChangeFile={handleChangeFile}
                  ref={uploadFileRef}
                  handleGetFile={handleGetFile}
                  handleGetDeleteFiles={handleGetDeleteFiles}
                />
              </Box>
            )}
            {
              showPrivate && <Box marginTop={2}>
                <TinyMCEFieldCustom
                  title={t('noi_dung_y_kien_cuoi_cung')}
                  placeholder={t('noi_dung_y_kien')}
                  control={control}
                  handleOnChange={handleOnChangeText}
                  multiline
                  rows={3}
                  name="reason_validate_private_wf"
                  error={_.get(errors, 'reason_validate_private_wf', '')}
                  require={require}
                  requireSignal={requireSignal}
                  value={!openDialog ? '' : false}
                  maxLength={5000}
                  isCountLength={true}
                  typeShow="dialog"
                  minHeight={250}
                />
                <Box style={{ marginTop: 8 }}>
                  <div className={classes.rootUpload}>
                    {listFileWFPrivate.length > 0 && (<>
                      <Typography className={classes.heading}>
                      {t('file_dinh_kem')}
                      </Typography>
                      </>
                    )}
                    {allowPublicAttchment && (listProtectFileAttchments?.length > 0 || listFileWFPrivate?.length > 0) &&
                      <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px' }}>
                          <Typography className={classes.heading}>{t('vui_long_tich_chon_cac_file_dinh_kem_chia_se_cho_don_vi')}</Typography>
                          <Typography className={classes.heading}>Public</Typography>
                      </div>
                  }
                    <ItemFile
                      handleDeleteFile={handleDeleteFileWFPrivate}
                      files={listFileWFPrivate}
                      isDownloadFile={false}
                      isDeleteFile={true}
                      isShowTime={false}
                      isShowNotFile={false}
                      isCheckBoxPublic={allowPublicAttchment}
                      listProtectFileAttchments={listProtectFileAttchments}
                      handleChangeProtectedAttachment={handleChangeProtectedAttachment }
                      fileErrors={fileWFPrivateErrors}
                      handleDeleteFileError={handleDeleteFileErrorWFPrivate}
                    />
                    {/* error for file */}
                
                  </div>

                  <UploadFileHelper
                    id={`dialog-action-WF-private-${typeDialog}`}
                    styleInputUploadFile={{ display: 'none' }}
                    buttonCustomElement={renderButtonUploadFile()}
                    renderListFileUploaded={() => <></>}
                    handleChangeFile={handleChangeFileWFPrivate}
                    ref={uploadFileWFPrivateRef}
                    handleGetFile={handleGetFileWFPrivate}
                    handleGetDeleteFiles={handleGetDeleteFilesWFPrivate}
                  />
                </Box>
              </Box>
            }
            {
              errors && (
                <FormHelperText className={classes.textErrorForm}>
                  {_.get(errors,'errorFile',false) && _.get(errors,'errorFile',false).message}
                </FormHelperText>
              )
            }
          </DialogContent>
          <DialogActions className={classes.boxButtonAction}>
          {
            btnLeft &&
              <Button size='small'
                      variant='outline'
                      width={WidthTitleBtnLeft ? WidthTitleBtnLeft : 120}
                      height={44}
                      onClick={onVisible}
              >
                  <p className={classes.textButton}>{titleButtonLeft || t('huy')}</p>
              </Button>
          }
          {
            btnRight &&
              <Button
                  type={isNotSubmit ? 'button' : 'submit'}
                  size='small'
                  width={120}
                  height={44}
                  backgroundColor={'#005FAF'}
                  onClick={() => handleClickSaveNotSubmit()}
              >
                  <p className={classes.textButton}>{titleButtonRight || t('luu')}</p>
              </Button>
          }          
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
};
export default forwardRef(DiaLogActionComponent);
const styleCustom = {
  fontSize: 16,
  lineHeight: '150%',
  fontWeight: 600,
  color: colors.brandSecondC1000,
  cursor: 'pointer',
};
