import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { UploadFileHelper } from '@helpers/';
import DialogComponent from '@helpers/DialogComponent';
import { LoadingHelper } from '@helpers/index';
import { Box, FormHelperText, Grid, Typography } from '@material-ui/core';
import Button from '@newCommon/Button';
import React, { useEffect, useRef, useState } from 'react';
import useStyles from './styles';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';
import icons from '@assets/icon';
import CommonDialog from '@newCommon/Dialog';
import { commonApi } from '@apis/common';


const ActionMapping = (props) => {
    const { onClickDownload, onClickExportExcel, isLoadingExport, onCloseDialogExport, handlePopupOpenActive, handlePopupOpenUnActive, onCloseDialog,
            handleChangeFile, submitFile, downloadErrorFile, isDisable, openImportSucess, open, handleClickImport, dataImport, selected,
            setOpenEmployeeChange, setReloadCreate, handlePopupOpenDelete, openDeleteDialog, setOpenDeleteDialog, } = props;
    const classes = useStyles();
    //ref import
    const refUploadImport = useRef();
    const history = useHistory();
    const userInfo = getUserInfoAruze();

    const [isLoading, setIsLoading] = useState(false);

    const typeFileAccept = '.xls, .xlsx';
    const [hasError, setHasError] = React.useState(false);
    const [openCreate, setOpenCreate] = React.useState(false);
    const [filesImport, setFilesImport] = useState([]);
    const [errorMessageImport, setErrorMessageImport] = useState([]);
    const listAllowTypeFile = [
        'application/excel',
        'application/vnd.ms-excel',
        'application/x-excel',
        'application/x-msexcel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ];

    const onSubmitFile = (files) => {
        if( files?.length <= 0 )  return setErrorMessageImport('Vui lòng chọn file import');
        submitFile();
        onClearDataImport();
    };

    const onChangeFileImport = (files) => {
        handleChangeFile(files);
        setFilesImport(files);
        if(files.length > 0){
          setErrorMessageImport('');
        }
    };

    const handleGetDeleteFiles = (files) => {
        setFilesImport(files);
        handleChangeFile(files);
    };

    const onClearDataImport =()=>{
        refUploadImport.current.onClearFile();
        setErrorMessageImport('');
        setFilesImport([]);
        handleChangeFile([]);
    };

    //
    const totalRecord = dataImport?.total_records;
    const totalRecordError = dataImport?.total_records;
    const legalRecord = dataImport?.legal_records;
    const illegalRecord = dataImport?.illegal_records;
    const descriptionError = dataImport?.MESSAGE;
    const isUploadFile = dataImport?.RESULT;
    const errorId = dataImport?.error_id;

    // close delete dialog
    const closeDeleteDialog = () => {
        setOpenDeleteDialog(false);
    };

    const handleDeleteActive = async() => {
        try {
            setIsLoading(true);

            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        ids: selected ? selected : [],
                    },
                },
                key: 'master.data.kpi.xxx', // TODO
                method: 'batch_update_status.xxx', // TODO
            };

            const res = await commonApi(payload);
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(
                    res?.data?.result?.MESSAGE?.[0] || 'Xóa dữ liệu định mức - quy tắc giao việc thành công'
                );
                setOpenDeleteDialog(false);
                setReloadCreate(true);
            }
        } catch (err) {
            toastFail('Đã có lỗi xảy ra khi xóa dữ liệu định mức - quy tắc giao việc');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 20, paddingBottom:20 }}>
            <Box style={{ display: 'flex', gap: 10, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Định mức - Quy tắc giao việc</Typography>
                {
                    selected.length > 0 &&
                    <>
                        {/*<Button*/}
                        {/*    size='small'*/}
                        {/*    variant='outline'*/}
                        {/*    backgroundColor={'#515E71'}*/}
                        {/*    textColor={colors.white}*/}
                        {/*    onClick={handlePopupOpenDelete}*/}
                        {/*    width={124}*/}
                        {/*    height={44}*/}
                        {/*    style={{ borderColor: '#515E71'}}*/}
                        {/*    icon={icons.trashBinTrash}*/}
                        {/*>*/}
                        {/*    <p className={classes.textDeleteButton}>Xóa</p>*/}
                        {/*</Button>*/}

                        <Button
                            size='small'
                            width={124}
                            height={44}
                            backgroundColor={'#005FAF'}
                            onClick={handlePopupOpenActive}
                        >
                            <p className={classes.textSearchButton}>Mở hiệu lực</p>
                        </Button>

                        <Button
                            size='small'
                            variant='outline'
                            textColor={'#005FAF'}
                            onClick={handlePopupOpenUnActive}
                            width={124}
                            height={44}
                        >
                            <p className={classes.textSearchButton}>Hết hiệu lực</p>
                        </Button>

                        {/*<Button*/}
                        {/*    size='small'*/}
                        {/*    variant='outline'*/}
                        {/*    textColor={'#005FAF'}*/}
                        {/*    onClick={()=>setOpenEmployeeChange(true)}*/}
                        {/*    width={124}*/}
                        {/*    height={44}*/}
                        {/*>*/}
                        {/*    <p className={classes.textSearchButton}>Cập nhật nhân sự</p>*/}
                        {/*</Button>*/}
                    </>
                }
            </Box>
            <Box style={{ display: 'flex', gap: 10, alignItems: 'center'}}>
                <Button
                    size='small'
                    variant='text'
                    textColor={'#005FAF'}
                    onClick={onClickExportExcel}
                    width={124}
                    height={44}
                    icon={icons.fileXcel}
                    appendStyle={'remove-hover'}
                >
                    <p className={classes.textSearchButton}>Xuất tệp</p>
                </Button>

                <Button
                    size='small'
                    variant='outline'
                    textColor={'#005FAF'}
                    onClick={handleClickImport}
                    width={124}
                    height={44}
                    icon={icons.iconUploadMinimalistic}
                >
                    <p className={classes.textSearchButton}>Import</p>
                </Button>
                {/*    variant='outline'*/}
                {/*    textColor={'#005FAF'}*/}
                {/*    onClick={handleClickImport}*/}
                {/*    width={124}*/}
                {/*    height={44}*/}
                {/*    icon={icons.iconUploadMinimalistic}*/}
                {/*>*/}
                {/*    <p className={classes.textSearchButton}>Import</p>*/}
                {/*</Button>*/}

                <Button
                    size='small'
                    width={124}
                    height={44}
                    backgroundColor={'#005FAF'}
                    onClick={() => history.push(PATH_ROUTE.createMapping)}
                >
                    <p className={classes.textSearchButton}>Thêm mới</p>
                </Button>
            </Box>

            {/* Dialog delete */}
            <CommonDialog
                open={openDeleteDialog}
                onClose={closeDeleteDialog}
                title=''
                maxWidth={'md'}
                nameDialog={'Xóa định mức - quy tắc giao việc'}
                paddingTitle={'24px'}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'fill',
                    onClick: handleDeleteActive,
                    disabled: false
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outline',
                    onClick: closeDeleteDialog,
                    disabled: false
                }}
            >
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                <div className={classes.warning}>
                    <Typography className={classes.warningText}>
                        {'Bạn có thực sự muốn xóa các định mức - quy tắc giao việc này không?'}
                    </Typography>
                </div>
            </CommonDialog>

            {/* Dialog import */}
            <DialogComponent
                openDialog={open}
                onCloseDialog={onCloseDialog}
                dialogTitle="Import Định mức - Quy tắc giao việc"
                children="Bạn có thực sự muốn import không?"
                actionBottom={false}
            >
                <Grid item container className={classes.formImport} spacing={1}>
                    <Grid md={12} xs={12} item className={classes.fileSelect}>
                        <UploadFileHelper
                            gridCustomMD={12}
                            handleChangeFile={onChangeFileImport}
                            typeFileAccept={typeFileAccept}
                            hasError={hasError}
                            setHasError={setHasError}
                            listAllowType={listAllowTypeFile}
                            multiple={false}
                            handleGetDeleteFiles={handleGetDeleteFiles}
                            ref={refUploadImport}
                        />
                        <FormHelperText
                            style={{
                                fontStyle: 'italic',
                                color: '#F64E60',
                                fontSize: 12,
                                marginTop: 0,
                            }}>
                            { errorMessageImport ? errorMessageImport : '' }
                        </FormHelperText>
                        <Button className={classes.cancel} onClick={onCloseDialog}>
                            Hủy bỏ
                        </Button>
                        <Button
                            className={classes.submitActionBottom}
                            onClick={()=>onSubmitFile(filesImport)}
                            disabled={isDisable && hasError}
                        >
                            Import
                        </Button>
                    </Grid>
                </Grid>
            </DialogComponent>
            <DialogComponent
                className={classes.Modal}
                openDialog={openImportSucess}
                dialogTitle="Import Định mức - Quy tắc giao việc"
                onCloseDialog={onCloseDialog}
                actionBottom={false}
            >
                <Grid item container className={classes.formImport} spacing={1}>
                    <Grid md={12} xs={12} item className={classes.fileSelect}>
                        {isUploadFile === 'SUCCESS' ? (
                            <Box>
                                <img src={SuccessIcon} />
                                <h1 style={{ textAlign: 'center' }}>Import thành công</h1>
                                <p className={classes.errorDetail}>
                                    <h3 className={classes.errorStatistic}>
                                        <Grid md={7}>Tổng số bản ghi</Grid>
                                        <Grid md={5}>{totalRecord}</Grid>
                                    </h3>
                                </p>
                            </Box>
                        ) : isUploadFile === 'ERROR' ? (
                            <Box>
                                <img src={ErrorIcon} />
                                <h1 style={{ textAlign: 'center' }}>Import thất bại</h1>
                                <p className={classes.errorDetail}>
                                    <h3 className={classes.errorStatistic}>
                                        <Grid md={7}>Tổng số bản ghi</Grid>
                                        <Grid md={5}>{totalRecordError}</Grid>
                                    </h3>
                                    <h3 className={classes.errorStatistic}>
                                        <Grid md={7}>Tổng số bản ghi hợp lệ</Grid>
                                        <Grid md={5}>{legalRecord}</Grid>
                                    </h3>
                                    <h3 className={classes.errorStatistic}>
                                        <Grid md={7}>Tổng số bản ghi không hợp lệ</Grid>
                                        <Grid md={5}>{illegalRecord}</Grid>
                                    </h3>
                                </p>
                                <h2 style={{ textAlign: 'left' }}> Chi tiết lỗi</h2>
                                <p className={classes.errorDetail}>
                                    {Array.isArray(descriptionError) ? (
                                        descriptionError.map((item) => {
                                            return (
                                                <h4 className={classes.errorLine}>{item}</h4>
                                            );
                                        })
                                    ) : (
                                        <h4 className={classes.errorLine}>
                                            {descriptionError}
                                        </h4>
                                    )}

                                </p>
                                <div className={classes.errorLine}>Vui lòng sửa dữ liệu và import lại</div>
                                <Button
                                    className={classes.cancel}
                                    onClick={onCloseDialog}
                                >
                                    Hủy bỏ
                                </Button>
                                <Button
                                    className={classes.submitDownloadErrorBottom}
                                    onClick={downloadErrorFile}
                                    disabled={errorId === undefined}
                                >
                                    Tải file lỗi
                                </Button>
                            </Box>
                        ) : (
                            <LoadingHelper openDialog={true} />
                        )}
                    </Grid>
                </Grid>
            </DialogComponent>
        </Box>
    );
};

export default ActionMapping;