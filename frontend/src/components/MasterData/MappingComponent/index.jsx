import PageComponent from '@commons/PageComponent';
import React,{ useState, useEffect } from 'react';
import ActionMapping from './ActionMapping';
import FilterMapping from './FilterMapping';
import TableMapping from './TableMapping';
import { getListMapping, updateActiveMapping, uploadFileMappingApi } from '@services/apis/mapping';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { ExportExcelAction } from '@commons/export';
import { API_DOWNLOAD_ASSIGN_POLICY, API_EXPORT_ASSIGN_POLICY } from '@services/types/apiEndPoint';
import { Box, Button, CircularProgress, Typography } from '@material-ui/core';
import { toastSuccess, toastFail } from '@commons/utils';
import moment from 'moment';
import axios from 'axios';
import { API_DOWNLOAD_ERROR_FILE } from '@types/apiEndPoint';
import CustomizePagination from '@commons/CustomizePagination';
import { useLocation } from 'react-router';
import EmployeeChange from './EmployeeChange';
import useStyles from './styles';
import queryString from 'query-string';
import { useDispatch } from 'react-redux';
import * as settingCommonAction from '@actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as _ from 'lodash';
import CommonDialog from '@newCommon/Dialog';
import { LoadingHelper } from '@helpers/index';

