import React, { useEffect, useRef } from 'react'
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as workActions from '@actions/work';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch } from 'react-redux';
import * as _ from 'lodash'
import { getModelName } from '@constants/shared';
import { Typography } from '@material-ui/core';
import Checkbox from '@newCommon/Checkbox';
import { useTranslation } from 'react-i18next';

const ReassignDialogComponent = (props) => {
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, dataNew, setLoading, id } = props
    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        register,
        reset,
        methods,
        getValues,
        setValue,
        clearErrors,
        setError,
        resetField,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const {t} = useTranslation();
    const dispatch = useDispatch();
    const ref = useRef();
    const statusCommon = useSelector((state) => state.common.status);
    const statusSearch = useSelector((state) => state.search.status);

    const [departmentId, setDepartmentId] = React.useState(null);
    const [userId, setUserId] = React.useState(null);
    const [isChecked, setIsChecked] = React.useState(false);
    const [isFollow, setIsFollow] = React.useState(true);
    const [hasSetDefaults, setHasSetDefaults] = React.useState(false);
    const [isUserCleared, setIsUserCleared] = React.useState(false); // Track nếu user đã clear
    const userInfo = getUserInfoAruze();

    const serviceId = dataNew?.service_id?.id
    let paramsSearchDefault = {
        login: userInfo.login,
        modelName: false,
        key_word: '',
        limit: 100,
    };
    const [isSearching, setIsSearching] = React.useState(false);
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

    // Thiết lập giá trị mặc định từ thông tin task hiện tại
    useEffect(() => {
        if (dataNew && openDialog && !hasSetDefaults) {
            
            const defaultValues = {
                user_id: dataNew?.user_id ? {
                    id: dataNew.user_id.id,
                    value: dataNew.user_id.id,
                    label: dataNew.user_id.name
                } : null,
                assign_department: dataNew?.assign_department_id ? {
                    id: dataNew.assign_department_id.id,
                    value: dataNew.assign_department_id.id,
                    label: dataNew.assign_department_id.code
                        ? `[${dataNew.assign_department_id.code}] ${dataNew.assign_department_id.name}`
                        : dataNew.assign_department_id.name
                } : dataNew?.assign_department ? {
                    id: dataNew.assign_department.id,
                    value: dataNew.assign_department.id,
                    label: dataNew.assign_department.code
                        ? `[${dataNew.assign_department.code}] ${dataNew.assign_department.name}`
                        : dataNew.assign_department.name
                } : null
            };
            
            // Cập nhật control._defaultValues
            Object.keys(defaultValues).forEach(key => {
                if (defaultValues[key]) {
                    control._defaultValues[key] = defaultValues[key];
                }
            });
        }
    }, [dataNew, openDialog, hasSetDefaults]);

    const handleChangeUser = (data) => {
        console.log('data, ', data);
        // nếu chọn
        if(data?.id){
            setValue('user_id', data);
            setUserId(data?.id);
            setValue('assign_department', {
                id: data?.department_id,
                value: data?.department_id,
                label: data?.department_code ? `[${data.department_code}] ${data?.department_name}` : `${data?.department_name}`,
                description: '', 
            });
            setDepartmentId(data?.department_id);
        }else{
            setValue('user_id', null);
            setUserId(null);
            setValue('assign_department', null);
            setDepartmentId(null);
        }
    };

    const handleChangeAssignDepartment = (params) => {
        console.log('params111, ', params);
        
        if (params?.id) {
            setDepartmentId(params.id);
            setValue('assign_department', params);
            setIsUserCleared(false); // Reset flag khi chọn phòng ban mới
            setValue('user_id', null);
        } else {
            // User đã click X để clear
            setIsUserCleared(true);
            setDepartmentId(null);
            setValue('assign_department', null);
            setValue('user_id', null);
        }
    };
    const onChangeSearch = (params) => {
        if (!_.isEmpty(params?.inputValue)) {
            setIsSearching(true);
            let filterSearch = {
                ...paramsSearch,
                modelName: getModelName(params.fieldName),
                key_word: _.trim(params?.inputValue),
            };
            if (params.fieldName === 'user_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_ad: getValues('assign_department') ? Number(getValues('assign_department').value) : null,
                });
            }

            if (params.fieldName === 'assign_department') {
                setParamsSearch({
                    ...filterSearch,
                });
            }
            setSearchKey(_.trim(String(params.inputValue)));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setSearchKey('');
            dispatch(searchActions.resetSearch());
            dispatch(commonActions.actionRestDataSearch());
        }
    };

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);


    React.useEffect(() => {
        checkStatusCommon()
    }, [statusCommon,listDepartmentByServiceId]);
    const listDepartmentByServiceId = useSelector((state) => state.common.dataDepartment) || [];
    const listUserAssign = useSelector((state) => state.common.dataUser) || [];

    const checkStatusCommon = () => {
        const isSearch = statusCommon?.isGetSearch;
        const isGetDepartmentSuccess = statusCommon?.isGetDepartment;
        if (isSearch) {
            setIsSearching(false);
        }
        // Chỉ tự động chọn phòng ban mặc định nếu user chưa clear
        if (isGetDepartmentSuccess && !getValues().assign_department && !isUserCleared) {
            const defaultDepartment = Array.isArray(listDepartmentByServiceId) && listDepartmentByServiceId?.length > 0 ? listDepartmentByServiceId.find((i) => i.default === true) : null
            if (defaultDepartment) {
                setDepartmentId(defaultDepartment.id || null)
                setValue('assign_department', {
                    id: defaultDepartment.id,
                    label: defaultDepartment.name,
                    value: defaultDepartment.id,
                })
            }

        }
    }

    const getDepartmentInfo = (userId) => {
        const { actionGetDataDepartment } = commonActions
        const payload = {
            login: userInfo?.login,
            params: {
                limit: 100,
                page: 1,
                service_ids: serviceId ? [parseInt(serviceId)] : null,
                request_id: parseInt(dataNew?.id),
                user_id: parseInt(getValues()?.user_id?.id) ?? undefined,
                // get_all:isChecked
            }
        }
        dispatch(actionGetDataDepartment({ data: payload, key: 'request.request', method: 'get_department_for_assignment' }))
    };

    const getUserData = (id) => {
        const { actionGetDataUser } = commonActions
        const payload = {
            login: userInfo?.login,
            params: {
                limit: 100,
                page: 1,
                department_id: departmentId,
                request_id: parseInt(dataNew?.id),
                service_ids: serviceId ? [parseInt(serviceId)] : null,
                // get_all:isChecked

            }
        }
        dispatch(actionGetDataUser({ data: payload, key: 'request.request', method: 'get_user_for_assignment' }))
    }

    React.useEffect(() => {
        getUserData(departmentId)
    }, [departmentId,isChecked])

    React.useEffect(() => {
        getDepartmentInfo(userId)
    }, [userId,isChecked])

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                const { actionCommonSearchRequest } = commonActions
                const payload = {
                    login: userInfo?.login,
                    params: {
                        limit: 100,
                        page: 1,
                        name: paramsSearch.key_word
                    }
                }
                if (paramsSearch.modelName === 'department') {
                    payload.params = {
                        ...payload.params,
                        service_ids: serviceId ? [parseInt(serviceId)] : null,
                        request_id: parseInt(dataNew?.id),
                        user_id: +getValues()?.user_id?.id ?? undefined,// || +userInfo.uid,
                        // get_all:isChecked
                    }
                    dispatch(actionCommonSearchRequest({ data: payload, key: 'request.request', method: 'get_department_for_assignment' }))
                }
                if (paramsSearch.modelName === 'user') {
                    payload.params = {
                        ...payload.params,
                        department_id: parseInt(getValues()?.assign_department?.id),// || userInfo.department_id,
                        request_id: parseInt(dataNew?.id),
                        service_ids: serviceId ? [parseInt(serviceId)] : null,
                        // get_all:isChecked
                    }
                    dispatch(actionCommonSearchRequest({ data: payload, key: 'request.request', method: 'get_user_for_assignment' }))

                }
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);

    useEffect(() => {
        if (openDialog && typeDialog === 'action_reasign') {
            // Sử dụng thông tin từ task hiện tại thay vì userInfo
            if (dataNew?.user_id?.id) {
                getDepartmentInfo(dataNew.user_id.id);
            }
            if (dataNew?.assign_department_id?.id) {
                getUserData(dataNew.assign_department_id.id);
            }
        }
        if (!openDialog) {
            setUserId(null)
            setValue('user_id', null)
            setDepartmentId(null)
            setValue('assign_department',null)
            setHasSetDefaults(false)
            setIsUserCleared(false) // Reset flag khi đóng dialog
        }
    }, [openDialog, dataNew]);
    const handleReassignWork = (data) => {
        ref.current.onVisible()
        setLoading(true);
        const { workReassign } = workActions;
        const payload = {
            login: userInfo.login,
            request_id: id
        };
        if (data?.user_id && data?.assign_department) {
            dispatch(
                workReassign({
                    ...payload,
                    user_id: parseInt(data?.user_id?.value),
                    assign_department: parseInt(data?.assign_department.value),
                    comment: data?.reason,
                    add_follower:isFollow
                })
            );
        }
    };
    const checkBoxDepartment = () => {
        return <div className={classes.divCheckbox}> 
         {/* <Checkbox
        color="primary"
        inputProps={{ 'aria-label': 'secondary checkbox' }}
        onChange={handleChangeCheckBox}
        checked={isChecked}
        />
        <Typography>Tất cả phòng ban</Typography> */}
        <></>
        </div>
    }

    const handleChangeCheckBox = (event) => {
        setIsChecked(event.target.checked);
    }
    useEffect(() => {
        if (openDialog && dataNew && !hasSetDefaults) {
            
            // Thiết lập phòng ban mặc định từ phòng ban thực hiện hiện tại của task
            if (dataNew?.assign_department_id) {
                setDepartmentId(dataNew.assign_department_id.id);
                setValue('assign_department', {
                    id: dataNew.assign_department_id.id,
                    value: dataNew.assign_department_id.id,
                    label: dataNew.assign_department_id.code
                        ? `[${dataNew.assign_department_id.code}] ${dataNew.assign_department_id.name}`
                        : dataNew.assign_department_id.name,
                });
            } else if (dataNew?.assign_department) {
                setDepartmentId(dataNew.assign_department.id);
                setValue('assign_department', {
                    id: dataNew.assign_department.id,
                    value: dataNew.assign_department.id,
                    label: dataNew.assign_department.code
                        ? `[${dataNew.assign_department.code}] ${dataNew.assign_department.name}`
                        : dataNew.assign_department.name,
                });
            }

            // Thiết lập người nhận việc mặc định từ người thực hiện hiện tại của task
            if (dataNew?.user_id) {
                setUserId(dataNew.user_id.id);
                setValue('user_id', {
                    id: dataNew.user_id.id,
                    value: dataNew.user_id.id,
                    label: dataNew.user_id.name,
                });
            }
            
            setHasSetDefaults(true);
        }
    }, [openDialog, dataNew, hasSetDefaults]);

    const handleChangeFollow = (event) => {
        setIsFollow(event.target.checked)
    }
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title={t('phan_cong_lai')}
            handleAction={handleReassignWork}
            showUpload={false}
            ref={ref}
            {
            ...{
                handleSubmit,
                reset,
                getValues,
                setValue,
                clearErrors,
            }
            }
        >
            <ItemForm
                openDialog={openDialog}
                type={typeDialog}
                {...{
                    control,
                    register,
                    getValues,
                    setValue,
                    errors,
                    reset,
                }}
                onChangeSearch={onChangeSearch}
                isSearching={isSearching}
                handleChangeUser={handleChangeUser}
                handleChangeAssignDepartment={handleChangeAssignDepartment}
                checkBoxDepartment={checkBoxDepartment}
                isTextArea
                placeholder='Nhập lý do'
            />
            <div 
                className={classes.divCheckboxFollow} 
                style={{justifyContent:'flex-start',marginTop:8,display:'flex',alignItems:'center'}}
            >
                <Checkbox checked={isFollow} onChange={handleChangeFollow} />
                <Typography style={{ fontSize:16, fontWeight:400, color: '#151515' }}>{t('theo_doi_cong_viec')}</Typography>
            </div>
        </DialogActionComponent>
    )
}


export default ReassignDialogComponent