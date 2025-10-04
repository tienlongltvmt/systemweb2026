import React, { memo, useEffect } from 'react';
import iconFile from '@assets/icon/typeFiles/file.png';
import iconExcelFile from '@assets/icon/typeFiles/excel.svg';
import iconDocxFile from '@assets/icon/typeFiles/docx.svg';
import iconPdfFile from '@assets/icon/typeFiles/pdf.svg';
import iconPPFile from '@assets/icon/typeFiles/powerpoint.svg';
import DialogListFile from '@helpers/DialogListFile';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import { Grid, Tooltip, Typography } from '@material-ui/core';
import useStyles from './styles';

import moment from 'moment';
import { downloadFileRequest } from '@services/apis/work';
import { useParams } from 'react-router';
import { handlePreviewFile, convertDateStringToLocal, checkTypeFile, handleShowTypeFile } from '@constants/shared';
import { ItemFileErrorPopup } from '@components/Admin/NewCreateProject/ListInfoProject/UploadFile';
import { getUserInfoAruze } from '@commons/storage';
import LockIcon from '@material-ui/icons/Lock';
import CustomizedChecked from '@commons/Checked/CustomizedChecked';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';
const ItemFile = (props) => {
    const classes = useStyles();
    const {
        files,
        handleClickFile,
        handleDeleteFile,
        isShowTime = true,
        isDownloadFile = true,
        isDeleteFile = false,
        isShowNotFile = true,
        isPreview = false,
        fileErrors,
        handleDeleteFileError,
        listPublicFile = [],
        setListPublicFile,
        isCheckBoxPublic,
        listProtectFileAttchments,
        handleChangeProtectedAttachment,
    } = props;
    const { id } = useParams();
    const {t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const handleChangePublicFile = (event,p) => {
      const newPublic = listPublicFile?.map((i,index) => {
        if(index === p){
          return {
            ...i,
            value:event
          }
        }
        return i 
      })

      setListPublicFile(() => newPublic)
    };
    return (
        <>
            {fileErrors && fileErrors.length > 0 && (
                <ItemFileErrorPopup data={fileErrors} userInfo={userInfo} deleteFileError={handleDeleteFileError} />
            )}
            <div className={classes.listFileModal}>
                {Array.isArray(listProtectFileAttchments) && listProtectFileAttchments?.length > 0 ? (
                    listProtectFileAttchments.map((item) => {
                        const typeFile = checkTypeFile(item?.name ? item.name : '');
                        return (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} className={classes.list}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <div>
                                        <img src={handleShowTypeFile(typeFile)} className={classes.iconFile} />
                                    </div>
                                    <Typography noWrap className={classes.textFileModal}>
                                        {item?.name ? item?.name : ''}
                                    </Typography>
                                </div>
                                <CustomizedChecked
                                    checked={item?.public}
                                    setChecked={() => handleChangeProtectedAttachment(item?.id)}
                                ></CustomizedChecked>
                            </div>
                        );
                    })
                ) : (
                    <></>
                )}
                {Array.isArray(files) && files.length > 0 ? (
                    files.map((e, index) => {
                        const typeFile = checkTypeFile(e && e.file_name ? e.file_name : e.name ? e.name : '');
                        const accpetPreview = ['jpg', 'jpge', 'png', 'pdf'];
                        const isAccpetPreView = accpetPreview.includes(typeFile?.toLowerCase());

                        return (
                            <div className={classes.list}>
                                <div className={classes.groupList}>
                                    <div>
                                        <img src={handleShowTypeFile(typeFile)} className={classes.iconFile} />
                                    </div>
                                    <div className={classes.divNameFile}>
                                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 4 }}>
                                            <Typography noWrap className={classes.textFileModal}>
                                                {e?.file_name ? e.file_name : e.name ? e.name : ''}
                                            </Typography>
                                            {e?.protected && <LockIcon style={{ width: '18px' }}></LockIcon>}
                                        </div>
                                        {isShowTime && (
                                            <Grid container>
                                                <Grid md={3} className={classes.textDescription}>
                                                    {e?.create_uid?.name}
                                                </Grid>
                                                <Grid md={3} className={classes.textDescription}>
                                                    <ul style={{ margin: 0 }}>
                                                        <li>
                                                            {e?.create_date ? convertDateStringToLocal(e?.create_date) : 'Không xác định'}
                                                            {/*                                {moment(e?.create_date).format('DD/MM/YYYY hh:mm')} */}
                                                        </li>
                                                    </ul>
                                                </Grid>
                                                <Grid md={2} className={classes.textDescription}>
                                                    - {e?.file_size}
                                                </Grid>
                                            </Grid>
                                        )}
                                    </div>
                                </div>
                                <div className={classes.actionFile}>
                                    {isPreview && isAccpetPreView && (
                                        <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                            <span className={classes.downloadFIle} onClick={() => handlePreviewFile(e.id, typeFile, id)} style={{ color: e?.protected ? '#d8d8d8' : '' }}>
                                                {t('preview')}
                                            </span>
                                        </div>
                                    )}
                                    {isDownloadFile && (
                                        <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                            <span className={classes.downloadFIle} onClick={() => handleClickFile(e)} style={{ color: e?.protected ? '#d8d8d8' : '' }}>
                                            {t('tai_file')}{' '}
                                            </span>
                                        </div>
                                    )}
                                    {isDeleteFile && (
                                        <>
                                            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', marginRight: 4 }}>
                                              <Button
                                                variant='outline'
                                                size='small'
                                                onClick={() => handleDeleteFile(e, index)}>
                                                {t('xoa_file')}{' '}
                                              </Button>
                                            </div>
                                            {isCheckBoxPublic && (
                                                <CustomizedChecked
                                                    checked={listPublicFile[index]?.value ?? false}
                                                    setChecked={(event) => handleChangePublicFile(event, index)}
                                                ></CustomizedChecked>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <>
                        {isShowNotFile && (
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                    {t('khong_co_file_dinh_kem')}
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
};
export default ItemFile;
