import React, { useEffect, useRef, useState } from 'react';
import { Box, FormHelperText, Typography } from '@material-ui/core';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useForm } from 'react-hook-form';
import { toastFail, toastSuccess } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import useStyles from './styles';
import ItemFile from '@helpers/DialogListFile/ItemFile';
import { UploadFileHelper } from '@helpers/';
import validate from './validate';
import { yupResolver } from '@hookform/resolvers/yup';
import { uploadFileApproveApi } from '@services/apis/uploadFile';
import { useTranslation } from 'react-i18next';

const styleCustom = {
    fontSize: 14,
    lineHeight: '19px',
    fontWeight: 500,
    color: '#2F80ED',
    fontFamily: 'Noto Sans,sans-serif',
    textDecoration: 'underline',
    cursor: 'pointer',
};

const AddReasonDialogComponent = (props) => {
    const { openDialog, closeDialog, setReload, id, typeDialog, dataSource } = props;
    const {
        control,
        handleSubmit,
        formState: { errors },
        setError,
        setValue
    } = useForm({
        resolver: yupResolver(validate),
    });
    const {t} = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();

    const [listProtectFileAttchments, setListProtectFileAttchments] = React.useState([])
    const [listFile, setListFile] = React.useState('');
    const [fileErrors, setFileErrors] = React.useState([]);
    const [isLoadingCall,setIsLoadingCall] = useState(false);
    const [listPublicFile, setListPublicFile] = React.useState([]);
    const allowPublicAttchment = dataSource?.data?.allow_public_protected_attachments;
    const uploadFileRef = useRef();
    const handleAction = (data) => {
        if (fileErrors?.length > 0) {
            return setError('errorFile', { type: 'manual', message: t('vui_long_xoa_file_loi')});
        }

        const forrmatValuePublic = listPublicFile?.length > 0 ? listPublicFile?.map(i => i.value) : []
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', id);
        formDataUploadFile.append('login', userInfo.login);
        formDataUploadFile.append('reason', data?.text_submit);
        allowPublicAttchment && forrmatValuePublic?.length > 0 && formDataUploadFile.append('protected_attachments', forrmatValuePublic);
        for (let i = 0; i < listFile.length; i++) {
            formDataUploadFile.append('files', listFile[i]);
        }
        setIsLoadingCall(true)
        allowPublicAttchment && listProtectFileAttchments?.length > 0 && updateProtectRequestAttchments();
        commonApi({
            data: formDataUploadFile,
            key: 'import/request.request',
            method: 'add_action_reason',
        })
            .then((res) => {
                if (res?.data === true) {
                    toastSuccess(res?.data?.result?.MESSAGE ?? t('bo_sung_y_kien_thanh_cong'));
                        setIsLoadingCall(false)
                        closeDialog(true);
                } else {
                    toastFail(res?.data?.result?.MESSAGE ?? t('da_co_loi_xay_ra_khi_bo_sung_y_kien'));
                    setIsLoadingCall(false)
                }
            })
            .catch((err) => toastFail(err?.data?.result?.MESSAGE ?? t('da_co_loi_xay_ra_khi_bo_sung_y_kien')));
    };

    const getProtectRequestAttchments = () => {
        const payload = {
            data:{
                id: id,   
            },    
            key:"request.request",
            method:"get_protected_request_attachments_info",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setListProtectFileAttchments(result?.DATA);
            }else{
                toastFail(MESSAGE ? MESSAGE :t('lay_danh_sach_that_bai'))
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : t('lay_danh_sach_that_bai'))
        })
    }

    const updateProtectRequestAttchments = () => {
        const payload = {
            data:{
                id: id,
                params: {
                    attachment_vals: listProtectFileAttchments?.length > 0 ? listProtectFileAttchments.map(item => ({
                        id: item?.id,
                        public: item?.public,
                    })) : [],
                }   
            },    
            key:"request.request",
            method:"update_protected_request_attachments",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
            }else{
                toastFail(MESSAGE ? MESSAGE :t('cat_nhat_that_bai'))
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : t('cat_nhat_that_bai'))
        })
    }

    useEffect(() => {
        if(dataSource?.data?.allow_public_protected_attachments){
           getProtectRequestAttchments();
        }
    }, []);

    const handleChangeProtectedAttachment = (data) => {
        listProtectFileAttchments.map(item => {
            if(item?.id === data) {
                item.public = !item.public;
            }
        });
        setListProtectFileAttchments([...listProtectFileAttchments]);
    }

    const handleOnChangeText = (fielName, content, contentLengt,editor) => {
        setValue('text_submit',editor?.getContent());
    };

    const handleDeleteFileError = (file, listFileError) => {
        uploadFileRef?.current?.deleteFileEror(file, listFileError);
    };
    const handleChangeFile = (data) => {
        const newPublicFile =  data?.length >0 ? data.map((index) => {
            return {
              value:listPublicFile[index]?.value ?? true
            } 
          }) : [];
          setListPublicFile(()=>newPublicFile)
        setListFile(data);
    };
    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
    };
    const handleGetDeleteFiles = (files) => {
        setListFile(files);
    };
    const handleDeleteFile = (e,position) => {
        const newListPublicFile = listPublicFile?.filter((_,index) =>{
            return  index !== position
        }) || []
        setListPublicFile(newListPublicFile);
        uploadFileRef?.current?.deleteFile(e, listFile,position);
    };

    return (
        <CustomizedDialogs
            open={openDialog}
            closeDialog={closeDialog}
            title={t('bo_sung_y_kien')}
            content={
                <form
                    autoComplete="off"
                    role="presentation"
                    onSubmit={handleSubmit && handleSubmit(handleAction)}
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') e.preventDefault();
                    }}
                >
                    <Box>
                        <TinyMCEFieldCustom
                            title={t('y_kien')}
                            placeholder={t('nhap_vao_y_kien')}
                            control={control}
                            handleOnChange={handleOnChangeText}
                            multiline
                            rows={3}
                            name="reason_validate"
                            error={_.get(errors, 'reason_validate', '')}
                            require
                            requireSignal
                            value={!openDialog ? '' : false}
                            maxLength={5000}
                            isCountLength={true}
                            minHeight={250}
                        />
                        <Box style={{ marginTop: 8 }}>
                            <div className={classes.rootUpload}>
                                {listFile.length > 0 && <>
                                <Typography className={classes.heading}>{t('file_dinh_kem')}</Typography>
                                </>}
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
                                    fileErrors={fileErrors}
                                    handleDeleteFileError={handleDeleteFileError}
                                    listProtectFileAttchments={listProtectFileAttchments}
                                    handleChangeProtectedAttachment={handleChangeProtectedAttachment}
                                    setListPublicFile={setListPublicFile}
                                    listPublicFile={listPublicFile}
                                    isCheckBoxPublic={allowPublicAttchment}
                                />
                                {/* error for file */}
                            </div>

                            <UploadFileHelper
                                id={`dialog-action-${typeDialog}`}
                                styleInputUploadFile={{ display: 'none' }}
                                buttonCustomElement={
                                    <>
                                        <Typography style={styleCustom} component="span">
                                           {t('them_file')}
                                        </Typography>
                                    </>
                                }
                                renderListFileUploaded={() => <></>}
                                handleChangeFile={handleChangeFile}
                                ref={uploadFileRef}
                                handleGetFile={handleGetFile}
                                handleGetDeleteFiles={handleGetDeleteFiles}
                            />
                        </Box>
                        <FormHelperText className={classes.textErrorForm}>
                            {_.get(errors, 'errorFile', false) && _.get(errors, 'errorFile', false).message}
                        </FormHelperText>
                    </Box>
                </form>
            }
            action={
                <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={closeDialog}
                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                        title={t('huy')}
                    ></ButtonContainer>
                    <ButtonContainer
                        style={{
                            backgroundColor: '#007FFF',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            marginLeft: 8,
                            height: 36,
                        }}
                        title={t('luu')}
                        onClick={!isLoadingCall && handleSubmit(handleAction)}
                        isLoading={isLoadingCall}
                    ></ButtonContainer>
                </Box>
            }
        />
    );
};

export default AddReasonDialogComponent;
