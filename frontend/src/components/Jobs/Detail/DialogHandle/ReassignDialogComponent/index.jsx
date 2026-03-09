import React, { use, useEffect, useRef } from 'react';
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
import * as _ from 'lodash';
import { getModelName } from '@constants/shared';
import { Typography } from '@material-ui/core';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import Checkbox from '@newCommon/Checkbox';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router-dom';

const ReassignDialogComponent = (props) => {
    const classes = useStyles();
    const { typeDialog, openDialog, closeDialog, dataNew, id } = props;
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
    const { t } = useTranslation();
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
    const history = useHistory();

    const serviceId = dataNew?.service_id?.id;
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

    const listDepartmentByServiceId = useSelector((state) => state.common.dataDepartment) || [];
    const listUserAssign = useSelector((state) => state.common.dataUser) || [];
    const dataSearch = useSelector((state) => state.common.dataSearch);

    const handleChangeUser = (data) => {
        if(data?.id){
            const newDepartment = {
                id: data?.department_id,
                value: data?.department_id,
                label: data?.department_code ? `[${data.department_code}] ${data?.department_name}` : `${data?.department_name}`,
                description: '', 
            };
            setValue('user_id', data);
            setUserId(data?.id);
            setValue('assign_department', newDepartment);
            setDepartmentId(data?.department_id);
        }else{
            setIsUserCleared(true);
            setValue('user_id', null);
            setUserId(null);
            setSearchKey('');
        }
    };

    const handleChangeAssignDepartment = (params) => {
        if (params?.id) {
            // setUserId(null);
            // setValue('user_id', null);
            setDepartmentId(params.id);
            setValue('assign_department', params);
            // getUserData(params.id);
            setIsUserCleared(false); // Reset flag khi chọn phòng ban mới
        } else {
            // User đã click X để clear
            setIsUserCleared(true);
            setDepartmentId(null);
            setValue('assign_department', null);
            setUserId(null);
            setValue('user_id', null);
            // getDepartmentInfo(null);
            // getUserData(null);
            setSearchKey('');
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
                    filter_domain_ad: getValues('assign_department')
                        ? Number(getValues('assign_department').value)
                        : null,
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
        checkStatusCommon();
    }, [statusCommon, listDepartmentByServiceId]);

    const checkStatusCommon = () => {
        const isSearch = statusCommon?.isGetSearch;
        const isGetDepartmentSuccess = statusCommon?.isGetDepartment;
        if (isSearch) {
            setIsSearching(false);
        }
        
        // Tự động chọn phòng ban có default: true nếu user chưa clear
        if (isGetDepartmentSuccess && !isUserCleared) {
            const defaultDepartment =
                Array.isArray(listDepartmentByServiceId) && listDepartmentByServiceId?.length > 0
                    ? listDepartmentByServiceId.find((i) => i.default === true)
                    : null;
            
            const currentDepartment = getValues().assign_department;
            
            // Nếu có default department VÀ (chưa có department hiện tại HOẶC department hiện tại khác với default)
            if (defaultDepartment && (!currentDepartment || currentDepartment.id !== defaultDepartment.id)) {
                const departmentValue = {
                    id: defaultDepartment.id,
                    value: defaultDepartment.id,
                    label: defaultDepartment.code
                        ? `[${defaultDepartment.code}] ${defaultDepartment.name}`
                        : defaultDepartment.name,
                };
                
                setDepartmentId(defaultDepartment.id || null);
                setValue('assign_department', departmentValue);
            }
        }
    };

    const getDepartmentInfo = (userId) => {
        const { actionGetDataDepartment } = commonActions;
        const payload = {
            login: userInfo?.login,
            params: {
                limit: 100,
                page: 1,
                service_ids: serviceId ? [parseInt(serviceId)] : null,
                request_id: parseInt(dataNew?.id),
                ...(userId && { user_id: parseInt(userId) }),
            },
        };
        dispatch(
            actionGetDataDepartment({
                data: payload,
                key: 'request.request',
                method: 'get_department_for_assignment',
            })
        );
    };

    useEffect(() => {
        // Tự động chọn phòng ban có default: true nếu user chưa clear
        if (listDepartmentByServiceId?.length > 0 && userId && !isUserCleared) {
            // Tìm phòng ban có default: true
            const defaultDepartment = listDepartmentByServiceId.find((dept) => dept.default === true);
            const currentDepartment = getValues()?.assign_department;
            // Nếu có default department VÀ (chưa có department hiện tại HOẶC department hiện tại khác với default)
            if (defaultDepartment && (!currentDepartment || currentDepartment.id !== defaultDepartment.id)) {
                const selectedDepartment = {
                    id: defaultDepartment.id,
                    value: defaultDepartment.id,
                    label: defaultDepartment.code
                        ? `[${defaultDepartment.code}] ${defaultDepartment.name}`
                        : defaultDepartment.name,
                };
                setDepartmentId(defaultDepartment.id);
                setValue('assign_department', selectedDepartment);
            } else if (!defaultDepartment && !currentDepartment) {
                // Nếu không có default department, chọn department đầu tiên
                const firstDepartment = listDepartmentByServiceId[0];
                const selectedDepartment = {
                    id: firstDepartment.id,
                    value: firstDepartment.id,
                    label: firstDepartment.code
                        ? `[${firstDepartment.code}] ${firstDepartment.name}`
                        : firstDepartment.name,
                };
                setDepartmentId(firstDepartment.id);
                setValue('assign_department', selectedDepartment);
            }
        }
    }, [listDepartmentByServiceId, userId]);

    const getUserData = (departmentId) => {
        const { actionGetDataUser } = commonActions;
        const payload = {
            login: userInfo?.login,
            params: {
                limit: 100,
                page: 1,
                request_id: parseInt(dataNew?.id),
                service_ids: serviceId ? [parseInt(serviceId)] : null,
                ...(departmentId && { department_id: departmentId }),
            },
        };
        dispatch(
            actionGetDataUser({
                data: payload,
                key: 'request.request',
                method: 'get_user_for_assignment',
            })
        );
    };

    // React.useEffect(() => {
    //     if (departmentId) {
    //         getUserData(departmentId);
    //     }
    // }, [departmentId]);

    // useEffect(() => {
    //     if (!userId) {
    //         setDepartmentId(null);
    //     }
    // }, [userId]);

    // React.useEffect(() => {
    //     getDepartmentInfo(userId);
    // }, [userId, isChecked]);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                const { actionCommonSearchRequest } = commonActions;
                const payload = {
                    login: userInfo?.login,
                    params: {
                        limit: 100,
                        page: 1,
                        name: paramsSearch.key_word,
                    },
                };
                if (paramsSearch.modelName === 'department') {
                    payload.params = {
                        ...payload.params,
                        service_ids: serviceId ? [parseInt(serviceId)] : null,
                        request_id: parseInt(dataNew?.id),
                        ...(getValues()?.user_id?.id && {
                            user_id: +getValues()?.user_id?.id,
                        }),
                    };
                    dispatch(
                        actionCommonSearchRequest({
                            data: payload,
                            key: 'request.request',
                            method: 'get_department_for_assignment',
                        })
                    );
                }
                if (paramsSearch.modelName === 'user') {
                    payload.params = {
                        ...payload.params,
                        request_id: parseInt(dataNew?.id),
                        service_ids: serviceId ? [parseInt(serviceId)] : null,
                        ...(getValues()?.assign_department?.id && {
                            department_id: parseInt(getValues()?.assign_department?.id),
                        }),
                    };
                    dispatch(
                        actionCommonSearchRequest({
                            data: payload,
                            key: 'request.request',
                            method: 'get_user_for_assignment',
                        })
                    );
                }
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey, paramsSearch.modelName]);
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

    useEffect(() => {
        if (openDialog && typeDialog === 'action_reassign') {
            getDepartmentInfo(dataNew?.user_id?.id);
        }
        if (!openDialog) {
            setUserId(null);
            setValue('user_id', null);
            setDepartmentId(null);
            setValue('assign_department', null);
            setHasSetDefaults(false);
            setIsUserCleared(false);
        }
    }, [openDialog, dataNew]);
    const handleReassignWork = (data) => {
        const { workReassign } = workActions;
        const payload = {
            login: userInfo.login,
            request_id: id,
        };
        if (data?.user_id && data?.assign_department) {
            dispatch(
                workReassign({
                    ...payload,
                    user_id: parseInt(data?.user_id?.value),
                    assign_department: parseInt(data?.assign_department.value),
                    comment: data?.reason,
                    add_follower: isFollow,
                    callback: isFollow ? undefined : ()=> history.push({ pathname: PATH_ROUTE.businessCompleted })
                })
            );
            ref.current.onVisible();
        }
    };

    const statusWork = useSelector((state) => state.work.status);

    // useEffect(() => {
    //     if (statusWork.isWorkReassign) {
    //         closeDialog(true)
    //     }
    // }, [statusWork])

    const checkBoxDepartment = () => {
        return (
            <div className={classes.divCheckbox}>
                {/* <Checkbox
        color="primary"
        inputProps={{ 'aria-label': 'secondary checkbox' }}
        onChange={handleChangeCheckBox}
        checked={isChecked}
        />
        <Typography>Tất cả phòng ban</Typography> */}
            </div>
        );
    };

    const handleChangeCheckBox = (event) => {
        setIsChecked(event.target.checked);
    };

    const handleChangeFollow = (event) => {
        setIsFollow(event.target.checked);
    };

    React.useEffect(() => {
        if (getValues()?.assign_department?.id && getValues()?.user_id?.id) return;
        setSearchKey('');
    }, [getValues()?.assign_department?.id, getValues()?.user_id?.id]);
    // Xác định title: Nếu ở trạng thái "Chờ tiếp nhận" (started) và không có user_id thì hiển thị "Phân công"
    const dialogTitle = dataNew?.state?.code === 'started' && !dataNew?.user_id?.id
        ? 'Phân công' 
        : 'Phân công lại';
    
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title={dialogTitle}
            handleAction={handleReassignWork}
            showUpload={false}
            ref={ref}
            {...{
                handleSubmit,
                reset,
                getValues,
                setValue,
                clearErrors,
            }}
        >
            <ItemForm
                openDialog={openDialog}
                type={typeDialog}
                {...{
                    control,
                    register,
                    watch,
                    getValues,
                    setValue,
                    errors,
                    reset,
                    searchKey,
                }}
                serviceId={serviceId}
                onChangeSearch={onChangeSearch}
                handleChangeUser={handleChangeUser}
                handleChangeAssignDepartment={handleChangeAssignDepartment}
                checkBoxDepartment={checkBoxDepartment}
                isTextArea
                placeholder='Nhập lý do'
                isUserCleared={isUserCleared}
                dataNew={dataNew}
            />
            <div
                className={classes.divCheckbox}
                style={{
                    justifyContent: 'flex-start',
                    marginTop: 8,
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                 <Checkbox checked={isFollow} onChange={handleChangeFollow} />
                <Typography style={{ fontSize:16, fontWeight:400, color: '#151515' }}>{t('theo_doi_cong_viec')}</Typography>
            </div>
        </DialogActionComponent>
    );
};

export default ReassignDialogComponent;
