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

    const handleChangeUser = (data) => {
        setUserId(data?.id || null)
        setValue('user_id', data || null)
    }
    const handleChangeAssignDepartment = (params) => {
        setDepartmentId(params?.id || null)
        setValue('assign_department', params || null)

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

    const checkStatusCommon = () => {
        const isSearch = statusCommon?.isGetSearch;
        const isGetDepartmentSuccess = statusCommon?.isGetDepartment;
        if (isSearch) {
            setIsSearching(false);
        }
        if (isGetDepartmentSuccess && !getValues().assign_department) {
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
            getDepartmentInfo();
            getUserData();
            // không set value cho department id với TH get all user 
            setValue('assign_department', '');
        }
        if (!openDialog) {
            setUserId(null)
            setValue('user_id', null)
            setDepartmentId(null)
            setValue('assign_department',null)
        }
    }, [openDialog]);
    const handleReassignWork = (data) => {
        ref.current.onVisible()
        setLoading(true);
        const { workReassign } = workActions;
        const payload = {
            login: userInfo.login,
            request_id: id
        };
        console.log('data reassign ==> ', data);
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
        if(userInfo && openDialog){
            setDepartmentId(userInfo?.department_id)
            setValue('assign_department', {
                id:userInfo?.department_id,
                value:userInfo?.department_id,
                label:userInfo?.code && userInfo?.department_name ? `[${userInfo?.code}]- [${userInfo?.department_name}]` : userInfo?.department_name,

            });
        }
    },[openDialog])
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