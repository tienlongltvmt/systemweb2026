import icons from "@assets/icon";
import { Box, Grid, FormHelperText, Typography, CircularProgress } from '@material-ui/core';
import React, { useState, useRef, useEffect, useCallback, useMemo } from "react";
import useStyles from './styles';
import { LoadingHelper } from '@helpers/index';
import DialogComponent from '@helpers/DialogComponent';
import { UploadFileHelper } from '@helpers/';
import Button from '@material-ui/core/Button';
import ButtonCommon from '@newCommon/Button';
import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import ButtonBase from '@components/MasterData/ButtonBase';
import CustomizedDialogs from "@commons/CustomizedDialogs";
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedTabs from "@commons/Tabs";
import TextFieldDefault from "@commons/TextFieldDefault";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import TextareaAutosizeCustom from "@commons/TextFieldArea";
import CustomizedCheckedLabel from "@commons/Checked/CustomizedCheckedLabel";
import CustomizePagination from "@commons/CustomizePagination";
import InputSearchComponent from "@commons/InputSearchComponent";
import CustomizedChecked from "@commons/Checked/CustomizedChecked";
import { useForm } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import CustomizedTable from "@commons/CustomizedTable";
import * as Yup from 'yup';
import { getUserInfoAruze } from "@commons/storage";
import { axiosBodyToAPI } from "@services/axiosServices";
import { convertDataList } from "@constants/shared";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { toastFail, toastSuccess } from "@commons/utils";

const validate = Yup.object().shape({
    topicCode: Yup.string()
    .typeError('Nhập mã chức năng nhiệm vụ')
    .required('Nhập mã chức năng nhiệm vụ'),
    topicName: Yup.string()
    .typeError('Nhập tên chức năng nhiệm vụ')
    .required('Nhập tên chức năng nhiệm vụ'),
    groupFunction: Yup.mixed()
    .test('is-valid-group-function', 'Chọn nhóm chức năng', function(value) {
        // Kiểm tra nếu là array (multi-select)
        if (Array.isArray(value)) {
            return value.length > 0;
        }
        // Kiểm tra nếu là object (single-select)
        return value && value.id;
    })
    .required('Chọn nhóm chức năng')
});

