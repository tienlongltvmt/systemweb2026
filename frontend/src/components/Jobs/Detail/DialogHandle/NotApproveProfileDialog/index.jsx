import React, { useRef, useState } from 'react';
import { Box, FormHelperText, Typography } from '@material-ui/core';
import CustomizedDialogEditor from '@commons/CustomizedDialogEditor';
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
import { useTranslation } from 'react-i18next';
import { useProtectedAttachments } from '../../../../../hook/useProtectedAttachments';
import { uploadFileApproveApi } from '@services/apis/uploadFile';

const styleCustom = {
    fontSize: 14,
    lineHeight: '19px',
    fontWeight: 500,
    color: '#2F80ED',
    fontFamily: 'Noto Sans,sans-serif',
    textDecoration: 'underline',
    cursor: 'pointer',
};

const NotApproveProfileDialog = (props) => {
    const {
        openDialog,
        closeDialog,
        setIsLoading,
        id,
        typeDialog,
        allowPublicAttachment,
        privateWF,
    } = props;
    const {
        control,
        handleSubmit,
        formState: { errors },
        setError,
        setValue,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const [listFile, setListFile] = React.useState('');
    const [fileErrors, setFileErrors] = React.useState([]);
    const [isLoadingCall, setIsLoadingCall] = useState(false);
    const uploadFileRef = useRef();
    const [listPublicFile, setListPublicFile] = React.useState([]);

    const { protectedAttachments, handleChangeProtectedFiles, updateProtected } =
        useProtectedAttachments(id, allowPublicAttachment);

    const actionUploadFile = async () => {
        const formatValuePublic =
            listPublicFile?.length > 0 ? listPublicFile?.map((i) => i.value) : [];
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', +id);
        formDataUploadFile.append('login', userInfo.login);
        formDataUploadFile.append('request_action', 'action_refuse');
        allowPublicAttachment &&
            formatValuePublic?.length > 0 &&
            formDataUploadFile.append('protected_attachments', formatValuePublic);
        for (let i = 0; i < listFile.length; i++) {
            formDataUploadFile.append('file', listFile[i]);
        }
        const res = await uploadFileApproveApi(formDataUploadFile);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            return true;
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'tai_tep_dinh_kem_that_bai');
        }
    };

    const handleAction = async (data) => {
        if (fileErrors?.length > 0) {
            return setError('errorFile', { type: 'manual', message: t('vui_long_xoa_file_loi') });
        }

        await updateProtected();
        const res = await actionUploadFile();
        if (res) {
            const formatValuePublic =
                listPublicFile?.length > 0 ? listPublicFile?.map((i) => i.value) : [];

            const formDataUploadFile = new FormData();
            formDataUploadFile.append('request_id', id);
            formDataUploadFile.append('action_type', 'action_refuse_request_request');
            formDataUploadFile.append('login', userInfo.login);
            formDataUploadFile.append('reason', data?.text_submit);
            allowPublicAttachment &&
                formatValuePublic?.length > 0 &&
                formDataUploadFile.append('protected_attachments', formatValuePublic);
            for (let i = 0; i < listFile.length; i++) {
                formDataUploadFile.append('files', listFile[i]);
            }
            setIsLoadingCall(true);
            setIsLoading(true);
            commonApi({
                data: formDataUploadFile,
                key: 'import/request.request',
                method: 'action_change_status_request_request',
            })
                .then((res) => {
                    if (res?.data?.RESULT === 'SUCCESS') {
                        toastSuccess(res?.data?.MESSAGE ?? t('khong_duyet_ho_so_thanh_cong'));
                        setIsLoadingCall(false);
                        setIsLoading(false);
                        closeDialog(true);
                    } else {
                        toastFail(
                            res?.data?.MESSAGE ?? t('da_co_loi_xay_ra_khi_khong_duyet_ho_so')
                        );
                        setIsLoadingCall(false);
                        setIsLoading(false);
                    }
                })
                .catch((err) =>
                    toastFail(err?.data?.MESSAGE ?? t('da_co_loi_xay_ra_khi_khong_duyet_ho_so'))
                );
        }
    };

    const handleOnChangeText = (fielName, content, contentLengt, editor) => {
        setValue('text_submit', editor?.getContent());
    };

    const handleDeleteFileError = (file, listFileError) => {
        uploadFileRef?.current?.deleteFileEror(file, listFileError);
    };
    const handleChangeFile = (data) => {
        const newPublicFile =
            data?.length > 0
                ? data.map((index) => {
                      return {
                          value: listPublicFile[index]?.value ?? true,
                      };
                  })
                : [];
        setListPublicFile(() => newPublicFile);
        setListFile(data);
    };
    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
    };
    const handleGetDeleteFiles = (files, position) => {
        const newListPublicFile =
            listPublicFile?.filter((_, index) => {
                return index !== position;
            }) || [];
        setListPublicFile(newListPublicFile);
        setListFile(files);
    };
    const handleDeleteFile = (e) => {
        uploadFileRef?.current?.deleteFile(e, listFile);
    };

    return (
        <CustomizedDialogEditor
            open={openDialog}
            closeDialog={closeDialog}
            title={t('khong_duyet_ho_so')}
            content={
                <form
                    autoComplete='off'
                    role='presentation'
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
                            name='reason_validate'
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
                                {listFile.length > 0 && (
                                    <Typography className={classes.heading}>
                                        {t('file_dinh_kem')}
                                    </Typography>
                                )}
                                <ItemFile
                                    handleDeleteFile={handleDeleteFile}
                                    files={listFile}
                                    isDownloadFile={false}
                                    isDeleteFile={true}
                                    isShowTime={false}
                                    isShowNotFile={false}
                                    fileErrors={fileErrors}
                                    handleDeleteFileError={handleDeleteFileError}
                                    isCheckBoxPublic={allowPublicAttachment}
                                    listProtectFileAttchments={protectedAttachments}
                                    handleChangeProtectedAttachment={handleChangeProtectedFiles}
                                    listPublicFile={listPublicFile}
                                    setListPublicFile={setListPublicFile}
                                />
                                {/* error for file */}
                            </div>

                            <UploadFileHelper
                                id={`dialog-action-${typeDialog}`}
                                styleInputUploadFile={{ display: 'none' }}
                                buttonCustomElement={
                                    <>
                                        <Typography style={styleCustom} component='span'>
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
                            {_.get(errors, 'errorFile', false) &&
                                _.get(errors, 'errorFile', false).message}
                        </FormHelperText>
                    </Box>
                </form>
            }
            action={
                <Box display='flex' justifyContent='flex-end' padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={closeDialog}
                        style={{
                            backgroundColor: '#D6D6D6',
                            width: 80,
                            color: '#343434',
                            fontWeight: 500,
                            fontSize: '14px',
                            height: 36,
                        }}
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

export default NotApproveProfileDialog;
