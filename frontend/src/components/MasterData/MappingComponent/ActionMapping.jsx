import ErrorIcon from '@assets/icon/ErrorIcon.svg';
import SuccessIcon from '@assets/icon/SuccessIcon.svg';
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedCheckedLabel from "@commons/Checked/CustomizedCheckedLabel";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from "@commons/TextFieldDefault";
import { toastFail, toastSuccess } from '@commons/utils';
import ButtonBase from '@components/MasterData/ButtonBase';
import { convertDataList } from '@constants/shared';
import { UploadFileHelper } from '@helpers/';
import DialogComponent from '@helpers/DialogComponent';
import { LoadingHelper } from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, FormHelperText, Grid, Typography } from '@material-ui/core';
import Button from '@material-ui/core/Button';
import AddIcon from '@material-ui/icons/Add';
import RemoveIcon from '@material-ui/icons/Remove';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from 'yup';
import useStyles from './styles';

const validate = Yup.object().shape({
    topic: Yup.object()
    .typeError('Chọn chức năng nhiệm vụ')
    .required('Chọn chức năng nhiệm vụ'),
    typeWork: Yup.object()
    .typeError('Chọn loại công việc')
    .required('Chọn loại công việc'),
    unit: Yup.object()
    .typeError('Chọn đơn vị')
    .required('Chọn đơn vị'),
    code: Yup.object()
    .typeError('Chọn mã giao việc')
    .required('Chọn mã giao việc'),
    slaNormal: Yup.number()
    .typeError('Nhập SLA thường')
    .required('Nhập SLA thường'),
    slaUrgent: Yup.number()
    .typeError('Nhập SLA khẩn')
    .required('Nhập SLA khẩn'),
});

