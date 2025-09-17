import { UploadFileHelper } from '@helpers/';
import ItemFile from '@helpers/DialogListFile/ItemFile';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const UploadFileRootDialog = (props) => {
    const { openDialog, closeDialog, handleUploadToServer, typeDialog } = props;
    const classes = useStyles();
    const uploadFileRef = useRef();
    const { t } = useTranslation();
    const [listFile, setListFile] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);

    const handleAction = () => {
        if (fileErrors?.length <= 0) {
            closeDialog();
            handleUploadToServer(listFile);
        }
    };
    // const Action = () => {
    //     return (
    //         <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
    //             <ButtonContainer
    //                 onClick={() => closeDialog()}
    //                 style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
    //                 title={t('huy')}
    //             ></ButtonContainer>
    //             <ButtonContainer
    //                 onClick={() => handleAction()}
    //                 style={{ backgroundColor: '#007FFF', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8, height: 36 }}
    //                 title={t('luu')}
    //             ></ButtonContainer>
    //         </Box>
    //     );
    // };

    const handleChangeFile = (data) => {
        setListFile(data);
    };

    const handleGetFile = (data) => {
        const { errors = [] } = data;
        setFileErrors(errors);
    };

    const handleDeleteFile = (e) => {
        uploadFileRef?.current?.deleteFile(e, listFile);
    };
    const handleGetDeleteFiles = (files) => {
        setListFile(files);
    };

    const handleDeleteFileError = (file, listFileError) => {
        uploadFileRef?.current?.deleteFileEror(file, listFileError);
    };

    return (
        <CommonDialog
            open={openDialog}
            onClose={closeDialog}
            nameDialog={t('bo_sung_file_dinh_kem')}
            title={''}
            primaryButton={{
                text: t('luu'),
                variant: 'fill',
                onClick: handleAction,
            }}
            secondaryButton={{
                text: t('huy'),
                variant: 'outline',
                onClick: closeDialog,
            }}
            paddingTitle={'24.5px 24px 16px 24px'}
            contentPadding="0 24px 16px 24px"
        >
            <>
                <Box style={{ marginTop: 8 }} width={600} minHeight={100}>
                    <UploadFileHelper
                        id={`dialog-action-${typeDialog}`}
                        styleInputUploadFile={{ display: 'none' }}
                        buttonCustomElement={
                            <div style={{
                                width: 100,
                                color: 'white',
                                fontWeight: 500,
                                fontSize: 14,
                                height: 40,
                                marginLeft: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 50,
                                background: '#005FAF',
                                cursor: 'pointer'
                            }}>
                                {t('them_file')}
                            </div>
                        }
                        renderListFileUploaded={() => <></>}
                        handleChangeFile={handleChangeFile}
                        ref={uploadFileRef}
                        handleGetFile={handleGetFile}
                        handleGetDeleteFiles={handleGetDeleteFiles}
                    />
                    <Typography className={classes.heading}>{t('file_dinh_kem')}:</Typography>
                    <div className={classes.rootUpload}>
                        <ItemFile
                            handleDeleteFile={handleDeleteFile}
                            files={listFile}
                            isDownloadFile={false}
                            isDeleteFile={true}
                            isShowTime={false}
                            isShowNotFile={false}
                            fileErrors={fileErrors}
                            handleDeleteFileError={handleDeleteFileError}
                        />
                        {/* error for file */}
                    </div>
                </Box>
            </>
        </CommonDialog>
        // <CustomizedDialogs
        //     open={openDialog}
        //     closeDialog={closeDialog}
        //     title={t('bo_sung_file_dinh_kem')}
        //     content={

        //     }
        //     action={<Action />}
        // />
    );
};

export default UploadFileRootDialog;