const ActionTopic = (props) => {
    const { onClickDownload, onClickExportExcel, isLoadingExport, onCloseDialogExport, handlePopupOpenActive, handlePopupOpenUnActive, onCloseDialog,
            handleChangeFile, submitFile, downloadErrorFile, isDisable, openImportSucess, open, handleClickImport, isLoading , dataImport, setReloadCreate } = props;
    const classes = useStyles();
    //ref import
    const refUploadImport = useRef();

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
    }

    const onChangeFileImport = (files) => {
        handleChangeFile(files)
        setFilesImport(files)
        if(files.length > 0){
          setErrorMessageImport('')
        }
    }

    const handleGetDeleteFiles = (files) => {
        setFilesImport(files)
        handleChangeFile(files)
    }

    const onClearDataImport =()=>{
        refUploadImport.current.onClearFile();
        setErrorMessageImport('')
        setFilesImport([])
        handleChangeFile([])
    }
    // Create
    const onCreate = () => {
        setOpenCreate(true)
    }

    

    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [valueTab, setValueTab] = useState(0);
        const [loading, setLoading] = useState(false);
        //Tab 1
        const [isSearching, setIsSearching] = useState(false);
        const [groupFunction, setGroupFunction] = useState('');
        const [groupFunctions, setGroupFunctions] = useState([]);
        const [groupFunctionOrigins, setGroupFunctionOrigins] = useState([]);
        const [topicFather, setTopicFather] = useState('');
        const [topicFathers, setTopicFathers] = useState([]);
        const [topicFatherOrigins, setTopicFatherOrigins] = useState([]);
        const [topicCode, setTopicCode] = useState('');
        const [topicName, setTopicName] = useState('');
        const [buget, setBuget] = useState(false);
        const [topicFocus, setTopicFocus] = useState(false);
        const [profileSecurity, setProfileSecurity] = useState(false);
        const [description, setDescription] = useState('');
        //Tab 2
        const [dataSourceProperty, setDataSourceProperty] = useState([]);
        const [selectedProperty, setSelectedProperty] = useState([]);
        const [limitProperty, setLimitProperty] = React.useState(20);
        const [pageProperty, setPageProperty] = React.useState(1);
        const [totalProperty, setTotalProperty] = React.useState(0);
        const [contentSearchProperty, setContentSearchProperty] = useState('');
        //Tab 3
        const [dataSourceTypeWorkSearching, setDataSourceTypeWorkSearching] = useState([]);
        const [dataSourceTypeWorPaging, setDataSourceTypeWorPaging] = useState([]);
        const [isSearchingTypeWork, setIsSearchingTypeWork] = useState(false);
        const [dataSourceTypeWorkAll, setDataSourceTypeWorkAll] = useState([]);
        const [selectedTypeWork, setSelectedTypeWork] = useState([]);
        const [selectedTypeWorkObject, setSelectedTypeWorkObject] = useState([]);
        const [limitTypeWork, setLimitTypeWork] = React.useState(20);
        const [pageTypeWork, setPageTypeWork] = React.useState(1);
        const [totalTypeWork, setTotalTypeWork] = React.useState(0);
        const [contentSearchTypeWork, setContentSearchTypeWork] = useState('');
        const labels = ['Thông tin chung', 'Thuộc tính', 'Loại công việc'];
        
        const propertyColums = [
            {
                id: 2,
                title: 'Mã thuộc tính',
                key: 'code',
                minWidth: 100,
            },
            {
                id: 3,
                title: 'Tên thuộc tính',
                key: 'name',
                minWidth: 100,
            },
        ]

        const typeWorksColums = [
            {
                id: 2,
                title: 'Mã',
                key: 'code',
                minWidth: 70,
            },
            {
                id: 3,
                title: 'Loại công việc',
                key: 'name',
                minWidth: 200,
            },
            {
                id: 4,
                title: 'Tờ trình',
                key: 'cms',
                minWidth: 90,
                render: (row, handCheck) => {
                    return (
                        <CustomizedChecked checked={row?.cms} setChecked={(check) => handCheck('cms', row?.id, check)}/>
                    );
                },
            },
            {
                id: 5,
                title: 'Công việc',
                key: 'task',
                minWidth: 100,
                render: (row, handCheck) => {
                    return (
                        <CustomizedChecked checked={row?.task} setChecked={(check) => handCheck('task', row?.id, check)}/>
                    );
                },
            },
            {
                id: 6,
                title: 'Dịch vụ nội bộ',
                key: 'service_desk',
                minWidth: 130,
                render: (row, handCheck) => {
                    return (
                        <CustomizedChecked checked={row?.service_desk} setChecked={(check) => handCheck('service_desk', row?.id, check)}/>
                    );
                },
            },
            {
                id: 7,
                title: 'Mô tả',
                key: 'description',
                minWidth: 100,
            },
        ]

        //
        const fetData = () => {
            const groupFunctionParam = {
                login: userInfo.login,
                config_type: 'service',
                page: 1,
                limit: 100
            }
            const propertyParam = {
                login: userInfo.login,
                params: {
                    page: 1,
                    limit: limitProperty,
                    filter_conditions: {
                        active: true
                    }
                }
            }
            const typeWorkParam = {
                login: userInfo.login,
                params: {
                    page: 1,
                    limit: 200,
                },
                filter_condition: {
                    keyword: ''
                }
            }
            setLoading(true)
            const groupFunctionRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v1/get_config_info`, groupFunctionParam);
            const propertyRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/bas.attribute/get_list`, propertyParam);
            const typeWorkRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, typeWorkParam);
            
            Promise.all([groupFunctionRequest, propertyRequest,typeWorkRequest]).then(res => {
                if(res[0]?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res[0]?.data?.result?.info_request?.list_service || [];
                    const convertData = convertDataList(data);
                    setGroupFunctions(convertData);
                    setGroupFunctionOrigins(convertData);
                }
                if(res[1]?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1]?.data?.result?.DATA?.records || [];
                    const total = res[1]?.data?.result?.DATA?.total_records || 0;
                    setDataSourceProperty(data);
                    setTotalProperty(total);
                }
                if(res[2]?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res[2]?.data?.result?.DATA || [];
                    const total = res[2]?.data?.result?.TOTAL_RECORDS || 0;
                    if(data?.length > 0) {
                        const convertData = data.map(val => {
                            const typeWork = {
                                id: val?.id,
                                code: val?.code,
                                name: val?.name,
                                cms: false,
                                task: false,
                                service_desk: false,
                                description: ''
                            }
                            return typeWork;
                        })
                        setDataSourceTypeWorkAll(convertData);
                        setTotalTypeWork(total);
                    }
                }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }
        useEffect(() => {
            fetData()
        },[])

        useEffect(() => {
            const propertyParam = {
                login: userInfo.login,
                params: {
                    page: pageProperty,
                    limit: limitProperty,
                    filter_conditions: {
                        active: true
                    }
                }
            }
            setLoading(true)
            const propertyRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/bas.attribute/get_list`, propertyParam).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA?.records || [];
                    const total = res?.data?.result?.DATA?.total_records || 0;
                    setDataSourceProperty(data);
                    setTotalProperty(total);
                }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        },[pageProperty, limitProperty])

        useEffect(() => {
            if(!isSearchingTypeWork) {
                const data = dataSourceTypeWorkAll?.length > 0 ? dataSourceTypeWorkAll.slice((pageTypeWork - 1) * limitTypeWork, pageTypeWork * limitTypeWork) : [];
                setDataSourceTypeWorPaging(data);
            }
            else {
                if(dataSourceTypeWorkAll?.length > 0 && dataSourceTypeWorkSearching?.length > 0) {
                    const ids = dataSourceTypeWorkSearching.map(val => val.id);
                    const dataSearch = dataSourceTypeWorkAll.filter(val => ids.includes(val?.id));
                    const data = dataSearch?.length > 0 ? dataSearch.slice((pageTypeWork - 1) * limitTypeWork, pageTypeWork * limitTypeWork) : [];
                    setDataSourceTypeWorPaging(data);
                }
                else setDataSourceTypeWorPaging([]);
            }
        }, [isSearchingTypeWork, dataSourceTypeWorkSearching, dataSourceTypeWorkAll, limitTypeWork, pageTypeWork]);

        useEffect(() => {
            if(groupFunction) {
                // Xử lý cả trường hợp isMulti (array) và single (object)
                const serviceIds = Array.isArray(groupFunction) 
                    ? groupFunction.map(item => item?.id).filter(id => id) // Lấy tất cả id từ array
                    : [groupFunction?.id]; // Lấy id từ object
                
                if(serviceIds.length > 0) {
                    const param = {
                        login: userInfo.login,
                        page: 1,
                        limit: 100,
                        active: true,
                        service_ids: serviceIds,
                        type_menu: 'cms'
                    }
                    axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, param).then(res => {
                        if(res?.data?.result?.RESULT === 'SUCCESS') {
                            const data = res?.data?.result?.DATA || [];
                            const convertData = convertDataList(data);
                            setTopicFathers(convertData);
                            setTopicFatherOrigins(convertData);
                        }
                    }).catch(err => console.log(err))
                    .finally(() => {
                    })
                }
            }
        },[groupFunction])

        useEffect(() => {
            const selects = dataSourceTypeWorkAll.filter(val => selectedTypeWork.includes(val?.id));
            setSelectedTypeWorkObject(selects);
        }, [selectedTypeWork])

        const handSearchProperty = () => {
            setPageProperty(1);
            const propertyParam = {
                login: userInfo.login,
                params: {
                    page: 1,
                    limit: limitProperty,
                    filter_conditions: {
                        active: true,
                        keyword: contentSearchProperty
                    }
                }
            }
            setLoading(true)
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/bas.attribute/get_list`, propertyParam).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA?.records || [];
                    const total = res?.data?.result?.DATA?.total_records || 0;
                    setDataSourceProperty(data);
                    setTotalProperty(total);
                }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }
        const handSearchTypeWork = () => {
            if(contentSearchTypeWork) setIsSearchingTypeWork(true)
            else setIsSearchingTypeWork(false);
            setPageTypeWork(1);
            const typeWorkParam = {
                login: userInfo.login,
                params: {
                    page: 1,
                    limit: limitTypeWork
                },
                filter_condition: {
                    keyword: contentSearchTypeWork
                }
            }
            setLoading(true)
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, typeWorkParam).then(res => {
                const data = res?.data?.result?.DATA || [];
                    const total = res?.data?.result?.TOTAL_RECORDS || 0;
                    if(data?.length > 0) {
                        const convertData = data.map(val => {
                            const typeWork = {
                                id: val?.id,
                                code: val?.code,
                                name: val?.name,
                                cms: false,
                                task: false,
                                service_desk: false,
                                description: ''
                            }
                            return typeWork;
                        })
                        setDataSourceTypeWorkSearching(convertData);
                        setTotalTypeWork(total);
                    }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }

        const handleAction = () => {
            // Xử lý groupFunction cho cả trường hợp single và multi
            const serviceIds = Array.isArray(groupFunction) 
                ? groupFunction.map(item => item?.id).filter(id => id)
                : [groupFunction?.id];
                
            const param = {
                login: userInfo.login,
                params: {
                   code: topicCode,
                   name: topicName,
                   services: serviceIds,
                   parent_id: topicFather ? topicFather?.id : undefined,
                   // from_active: deadline && deadline.length > 0 ? deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
                   // to_active: deadline && deadline.length > 0 ? deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
                   description: description,
                   is_fund: buget,
                   key_topic: topicFocus,
                   protected: profileSecurity,
                   attributes: selectedProperty,
                   categories: selectedTypeWorkObject ? selectedTypeWorkObject.map(val => {
                       const cat = {
                           categ_id: val?.id,
                           cms: val?.cms,
                           task: val?.task,
                           service_desk: val?.service_desk
                       }
                       return cat;
                   }) : []
               }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/request.type/create_request_type`, param).then(res => {
                const result = res?.data?.result;
                if(result?.RESULT === 'SUCCESS') {
                    const message = Array.isArray(result?.MESSAGE) && result?.MESSAGE?.length > 0 
                        ? result?.MESSAGE[0] 
                        : (typeof result?.MESSAGE === 'string' ? result?.MESSAGE : 'Tạo mới chức năng nhiệm vụ thành công');
                    toastSuccess(message);
                    setOpenCreate(false);
                    setReloadCreate(true);
                }
                else {
                    const errorMessage = Array.isArray(result?.MESSAGE) && result?.MESSAGE?.length > 0 
                        ? result?.MESSAGE[0] 
                        : (typeof result?.MESSAGE === 'string' ? result?.MESSAGE : 'Đã có lỗi xảy ra khi tạo mới chức năng nhiệm vụ');
                    toastFail(errorMessage);
                }
            }).catch(err => {
                const errorMessage = err?.response?.data?.result?.MESSAGE || err?.message || 'Đã có lỗi xảy ra khi tạo mới chức năng nhiệm vụ';
                toastFail(errorMessage);
            })
            .finally(() => {
            })
        }

        const handCheck = (type, id, check) => {
            const data = [...dataSourceTypeWorkAll];
            const idx = data.findIndex(val => val?.id === id);
            if(idx !== -1) {
                data[idx][type] = check;
                setDataSourceTypeWorkAll(data)
            }
        }

        return (
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
            <Box height='580px' width='760px'>
                <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                {loading ?
                    <Box style={{
                        height: '580px',
                        width: '760px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }} bgcolor='#FFFFFF' borderRadius='10px'>
                        <CircularProgress />
                    </Box> :
                    <>
                        {
                            valueTab === 0 && 
                            <Box height='483px' overflow='auto'>
                                <Box display='flex' justifyContent='space-between' alignItems='center' pt={1}>
                                    <Box width={350}>
                                        <TextFieldDefault
                                            labelMarginBottom={12}
                                            customTitleStyle={{
                                                fontWeight: 500,
                                                color: '#151515',
                                                fontSize: 14,
                                            }}
                                            require
                                            isNoLabel={false}
                                            title="Mã chức năng nhiệm vụ"
                                            placeholder="Nhập mã chức năng nhiệm vụ"
                                            control={control}
                                            name="topicCode"
                                            error={_.get(errors, 'topicCode', '')}
                                            value={topicCode}
                                            setValue={setTopicCode}
                                        />
                                    </Box>
                                    <Box width={350}>
                                        <TextFieldDefault
                                            labelMarginBottom={12}
                                            customTitleStyle={{
                                                fontWeight: 500,
                                                color: '#151515',
                                                fontSize: 14,
                                            }}
                                            require
                                            isNoLabel={false}
                                            title="Tên chức năng nhiệm vụ"
                                            placeholder="Nhập tên chức năng nhiệm vụ"
                                            control={control}
                                            name="topicName"
                                            error={_.get(errors, 'topicName', '')}
                                            value={topicName}
                                            setValue={setTopicName}
                                        />
                                    </Box>
                                </Box>
                                <Box display='flex' justifyContent='space-between' alignItems='center' pt={1}>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            require
                                            labelMarginBottom={12}
                                            name='groupFunction'
                                            error={_.get(errors, 'groupFunction', '')}
                                            control={control}
                                            label='Nhóm chức năng'
                                            placeholder='Chọn nhóm chức năng'
                                            value={groupFunction}
                                            setValue={setGroupFunction}
                                            dataOption={isSearching ? groupFunctions : groupFunctionOrigins}
                                            isMulti
                                        />
                                    </Box>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            labelMarginBottom={12}
                                            name='topicFather'
                                            error=''
                                            control={control}
                                            label='Chức năng nhiệm vụ cha'
                                            placeholder='Chọn chức năng nhiệm vụ cha'
                                            value={topicFather}
                                            setValue={setTopicFather}
                                            dataOption={isSearching ? topicFathers : topicFatherOrigins}
                                        />
                                    </Box>
                                </Box>
                                <Box pt={1}>
                                    <TextareaAutosizeCustom 
                                        name='description'
                                        error=''
                                        control={control}
                                        title='Mô tả'
                                        placeholder='Nhập mô tả'
                                        value={description}
                                        setValue={setDescription} 
                                        rows={3}                          
                                    />
                                </Box>
                                <Box pt={1} style={{ marginLeft: 2 }}>
                                    <CustomizedCheckedLabel label='Có ngân sách' setChecked={setBuget} checked={buget}/>
                                </Box>
                                <Box pt={1} style={{ marginLeft: 2 }}>
                                    <CustomizedCheckedLabel label='Chức năng nhiệm vụ trọng tâm' setChecked={setTopicFocus} checked={topicFocus}/>
                                </Box>
                                <Box pt={1} style={{ marginLeft: 2 }}>
                                    <CustomizedCheckedLabel label='Dành cho hồ sơ mật' setChecked={setProfileSecurity} checked={profileSecurity}/>
                                </Box>
                            </Box>
                        }
                        {
                            valueTab === 1 && 
                            <>
                                <Box display='flex' justifyContent='flex-end' style={{ gap: 8 }} py={1}>
                                    <Box width={220}>
                                        <InputSearchComponent
                                            isNoLabel={true}
                                            name='contentSearchProperty'
                                            error=''
                                            control={control}
                                            title='Nhập nội dung tìm kiếm'
                                            placeholder='Nhập nội dung tìm kiếm'
                                            value={contentSearchProperty}
                                            setValue={setContentSearchProperty}
                                            handleSearch={handSearchProperty}
                                        />
                                    </Box>
                                    <ButtonCommon
                                        size='small'
                                        width={110}
                                        height={40}
                                        backgroundColor={'#669FCF'}
                                        onClick={handSearchProperty}
                                    >
                                        <span style={{ color: '#fff', fontWeight: 500 }}>Tìm kiếm</span>
                                    </ButtonCommon>
                                </Box>
                                <CustomizedTable columns={propertyColums}
                                    dataSource={dataSourceProperty}
                                    isHasCheckbox={true}
                                    selected={selectedProperty}
                                    setSelected={setSelectedProperty} 
                                    height='390px'
                                    checkboxCellStyle={{ padding: '8px 16px' }}
                                />
                                <CustomizePagination
                                    limit={limitProperty}
                                    setLimit={setLimitProperty}
                                    setPage={setPageProperty}
                                    page={pageProperty}
                                    total={totalProperty}
                                />
                            </>
                        }
                        {
                            valueTab === 2 && 
                            <>
                                <Box display='flex' justifyContent='flex-end' style={{ gap: 8 }} py={1}>
                                    <Box width={220}>
                                        <InputSearchComponent
                                            isNoLabel={true}
                                            name='contentSearchTypeWork'
                                            error=''
                                            control={control}
                                            title='Nhập nội dung tìm kiếm'
                                            placeholder='Nhập nội dung tìm kiếm'
                                            value={contentSearchTypeWork}
                                            setValue={setContentSearchTypeWork}
                                            handleSearch={handSearchTypeWork}
                                        />
                                    </Box>
                                    <ButtonCommon
                                        size='small'
                                        width={110}
                                        height={40}
                                        backgroundColor={'#669FCF'}
                                        onClick={handSearchTypeWork}
                                    >
                                        <span style={{ color: '#fff', fontWeight: 500 }}>Tìm kiếm</span>
                                    </ButtonCommon>
                                </Box>
                                <CustomizedTable columns={typeWorksColums}
                                    dataSource={dataSourceTypeWorPaging}
                                    isHasCheckbox={true}
                                    selected={selectedTypeWork}
                                    setSelected={setSelectedTypeWork} 
                                    height='390px'
                                    handleClickActionHover={handCheck} // Xử lý tích chọn select box hồ sơ, giao việc, dịch vụ nội bộ
                                    checkboxCellStyle={{ padding: '8px 16px' }}
                                />
                                <CustomizePagination
                                    limit={limitTypeWork}
                                    setLimit={setLimitTypeWork}
                                    setPage={setPageTypeWork}
                                    page={pageTypeWork}
                                    total={totalTypeWork}
                                />
                            </>
                        }
                        <Box display="flex" justifyContent="flex-end" padding={valueTab === 1 || valueTab === 2 ? ' 12px 12px 12px 12px' : ' 0 12px 12px 12px'}>
                            <ButtonContainer
                                onClick={() => setOpenCreate(false)}
                                styleTitle={{
                                    color: '#005FAF',
                                }}
                                style={{ backgroundColor: '#ffffff', width: 80, color: '#005FAF', fontWeight: 500, fontSize: '14px',height:36}}
                                title="Hủy bỏ"
                            />
                            <Button
                                style={{ backgroundColor: '#005FAF', width: 90, color: '#FFF', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36, borderRadius: 50}}
                                type="submit"
                                >Tạo mới
                            </Button>
                        </Box>
                    </>
                }
            </Box>
            </form>
        );
    };
    //
    const totalRecord = dataImport?.total_records;
    const totalRecordError = dataImport?.total_records;
    const legalRecord = dataImport?.legal_records;
    const illegalRecord = dataImport?.illegal_records;
    const descriptionError = dataImport?.reason;
    const isUploadFile = dataImport?.RESULT;
    const errorId = dataImport?.error_id

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }} mt={2} mb={2}>
                <Box>
                    <Grid container className={classes.container}>
                       <LoadingHelper openDialog={isLoadingExport} onCloseDialog={onCloseDialogExport}/>
                       <LoadingHelper openDialog={isLoading}/>
                       <ButtonBase
                            title='Tạo mới' 
                            onClick={onCreate}></ButtonBase>
                       <ButtonBase
                            title='Tải tệp mẫu' 
                            onClick={onClickDownload}></ButtonBase>
                        <ButtonBase
                            onClick={handleClickImport}
                            title='Nhập tệp'></ButtonBase>
                        <ButtonBase
                            title='Xuất tệp'
                            onClick={onClickExportExcel}></ButtonBase>
                        <ButtonBase
                            onClick={handlePopupOpenActive}
                            title='Mở hiệu lực'></ButtonBase>
                        <ButtonBase
                            onClick={handlePopupOpenUnActive}
                            title='Hết hiệu lực'></ButtonBase>
                        <DialogComponent
                        openDialog={open}
                        onCloseDialog={onCloseDialog}
                        dialogTitle="Import chức năng nhiệm vụ"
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
                                color: "#F64E60",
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
                        dialogTitle="Import chức năng nhiệm vụ"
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
                    </Grid>

                </Box>
                <CustomizedDialogs open={openCreate} setOpen={setOpenCreate} title='Tạo mới chức năng nhiệm vụ' content={<Content />} />
            </Box>
    )
}

export default ActionTopic;