const ActionMapping = (props) => {
    const { onClickDownload, onClickExportExcel, isLoadingExport, onCloseDialogExport, handlePopupOpenActive, handlePopupOpenUnActive, onCloseDialog,
            handleChangeFile, submitFile, downloadErrorFile, isDisable, openImportSucess, open, handleClickImport, isLoading , dataImport, selected,
            setOpenEmployeeChange, setReloadCreate } = props;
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
            setValue,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [loading, setLoading] = useState(false);
        const [isSearching, setIsSearching] = useState(false);
        const [topic, setTopic] = useState('');
        const [valueTextSearchTopic,setValueTextSearchTopic] = useState('');
        const [topics, setTopics] = useState([]);
        const [topicOrigins, setTopicOrigins] = useState([]);
        const [typeWork, setTypeWork] = useState('');
        const [typeWorks, setTypeWorks] = useState([]);
        const [typeWorkOrigins, setTypeWorkOrigins] = useState([]);
        const [unit, setUnit] = useState('');
        const [valueTextSearchUnit,setValueTextSearchUnit] = useState('');
        const [units, setUnits] = useState([]);
        const [unitOrigins, setUnitOrigins] = useState([]);
        const [code, setCode] = useState('');
        const [codes, setCodes] = useState([]);
        const [codeOrigins, setCodeOrigins] = useState([]);
        const [slaNormal, setSLANormal] = useState('');
        const [slaUrgent, setSLAUrgent] = useState('');
        //attribute
        const [listPropertys, setListPropertys] = useState([]);
        const [attributeOrigins, setAttributeOrigins] = useState([]);  
        const [propertyNameOptions, setPropertyNameOptions] = useState([]);


        const [isAdmin, setIsAdmin] = useState(false);

        const fetData = () => {
            const topicParam = {
                login: userInfo.login,
                type_menu: 'cms',
                active: true,
                page: 1,
                limit: 100
            }
            const departmentParam = {
                login: userInfo.login,
                params: {
                    filter_conditions: {
                        keyword: valueTextSearchUnit
                    },
                    page: 1,
                    limit: 100
                }
            }
            setLoading(true)
            const topicRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParam);
            const departmentRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`, departmentParam);
            
            Promise.all([topicRequest, departmentRequest]).then(res => {
                if(res[0]?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res[0]?.data?.result?.DATA || [];
                    const convertData = convertDataList(data);
                    setTopics(convertData);
                    setTopicOrigins(convertData);
                }
                if(res[1]?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1]?.data?.result?.DATA?.records || [];
                    const convertData = convertDataList(data);
                    setUnits(convertData);
                    setUnitOrigins(convertData);
                }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }
        useEffect(() => {
            fetData()
        },[])

        const getAssignRuleCode = (value) => {
            setLoading(true)
            const codeParam = {
                login: userInfo.login,
                filter_condition: {
                    active: true,
                    department_id: value ? value.id : undefined
                },
                page: 1,
                limit: 100
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/assignment_rule_codes/list`, codeParam).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA || [];
                    const convertData = data.map(val => {
                        const code = {
                            id: val?.id,
                            value: val?.id,
                            label: `[${val?.code}] - ${val?.employee?.name}`
                        }
                        return code;
                    });
                    setCodes(convertData);
                    setCodeOrigins(convertData);
                }
            }).catch(err => console.log(err))
            .finally(() => {
                setLoading(false)
            })
        }

        const handleChangeDepartment = (value) => {
            if(value){
              getAssignRuleCode(value)
            }else{
                setCodeOrigins([]);
                setCodes([]);
                setCode('');
                setValue('code', '');
            }
        }

        useEffect(() => {
            if(topic) {
                const paramTypeWork = {
                    login: userInfo.login,
                    type_menu: 'cms',
                    filter_conditions: {
                        type_id: topic?.id
                    }
                }
                const paramAttribute = {
                    login: userInfo.login,
                    config_type: 'attribute',
                    request_type: 'cms',
                    type_id: topic?.id
                }
                const  typeWorkRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_category/list`, paramTypeWork);
                const  attributeRequest = axiosBodyToAPI('POST', `${API_END_POINT}/v2/get_attribute_by_request_type`, paramAttribute);
                Promise.all([typeWorkRequest, attributeRequest]).then(res => {
                    if(res[0]?.data?.result?.RESULT === 'SUCCESS') {
                        const data = res[0]?.data?.result?.DATA || [];
                        const convertData = convertDataList(data);
                        // setTypeWork(convertData[0]);
                        // setValue('typeWork', convertData[0]);
                        setTypeWorks(convertData);
                        setTypeWorkOrigins(convertData);
                    }
                    if(res[1]?.data?.result?.RESULT === 'SUCCESS') {
                        const data = res[1]?.data?.result?.attribute || [];
                        if(data?.length > 0) {
                            const atts = data.map(val => {
                                const attValues = val?.attribute_value;
                                let cvt = []
                                if(attValues?.length > 0) {
                                    cvt = attValues.map(att => {
                                        const item = {
                                            id: att?.attribute_value_id,
                                            value: att?.attribute_value_id,
                                            label: `[${att?.attribute_code}] - ${att?.attribute_value}`,
                                        }
                                        return item;
                                    })
                                }
                                const item = {
                                    id: val?.attribute_id,
                                    value: val?.attribute_id,
                                    label: `[${val?.attribute_code}] - ${val?.attribute}`,
                                    attValues: cvt
                                }
                                return item;
                            })
                            setAttributeOrigins(atts);
                            setPropertyNameOptions(atts);
                            // setPropertyNameOptions(atts.slice(1));
                            // const property = {propertyName: atts[0], propertyValue: atts[0]?.attValues?.length > 0 ? atts[0]?.attValues[0] : '', propertyValues: atts[0]?.attValues};
                            // const lst = [];
                            // lst.push(property);
                            // setListPropertys(lst);
                        }
                    }
                }).catch(err => console.log(err))
                .finally(() => {
                })
            }
        },[topic])

        const changePropertyName = (val,index) => {
            //
            //const property = {propertyName: val, propertyValue: val?.attValues?.length > 0 ? val?.attValues[0] : '', propertyValues: val?.attValues};
            const property = {propertyName: val, propertyValue: '', propertyValues: val?.attValues};
            listPropertys[index] = property;
            //đặt lại opions bỏ bớt đi cái nào đã chọn
            const arr = attributeOrigins.filter(val => listPropertys.findIndex(property => property?.propertyName?.id === val?.id) === -1);
            setPropertyNameOptions(arr);
            setListPropertys([...listPropertys])
        }

        const changePropertyValue = (val,index) => {
            const property = {...listPropertys[index], propertyValue: val};
            listPropertys[index] = property;
            setListPropertys([...listPropertys])
        }

        useEffect(() => {
            const timeOutId = setTimeout(() => {
                if(valueTextSearchTopic) setIsSearching(true);
                else setIsSearching(false);
                if (valueTextSearchTopic) {
                    const topicParam = {
                        keyword: valueTextSearchTopic,
                        login: userInfo.login,
                        type_menu: 'cms',
                        active: true,
                        page: 1,
                        limit: 100
                    }
                    axiosBodyToAPI('POST', `${API_END_POINT}/v2/request_types/list`, topicParam).then(res => {
                        if(res?.data?.result?.RESULT === 'SUCCESS') {
                            const data = res?.data?.result?.DATA || [];
                            const convertData = convertDataList(data);
                            setTopics(convertData);
                        }
                    }).catch(err => console.log(err))
                    .finally(() => {
                    })
                }
            }, 1000);
            return () => clearTimeout(timeOutId);
        }, [valueTextSearchTopic]);

        useEffect(() => {
            const timeOutId = setTimeout(() => {
                if(valueTextSearchUnit) setIsSearching(true);
                else setIsSearching(false);
                if (valueTextSearchUnit) {
                    const departmentParam = {
                        login: userInfo.login,
                        params: {
                            filter_conditions: {
                                keyword: valueTextSearchUnit
                            },
                            page: 1,
                            limit: 100
                        }
                    }
                    axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`, departmentParam).then(res => {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setUnits(convertData);
                    }).catch(err => console.log(err))
                    .finally(() => {
                    })
                }
            }, 1000);
            return () => clearTimeout(timeOutId);
        }, [valueTextSearchUnit]);

        const handleAction = () => {
            const param = {
                login: userInfo.login,
                params: {
                    values: {
                        type_id: topic?.id,
                        category_id: [typeWork?.id],
                        assignment_code_id: code?.id,
                        department_id: unit?.id,
                        sla_normal: +slaNormal,
                        sla_emergency: +slaUrgent,
                        attribute_ids: listPropertys.map(val => val?.propertyName?.id),
                        attribute_value_ids: listPropertys.flatMap(val =>
                            Array.isArray(val?.propertyValue)
                                ? val.propertyValue.map(v => v.id)
                                : []
                        ),
                        admin: isAdmin
                    }
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/generic.assign.policy.rule/create_assignment_rule`, param).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Tạo mới quy tắc giao việc thành công')
                    setOpenCreate(false);
                    setReloadCreate(true);
                }
                else {
                    toastFail(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Đã có lỗi xảy ra khi tạo mới quy tắc giao việc')
                }
            }).catch(err => {
                toastFail('Đã có lỗi xảy ra khi tạo mới quy tắc giao việc')
            })
            .finally(() => {
            })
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
            <Box height='370px' width='800px'>
                <Box height='335px' overflow='auto'>
                    <Box display='flex' alignItems='center' style={{ gap: 16 }} pt={1}>
                        <Box width={350}>
                            <SelectFieldSearch
                                require
                                name='topic'
                                error={_.get(errors, 'topic', '')}
                                control={control}
                                label='Chức năng nhiệm vụ'
                                placeholder='Chọn chức năng nhiệm vụ'
                                value={topic}
                                setValue={setTopic}
                                dataOption={isSearching ? topics : topicOrigins}
                                onChangeSearch={value => setValueTextSearchTopic(value?.inputValue || '')}
                            />
                        </Box>
                        <Box width={350}>
                            <SelectFieldSearch
                                require
                                name='typeWork'
                                error={_.get(errors, 'typeWork', '')}
                                control={control}
                                label='Loại công việc'
                                placeholder='Chọn loại công việc'
                                value={typeWork}
                                setValue={setTypeWork}
                                dataOption={isSearching ? typeWorks : typeWorkOrigins}
                            />
                        </Box>
                    </Box>
                    <Box display='flex' style={{ gap: 16 }} alignItems='center' pt={1}>
                        <Box width={350}>
                            <SelectFieldSearch
                                require
                                name='unit'
                                error={_.get(errors, 'unit', '')}
                                control={control}
                                label='Đơn vị'
                                placeholder='Chọn đơn vị'
                                value={unit}
                                setValue={setUnit}
                                dataOption={isSearching ? units : unitOrigins}
                                onChangeSearch={value => setValueTextSearchUnit(value?.inputValue || '')}
                                handleChange={handleChangeDepartment}
                            />
                        </Box>
                        <Box width={350}>
                            <SelectFieldSearch
                                require
                                name='code'
                                error={_.get(errors, 'code', '')}
                                control={control}
                                label='Mã giao việc'
                                placeholder='Chọn mã giao việc'
                                value={code}
                                setValue={setCode}
                                dataOption={isSearching ? codes : codeOrigins}
                            />
                        </Box>
                    </Box>
                    <Box display='flex' style={{ gap: 16 }} alignItems='center' pt={1}>
                        <Box width={350}>
                            <TextFieldDefault
                                type='number'
                                require
                                isNoLabel={false}
                                title="SLA thường"
                                placeholder="Nhập SLA thường"
                                control={control}
                                name="slaNormal"
                                error={_.get(errors, 'slaNormal', '')}
                                value={slaNormal}
                                setValue={setSLANormal}
                            />
                        </Box>
                        <Box width={350}>
                            <TextFieldDefault
                                type='number'
                                require
                                isNoLabel={false}
                                title="SLA khẩn"
                                placeholder="Nhập SLA khẩn"
                                control={control}
                                name="slaUrgent"
                                error={_.get(errors, 'slaUrgent', '')}
                                value={slaUrgent}
                                setValue={setSLAUrgent}
                            />
                        </Box>
                    </Box>

                    {
                        listPropertys?.length > 0 && 
                        listPropertys.map((property, index) => {
                            return(
                                <Box key={index} display='flex' style={{ gap: 16 }} alignItems='center' pt={1}>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            name={`propertyName${index}`}
                                            error=''
                                            control={control}
                                            label='Tên thuộc tính'
                                            placeholder='Chọn thuộc tính'
                                            value={property?.propertyName}
                                            setValue={val => changePropertyName(val, index)}
                                            dataOption={propertyNameOptions}
                                        />
                                    </Box>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            name={`propertyValue${index}`}
                                            error=''
                                            control={control}
                                            isMulti={true}
                                            label='Giá trị thuộc tính'
                                            placeholder='Chọn giá trị thuộc tính'
                                            value={property?.propertyValue}
                                            setValue={val => changePropertyValue(val, index)}
                                            dataOption={property?.propertyValues}
                                        />
                                    </Box>
                                    <Box pt={3} style={{ cursor: 'pointer' }} onClick={() => {
                                        const lst = [...listPropertys];
                                        lst.splice(index,1);
                                        const arr = attributeOrigins.filter(val => lst.findIndex(property => property?.propertyName?.id === val?.id) === -1);
                                        setPropertyNameOptions(arr);
                                        setListPropertys(lst);
                                    }}>
                                        <RemoveIcon />
                                    </Box>
                                </Box>
                            )
                        })
                    }
                    {
                        listPropertys?.length !== attributeOrigins?.length && 
                        <Box pt={1} display='flex' justifyItems='center' style={{ gap: 8, cursor: 'pointer' }} onClick={() => {
                            const property = {propertyName: '', propertyValue: '', propertyValues: []};
                            const lst = [...listPropertys];
                            lst.push(property);
                            setListPropertys(lst);
                        }}>
                            <AddIcon/>
                            <Typography>Thêm thuộc tính</Typography>
                        </Box>
                    }
                    <Box style={{ marginLeft: 2}}>
                        <CustomizedCheckedLabel label='Admin' setChecked={setIsAdmin} checked={isAdmin}/>
                    </Box>
                </Box>

                <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={() => setOpenCreate(false)}
                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px',height:36}}
                        title="Hủy bỏ"
                    />
                    <Button
                        style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36, borderRadius: 10}}
                        type="submit">Tạo mới
                    </Button>
                </Box>
            </Box>
            </form>
        );
    };
    //
    const totalRecord = dataImport?.total_records;
    const totalRecordError = dataImport?.total_records;
    const legalRecord = dataImport?.legal_records;
    const illegalRecord = dataImport?.illegal_records;
    const descriptionError = dataImport?.MESSAGE;
    const isUploadFile = dataImport?.RESULT;
    const errorId = dataImport?.error_id;

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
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
                            title='Import excel'></ButtonBase>
                        <ButtonBase
                            title='Export excel'
                            onClick={onClickExportExcel}></ButtonBase>
                        <ButtonBase
                            onClick={handlePopupOpenActive}
                            title='Mở hiệu lực'></ButtonBase>
                        <ButtonBase
                            onClick={handlePopupOpenUnActive}
                            title='Hết hiệu lực'></ButtonBase>
                        {selected?.length > 0 && 
                            <> 
                                <ButtonBase
                                title="Cập nhật nhân sự"
                                onClick={()=>setOpenEmployeeChange(true)}
                                />
                            </>
                        }
                        <DialogComponent
                        openDialog={open}
                        onCloseDialog={onCloseDialog}
                        dialogTitle="Import Quy tắc giao việc và SLA"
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
                        dialogTitle="Import Quy tắc giao việc và SLA"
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
                <CustomizedDialogs open={openCreate} setOpen={setOpenCreate} title='Tạo mới quy tắc giao việc' content={<Content />} />
            </Box>
    )
}

export default ActionMapping;