const MappingComponent = props => {
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const dispatch = useDispatch();
    const [reloadCreate, setReloadCreate] = useState(false);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('create_date');

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    //Filter
    const [isLoadingList, setIsLoadingList] = useState(false);

    //selector
    const location = useLocation();

    const params = queryString.parse(location.search);
    const [filterWork, setFilterWork] = useState(location?.state ? location?.state : {
        login: userInfo?.login,
        filter_condition: {
            active:true,
        },
        limit: 20,
        page: 1,
    });

    //action
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [loadingActive, setLoadingActive] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [isDisable, setDisable] = useState(true);
    const [openImportSucess, setOpenImportSucess] = useState(false);
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [dataImport, setDataImport] = useState('');
    const[openEmployeeChange,setOpenEmployeeChange] = useState(false);
    const [error,setError] = useState('');
    const [employee, setEmployee] = useState({});
    const [assignCodePopUp,setAssignCodePopUp] = useState(null);
    const [openDeleteDialog, setOpenDeleteDialog] = useState(false);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWG', path: PATH_ROUTE.homePage },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Định mức - Quy tắc giao việc', path: PATH_ROUTE.mapping }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const getDataMapping = async (param) => {
        setIsLoadingList(true);
        await getListMapping(param).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const list = data?.result;
                const total = list?.DATA?.total_records ? list?.DATA?.total_records
                    : list?.DATA?.length;
                setTotal(total);
                if (Array.isArray(list?.DATA?.records)) setDataSource(list?.DATA?.records);
                setIsLoadingList(false);
            }

        });
    };
    useEffect(() => {
        const payload = {
            filter_condition: {
                ...filterWork.filter_condition,
                active: true,
                department_id: params && params?.departmentID ? +params?.departmentID : undefined,
                request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
                request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
            },
        };
        getDataMapping( params && params?.redirectEditWF === 'true' ? { ...filterWork, ...payload, page: page, limit: limit, sort: orderBy ? orderBy + ' ' + order : '' }
            : {...filterWork, page: page, limit: limit, sort: orderBy ? orderBy + ' ' + order : ''});
    }, [limit, page, order, orderBy]);

    //search
    const onClickSearch = () => {
        getDataMapping( params && params?.redirectEditWF === 'true' ? {
            ...filterWork,
            filter_condition: {
                ...filterWork.filter_condition,
                active: true,
                department_id: params && params?.departmentID ? +params?.departmentID : undefined,
                request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
                request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
            },
        } : filterWork);
    };

    useEffect(() => {
        if(reloadCreate) {
            setReloadCreate(false);
            getDataMapping( params && params?.redirectEditWF === 'true' ? {
                ...filterWork,
                filter_condition: {
                    ...filterWork.filter_condition,
                    active: true,
                    department_id: params && params?.requestTypeID ? +params?.departmentID : undefined,
                    request_categ_id: params && params?.categoryID ? +params?.categoryID : undefined,
                    request_type_id: params && params?.requestTypeID ? +params?.requestTypeID : undefined,
                    sort: 'create_date desc'
                },
            } : filterWork);
        }
    }, [reloadCreate]);

    //action
    const onClickDownload = () => {
        const API_END_POINT = process.env.URL_API.substring(
            0,
            process.env.URL_API.length - 3
        );
        const FILE_DOWNLOAD = API_END_POINT + 'ai_masterdata_importer/static/import_template/quy-tac-giao-viec-sla-template.xlsx';
        window.open(FILE_DOWNLOAD);
    };

    const onClickExportExcel = () => {
        const paramRequest = {
            login: userInfo?.login,
            active: filterWork?.filter_condition?.active?.value === 'true' ? true : filterWork?.filter_condition?.active?.value === 'false' ? false : undefined,
            work_type: filterWork?.filter_condition?.request_categ_id,
            department: filterWork?.filter_condition?.department_id,
            request_type: filterWork?.filter_condition?.request_type_id,
            // assignment_code: filterWork?.filter_condition?.assignment_code,
        };
        setIsLoadingExport(true);
        if (filterWork?.filter_condition?.active && filterWork?.filter_condition?.active === 'all') {
            delete paramRequest.active;
        }

        ExportExcelAction(paramRequest, userInfo, API_EXPORT_ASSIGN_POLICY, API_DOWNLOAD_ASSIGN_POLICY, 'dinhmuc_quytacgiaoviec_', setIsLoadingExport);
    };

    const onCloseDialogExport = () => {
        setIsLoadingExport(false);
    };

    const handlePopupOpenActive = () => {
        if (selected.length > 0) {
            setIsActive(true);
            setIsVisible(true);
        } else {
            toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
        }
    };

    const handlePopupOpenUnActive = () => {
        if (selected.length > 0) {
            setIsActive(false);
            setIsVisible(true);
        } else {
            toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
        }
    };

    const handleUpdateActive = () => {
        setLoadingActive(true);
        const params = {
            login: userInfo?.info,
            data: {
                ids: selected?.length > 0 ? selected.map(id => +id) : [],
                active_to: isActive
                    ? '9999-12-30'
                    : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
                active: isActive,
            },
        };
        updateActiveMapping(params).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const DATA = data.result;
                setLoadingActive(false);
                toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' );
                getDataMapping(filterWork);
                setIsVisible(false);
                setSelected([]);
            }else{
                toastFail('Cập nhật dữ liệu thất bại' );
                setLoadingActive(false);
                setIsVisible(false);
                setSelected([]);
            }

        });
    };

    const onClose = () => {
        setIsVisible(false);
    };

    const onCloseDialog = () => {
        setOpen(false);
        setFileUpload([]);
        setOpenImportSucess(false);
        setDataImport([]);
    };

    const handleClickImport = () => {
        setOpen(true);
    };

    const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
        if (listFile.length > 0) {
            setDisable(false);
        } else {
            setDisable(true);
        }
    };
    const submitFile = () => {

        if (fileUpload && fileUpload.length > 0) {
            setIsLoading(true);
            setDisable(true);
            const emailLogin = userInfo?.login;
            const formDataUpload = new FormData();
            for (let i = 0; i < fileUpload.length; i++) {
                formDataUpload.append('file', fileUpload[i]);
            }
            formDataUpload.append('login', emailLogin);
            uploadFileMappingApi(formDataUpload).then(response => {
                const { status, data } = response;
                if (status === 200 && _.isEmpty(data.error)) {
                    setDataImport(data);
                    setOpen(false);
                    setOpenImportSucess(true);
                    setIsLoading(false);
                }else{
                    setOpen(false);
                    setOpenImportSucess(true);
                }
            });
        } else {
            setIsLoading(false);
            setDisable(false);
        }
    };
    const downloadErrorFile = () => {
        const error_id = dataImport?.error_id;
        if (error_id) {
            setIsLoading(true);
            const emailLogin = userInfo?.login;
            const formDataUpload = new FormData();
            formDataUpload.append('login', emailLogin);
            formDataUpload.append('error_id', error_id);
            const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
            const headers = {
                Authorization: `Bearer ${xAccessToken}`,
                'Content-Type': 'application/json',
            };
            axios({
                url: API_DOWNLOAD_ERROR_FILE,
                method: 'POST',
                data: formDataUpload,
                responseType: 'blob', // important
                headers: headers,
            }).then((response) => {
                const url = window.URL.createObjectURL(new Blob([response.data]));
                const link = document.createElement('a');
                link.href = url;
                link.setAttribute('download', 'error_file.xlsx'); //or any other extension
                document.body.appendChild(link);
                link.click();
                setIsLoading(false);
                setOpen(false);
                setOpenImportSucess(false);
            });
        }
    };

    // handle cập nhật nhân sự
    const onCloseDialogEmployeeChange = ()=>{
        setOpenEmployeeChange(false);
        setEmployee({});
        setAssignCodePopUp(null);
        setError('');
    };

    const handleUpdate = ()=>{
        if (!assignCodePopUp) {
            setError('Chọn mã giao việc');
            return;
        }
        const payload = {
            login: userInfo?.login,
            data:{
                ids: selected,
                assignment_code_id: assignCodePopUp?.value,
            }
        };
        updateActiveMapping(payload).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const DATA = data.result;
                toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' );
                getDataMapping(filterWork);
                setSelected([]);
                setError('');
                setAssignCodePopUp(null);
                setEmployee({});
                setOpenEmployeeChange(false);
            }else{
                toastFail('Cập nhật dữ liệu thất bại' );
                setError('');
                setSelected([]);
            }
        });
    };

    const handleChooseOptions = (key,value) => {
        if(key === 'assignment_code_employee'){
            if (value) {
                setError('');
            }
            setAssignCodePopUp(value);
            if (value !== null) {
                setEmployee(value?.employee);
            }else {
                setEmployee({});
            }
        }
    };

    const handlePopupOpenDelete = () => {
        if (selected.length <= 0) {
            toastFail('Vui lòng tích chọn định mức - quy tắc giao việc cần xóa');
        } else {
            setOpenDeleteDialog(true);
        }
    };

    const onHandleDelete = (row) => {
        setOpenDeleteDialog(true);
    };

   return (
        <PageComponent
            useFullHeight
            showFilter
            filter={<FilterMapping 
                    onClickSearch={onClickSearch}
                    filterWork={filterWork}
                    setFilterWork={setFilterWork}
                    />}
            showGroupButtonAction
            groupButtonAction={<ActionMapping
                         onClickDownload={onClickDownload}
                         onClickExportExcel={onClickExportExcel}
                         isLoadingExport={isLoadingExport}
                         onCloseDialogExport={onCloseDialogExport}
                         handlePopupOpenActive={handlePopupOpenActive}
                         handlePopupOpenUnActive={handlePopupOpenUnActive}
                         isDisable={isDisable}
                         handleChangeFile={handleChangeFile}
                         submitFile={submitFile}
                         downloadErrorFile={downloadErrorFile}
                         handleClickImport={handleClickImport}
                         onCloseDialog={onCloseDialog}
                         openImportSucess={openImportSucess}
                         open={open}
                         dataImport={dataImport}
                         selected={selected}
                         setOpenEmployeeChange={setOpenEmployeeChange}
                         isLoading={isLoading}
                         setReloadCreate={setReloadCreate}
                         handlePopupOpenDelete={handlePopupOpenDelete}
                         openDeleteDialog={openDeleteDialog}
                         setOpenDeleteDialog={setOpenDeleteDialog}
                         />}
            showFooter
            footer={<CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={total}/>}
        >
            {
                isVisible &&
                <CommonDialog
                    open={isVisible}
                    onClose={onClose}
                    title=''
                    maxWidth={'md'}
                    nameDialog={isActive ? 'Mở hiệu lực' : 'Hết hiệu lực'}
                    paddingTitle={'24px'}
                    primaryButton={{
                        text: 'Đồng ý',
                        variant: 'fill',
                        onClick: handleUpdateActive,
                        disabled: false
                    }}
                    secondaryButton={{
                        text: 'Hủy',
                        variant: 'outline',
                        onClick: onClose,
                        disabled: false
                    }}
                >
                    <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                    <div className={classes.warning}>
                        <Typography className={classes.warningText}>
                            {'Bạn có thực sự muốn ' + (isActive ? 'mở hiệu lực' : 'hết hiệu lực') + ' những định mức - quy tắc giao việc này không?'}
                        </Typography>
                    </div>
                </CommonDialog>
            }
            {/*{selected?.length > 0 &&   */}
            {/*    <EmployeeChange*/}
            {/*    openEmployee={openEmployeeChange}*/}
            {/*    onCloseDialog={onCloseDialogEmployeeChange}*/}
            {/*    classes={classes}*/}
            {/*    // dataOption={listAssignCode}*/}
            {/*    handleUpdate={handleUpdate}*/}
            {/*    selected={selected}*/}
            {/*    error={error}*/}
            {/*    handleChooseOptions={handleChooseOptions}*/}
            {/*    setAssignCodePopUp={setAssignCodePopUp}*/}
            {/*    assignCodePopUp={assignCodePopUp}*/}
            {/*    employee={employee}*/}
            {/*    setEmployee={setEmployee}*/}
            {/*    />*/}
            {/*}*/}
            <TableMapping 
                selected={selected} 
                setSelected={setSelected} 
                isHasCheckbox={true} 
                dataSource={dataSource} 
                order={order} 
                orderBy={orderBy} setOrderBy={setOrderBy} 
                setOrder={setOrder} 
                filterWork={filterWork} 
                isLoading={isLoadingList}
                onHandleDelete={onHandleDelete}
            />
        </PageComponent>
    );
};

export default MappingComponent;
