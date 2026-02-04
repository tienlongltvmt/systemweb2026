import React, { useEffect, useState, useRef, useMemo } from 'react';

import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import useStyles from './styles';
import {
    Box,
    Grid,
    LinearProgress,
    TextField,
    Typography,
    Collapse,
    Button, // <-- thêm Button
} from '@material-ui/core';
import BoxHeader from '@helpers/BoxHeader';
import PageComponent from '@helpers/PageComponent';
import ProcessTextInside from '@helpers/ProcessTextInside';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Input from '@material-ui/core/Input';
import ListTaskComponent from '../../../helpers/ListTask';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import ButtonSubmit from '@helpers/ButtonSubmit';
import UploadFileHelper from '@helpers/CommonDialog/UploadFileHelper';
import DatePickerHelper from '@helpers/CommonDialog/TextFieldDatePicker';
import { useForm } from 'react-hook-form';
import DatePickerCustom from '@helpers/DatePickerCustom';
import { TextFieldDefault, LoadingHelper } from '@helpers/index';
import * as Yup from 'yup';
import * as _ from 'lodash';
import {
    listDefaultImpact,
    listDefaultUrgency,
    listDefaultSecurity,
} from '@constants/defaultValue';
import {
    convertTimeUTCToLocalOld,
    getModelName,
    convertDateStringToLocal,
    convertObjectValue,
    convertDateStringLocalToISOUTC
} from '@constants/shared';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { connect, useSelector, useDispatch } from 'react-redux';
import Fields from './fieldArrays';
import { getUserInfoAruze, setTemplate } from '@commons/storage';
import * as searchActions from '@actions/search';
import { getTemplate } from '@commons/storage';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { convertProperty, toastFail } from '@commons/utils';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
} from '../../../constants/shared';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import Submit from './Submit';
import ListInfoWork from './ListInfoWork';
import GroupButton from '@helpers/GroupButton';
import * as commonActions from '@actions/common';
import * as themeActions from '@actions/theme';
import ViewFlowProcess from '@components/Jobs/Detail/DialogHandle/ViewFlowProcess';
import TopicTreeSelect from '@commons/share/TopicTreeSelect';
import { actionResetDeadline } from '@services/actions/config';
import { actionResetAssignUser } from '@services/actions/personnel';
import TextFieldUrgencyReason from '../NewCreateProFileComponent/TextFieldUrgencyReason';
import SelectUserAssignment from '@commons/share/SelectUserAssignment';
import SelectDepartmentAssignment from '@commons/share/SelectDepartmentAssignment';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectUserByDepartment from '@commons/share/SelectUserByDepartment';
import DepartmentSelectComponent from '@commons/share/DepartmentSelectComponent';
import moment from 'moment';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import FooterRequest from '@components/Jobs/FooterRequest';
import { useTranslation } from 'react-i18next';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import Divider from '@newCommon/Divider';
import icons from '@assets/icon';
import * as settingCommonAction from '@services/actions/settingCommon';
import { colors } from '@constants/colors';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import { getConfigInfoApi } from '@services/apis/config';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { commonApi } from '@services/apis/common';

const NewServiceComponent = (props) => {
    const {
        listService,
        handleChangeService,
        listTheme,
        listCategory,
        handleChangeTheme,
        handleChangeCategory,
        listAssignDepartment,
        handleChangeAssignDepartment,
        listUserAssign,
        handleChangeUrgency,
        dataItem,
        listImpactConfig,
        listUrgencyConfig,
        handleChangeFile,
        open,
        handleClose,
        dataSubTask,
        listAttribute,
        dataUserAssign,
        listDepartment,
        listDepartmentByServiceId,
        dataClone,
        isLoading,
        handleClickOpen,
        createSuccess,
        onClickSave,
        handleCloneWork,
        handleChangeAttribute,
        handleUnitCode,
        requireUnitCode,
        dataListUnitCode,
        handleFindUnitCode,
        fileUpload,
        serviceChangeServiceID,
    } = props;

    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const { id } = useParams();
    const dispatch = useDispatch();

    const statusWork = useSelector((state) => state.work.status);
    const statusCommon = useSelector((state) => state.common.status);
    const statusTheme = useSelector((state) => state.theme.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);
    const themes = useSelector((state) => state.theme.dataListTheme);
    const dataSearchTheme = useSelector((state) => state.theme.dataSearch) || [];
    const statusSearch = useSelector((state) => state.search.status);
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    const dataBasFromDate = useSelector((state) => state.config.dataBasFromDate);
    const statusConfig = useSelector((state) => state.config.status);
    const statusUnitCode = useSelector((state) => state.unitCode.status);
    const dataCommon = useSelector((state) => state.common.dataCommon);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);
    const statusPeronal = useSelector((state) => state.personnel.status);
    const performance_standard = useSelector((state) => state.config.performance_standard);
    const counter_unit = useSelector((state) => state.config.counter_unit);
    const sla_normal = useSelector((state) => state.config.sla_normal);
    const listTemplate = getTemplate('service_desk') || [];
    const dataOptions = _.isEmpty(listTemplate)
        ? []
        : listTemplate.map((temp) => ({
            id: temp.value,
            text: temp.label,
            icon: folderBoldIcon,
        }));

    // refs
    const userRef = useRef();
    const refDepartment = useRef();

    const userInfoAruze = getUserInfoAruze();

    // form
    const {
        formState: { errors },
        handleSubmit,
        control,
        watch,
        clearErrors,
        register,
        reset,
        getValues,
        setValue,
        setError,
        resetField,
        trigger,
    } = useForm({
        resolver: yupResolver(validate),
    });

    // local state
    const [errorElementId, setErrorElementId] = useState('');
    const [isProject, setIsProject] = useState(false);
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataPayload, setDataPayload] = useState(null);
    const [minDeadline, setMinDeadline] = useState(new Date());
    const [isDisabledDateAssign, setIsDisabledDateAssign] = useState(false);
    const [isUserChangeDeadline, setIsUserChangeDeadline] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = useState(false);
    const [searchKey, setSearchKey] = useState('');
    const [paramsSearch, setParamsSearch] = useState({
        login: getUserInfoAruze()?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'service_desk',
    });
    const [isUnitCode, setIsUnitCode] = useState(false);
    const [oldNameRequest, setOldNameRequest] = useState('');
    const [oldRequestTextValidate, setOldRequestTextValidate] = useState('');

    // Urgency/Impact UI state
    const [activeUrgency, setActiveUrgency] = useState('1'); // 1: Thường, 2: Khẩn cấp
    const [activeImpact, setActiveImpact] = useState('1'); // 1-3 theo defaultImpact

    const loadingWork = statusWork.isLoading;

    // converted options
    const listConvertUnitCode = dataListUnitCode ? convertDataList(dataListUnitCode, true) : [];
    const listConvertConfig = listService && convertDataList(listService, false);
    const listConvertCategory = listCategory && convertDataList(listCategory);

    const listConvertAssignDepartment =
        listAssignDepartment && convertDataList(listAssignDepartment, true);
    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? convertDataListDetail(listUserAssign, true)
        : [];

    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
        ? convertDataListDescription(listDepartmentByServiceId)
        : listConvertDepartment;

    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataListDetail(dataSearch, false)
            : listConvertConfig;

    const listConvertDataSearchTheme = statusTheme.isGetSearch ? dataSearchTheme : themes;

    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? convertDataList(dataSearch)
            : listConvertCategory;

    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;

    const listConvertDataSearchPersonnel =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserAssign;

    // handlers --------------------------------------------------------

    const closeDialog = () => {
        setVisibleDialog(false);
        setDataPayload(null);
        setTypeDialog('');
    };

    useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                if (paramsSearch.modelName === 'topic') {
                    const { getListSearchThemeGroupBy } = themeActions;
                    return dispatch(
                        getListSearchThemeGroupBy({
                            keyword: paramsSearch?.key_word,
                            service_ids: [parseInt(serviceChangeServiceID)],
                            limit: 100,
                            page: 1,
                            type_menu: 'service_desk',
                            check_config_request_rule: true,
                        })
                    );
                }
                return dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);

    const onChangeSearch = (params) => {
        if (
            !_.isEmpty(String(params.inputValue)) &&
            !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
        ) {
            setIsSearching(true);
            let filterSearch = {
                ...paramsSearch,
                modelName: getModelName(params.fieldName),
                key_word: _.trim(params?.inputValue),
            };
            setParamsSearch({ ...filterSearch });
            if (params.fieldName === 'type_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_service: Number(getValues('service_id').value),
                });
            }
            if (params.fieldName === 'category_id') {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_type: Number(getValues('type_id').value),
                });
            }
            if (params.fieldName === 'assign_department_id' && getValues('service_id')?.value) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_service: Number(getValues('service_id').value),
                });
            }
            if (params.fieldName === 'user_id' && getValues('assign_department_id')?.value) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_ad: Number(getValues('assign_department_id').value),
                });
            }
            setSearchKey(_.trim(String(params.inputValue)));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setSearchKey('');
            dispatch(searchActions.resetSearch());
            dispatch(commonActions.actionRestDataSearch());
            dispatch(themeActions.resetSearchThemeGroupBy());
        }
    };

    const handleChangeDeadline = (date) => {
        if (date) {
            if (moment(date) < moment(minDeadline)) {
                const min = moment(minDeadline).format('YYYY-MM-DD HH:mm');
                setMinDeadline(new Date(min));
            }
        }
        setIsUserChangeDeadline(true);
    };

    const onChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        setValue('date_assigned', '');
        handleChangeService(data);
        refDepartment.current?.handleGetData?.({ service_ids: data?.id });
        refDepartment.current?.resetPage?.();
    };

    const onChangeTheme = (data) => {
        setValue('category_id', '');
        setValue('date_assigned', '');
        handleChangeTheme(data);
    };

    const handleSaveTemplate = () => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };

    const handleClickAssignDepartment = (data) => {
        handleChangeAssignDepartment(data);
        userRef.current?.resetPage?.();
    };

    const handleOnChangeText = (fielName, content, contentLengt, editor) => {
        switch (fielName) {
            case 'name_request':
                setOldNameRequest(content);
                break;
            case 'request_text':
                setValue('request_text', editor?.getContent?.() ?? content);
                break;
            case 'request_text_validate':
                if (editor) {
                    setValue('request_text', editor.getContent());
                    const plainText = editor.getContent({ format: 'text' });
                    setValue('request_text_validate', plainText);
                    setOldRequestTextValidate(editor.getContent());
                }
                break;
            default:
                break;
        }
    };

    useEffect(() => {
        setValue('sla_normal', sla_normal ? `${sla_normal}h` : '');
        setValue('performance_standard', performance_standard ? `${performance_standard}h` : '');
    }, [sla_normal, performance_standard]);
    
    const handleClickUserId = (d) => {
        if (isProject) {
            const { data = {} } = d;
            if (
                data &&
                String(data?.department_id) !== String(getValues('assign_department_id')?.id)
            ) {
                setValue('assign_department_id', {
                    id: data.department_id,
                    value: data.department_id,
                    label: (
                        <>
                            <div>{data.department_name}</div>
                            {data.name_parent && (
                                <div style={{ color: '#a29d9d' }}>{data.name_parent}</div>
                            )}
                        </>
                    ),
                });
            }
        }
    };

    const searchOnApi = (params) => {
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            handleFindUnitCode(_.trim(params?.inputValue));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
        }
    };

    // Urgency & Impact handlers
    const handleUrgency = (item) => {
        setActiveUrgency(String(item?.value));
        setValue('default_urgency', item); // lưu object cho backend nếu cần
        setValue('isShowReasonUrgency', false);
        setValue('urgency_reason', '');
        if (item?.id === 2) {
            setValue('isShowReasonUrgency', true);
        }
    };

    const handleImpact = (item) => {
        setActiveImpact(String(item?.value));
        setValue('default_impact', item);
        setValue('isShowPasswordDocument', false);
        setValue('password_document', '');
        if (item?.id === 3) {
            setValue('isShowPasswordDocument', true);
        }
    };

    // effects ---------------------------------------------------------

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) {
            // Convert date_assigned từ UTC sang local trước khi reset
            const convertedDate = dataClone?.date_assigned
                ? convertDateStringToLocal(dataClone.date_assigned, 'DD/MM/YYYY HH:mm')
                : '';

            // Reset với date_assigned đã convert sang local
            const resetData = {
                ...dataClone,
                date_assigned: convertedDate
            };

            reset(resetData);

            setIsUserChangeDeadline(false);
            
            // Fix service_id và category_id để hiển thị đúng format [code] - name
            // Sử dụng setTimeout để đảm bảo list đã được tạo sau khi reset
            setTimeout(() => {
                // Fix service_id
                if (dataClone?.service_id?.id) {
                    const serviceList = listConvertDataSearchService?.length > 0 
                        ? listConvertDataSearchService 
                        : listConvertConfig;
                    if (serviceList?.length > 0) {
                        const foundService = serviceList.find(
                            (item) => item.id === dataClone.service_id.id || 
                                      item.value === dataClone.service_id.id
                        );
                        if (foundService) {
                            setValue('service_id', foundService);
                        }
                    }
                }
                
                // Fix category_id
                if (dataClone?.category_id?.id) {
                    const categoryList = listConvertDataSearchCategory?.length > 0 
                        ? listConvertDataSearchCategory 
                        : listConvertCategory;
                    if (categoryList?.length > 0) {
                        const foundCategory = categoryList.find(
                            (item) => item.id === dataClone.category_id.id || 
                                      item.value === dataClone.category_id.id
                        );
                        if (foundCategory) {
                            setValue('category_id', foundCategory);
                        }
                    }
                }
            }, 0);
            
            if (oldNameRequest && oldNameRequest.trim() !== '') {
                setValue('name_request', oldNameRequest);
            }
            if (oldRequestTextValidate && oldRequestTextValidate.trim() !== '') {
                setValue('request_text', oldRequestTextValidate);
                setValue('request_text_validate', oldRequestTextValidate);
            }
            // Set expect_work_result từ dataClone
            const expectWorkResult = dataClone?.expect_work_result || dataClone?.clone_request?.expect_work_result;
            if (expectWorkResult) {
                setValue('expect_work_result', expectWorkResult);
            }
            setValue('isUnitCode', requireUnitCode);

            // init urgency/impact from clone
            if (dataClone?.default_urgency?.value) {
                setActiveUrgency(String(dataClone.default_urgency.value));
            }
            if (dataClone?.default_impact?.value) {
                setActiveImpact(String(dataClone.default_impact.value));
            }

            if (dataClone?.default_urgency?.id === 2) {
                setValue('isShowReasonUrgency', true);
                setValue('urgency_reason', dataClone?.urgency_reason);
            }
        }
    }, [dataClone]);

    useEffect(() => {
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        // Nếu đang clone, giữ nguyên giá trị từ dataClone
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
        if (!_.isEmpty(listAssignDepartment)) {
            setValue('assign_department_id', listConvertAssignDepartment[0]);
            setValue('user_id', {
                id: dataUserAssign?.id,
                value: dataUserAssign?.id,
                label: dataUserAssign?.name,
            });
            handleChangeAssignDepartment(listConvertAssignDepartment[0]);
            clearErrors('assign_department_id');
            clearErrors('user_id');
        } else {
            setValue('assign_department_id', '');
            setValue('user_id', '');
            handleChangeAssignDepartment('');
            clearErrors('assign_department_id');
            clearErrors('user_id');
        }
    }, [listAssignDepartment, dataClone]);

    useEffect(() => {
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
        if (listUserAssign.length > 0) {
            const dataDetail = listUserAssign?.find((i) => i.is_admin === true);
            if (dataDetail) {
                setValue('user_id', {
                    id: dataDetail?.id,
                    label: dataDetail?.label || '',
                    value: dataDetail?.id,
                });
            }
        }
    }, [listUserAssign, dataClone]);

    useEffect(() => {
        if (!isLoading && createSuccess) {
            reset(dataItem);
        }
    }, [isLoading, createSuccess]);

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        const isSearchCode = statusUnitCode.isLoading;
        if (!isSearch || !isSearchCode) {
            setIsSearching(false);
        }
    }, [statusSearch, statusUnitCode]);

    useEffect(() => {
        setValue('attributes', listAttribute);
    }, [listAttribute]);

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline && dataDeadline) {
            const convertedDeadline = convertDateStringToLocal(dataDeadline, 'DD/MM/YYYY HH:mm:ss');
            setValue('date_assigned', convertedDeadline);
            setIsDisabledDateAssign(true);
            setIsUserChangeDeadline(false);
            setValue(
                'bas_from_date',
                convertDateStringToLocal(dataBasFromDate, 'DD/MM/YYYY HH:mm:ss')
            );
            clearErrors('date_assigned');
            dispatch(actionResetDeadline());
        }
        // Không xóa date_assigned nếu đang có dataClone
        if (!dataDeadline && _.isEmpty(dataClone?.name_request)) {
            setIsDisabledDateAssign(false);
            setValue('date_assigned', '');
            setIsUserChangeDeadline(false);
        }
    }, [statusConfig, dataDeadline]);

    useEffect(() => {
        if (
            !_.isEmpty(listConvertDataSearchCategory) &&
            listConvertDataSearchCategory.length === 1
        ) {
            if (
                String(listConvertDataSearchCategory[0].value) !==
                String(getValues('category_id')?.value)
            ) {
                setValue('category_id', listConvertDataSearchCategory[0]);
                handleChangeCategory(listConvertDataSearchCategory[0]);
            }
        }
    }, [listConvertDataSearchCategory]);

    const { ButtonOutLine, ButtonAccept } = GroupButton;
    const styleCustomOutline = {
        button: {
            padding: '10px 16px !important',
            border: 'none',
            outline: 'none',
            width: 120,
            height: 36,
            marginLeft: 0,
            background: '#F9D4CC',
            borderRadius: '10px',
        },
        title: {
            color: '#EB5757',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '20px',
        },
    };
    const styleCustom = {
        button: {
            padding: '10px 16px !important',
            border: 'none',
            outline: 'none',
            width: 120,
            height: 36,
            marginLeft: 0,
            background: '#007FFF',
            borderRadius: '10px',
        },
        title: {
            color: '#343434',
            fontWeight: 500,
            fontSize: 14,
            lineHeight: '20px',
        },
    };

    const handleCancelWork = () => {
        history.push(PATH_ROUTE.businessCompleted);
    };

    useEffect(() => {
        // Không refresh nếu đang có dataClone
        if (_.isEmpty(dataClone?.name_request)) {
            handleRefresh();
        }
    }, []);

    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (isCreateWork) {
            handleRefresh();
        }
    }, [statusWork]);

    const handleRefresh = () => {
        resetField('date_assigned');
        resetField('assign_department_id');
        resetField('user_id');
        resetField('name_request');
        resetField('request_text');
        reset(dataItem);
        setValue('isSaveTemplate', false);
        setIsUserChangeDeadline(false);
    };

    useEffect(() => {
        if (errors && Object.keys(errors)?.length > 0) {
            setCheckProcessWorkFlow(false);
            const firstErrorElementId = Object.keys(errors)[0];
            let elem = document.getElementById(firstErrorElementId);
            if (
                firstErrorElementId &&
                firstErrorElementId !== 'name_request' &&
                firstErrorElementId !== 'request_text' &&
                _.isEmpty(elem)
            ) {
                elem?.scrollIntoView();
            } else {
                setErrorElementId(firstErrorElementId);
            }
        }
    }, [errors]);

    useEffect(() => {
        const isSearch = statusCommon?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);

    useEffect(() => {
        const isSearchThemeService = statusTheme?.isLoading;
        if (!isSearchThemeService) {
            setIsSearching(false);
        }
    }, [statusTheme]);

    const onSubmit = async (values) => {
        // Validate date_assigned thủ công vì DatePickerHelper không register đúng
        const dateAssignedValue = getValues('date_assigned');

        if (!dateAssignedValue || dateAssignedValue.trim() === '') {
            setError('date_assigned', {
                type: 'manual',
                message: 'chon_deadline_yeu_cau'
            });
            const elem = document.getElementById('date_assigned');
            if (elem) {
                elem.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }

        // Giữ nguyên format DD/MM/YYYY HH:mm, backend sẽ xử lý
        values.date_assigned = dateAssignedValue;

        clearErrors('date_assigned');

        // If user manually changed deadline, validate holiday before submit
        // try {
        //     if (isUserChangeDeadline) {
        //         const deadlineLocal = getValues('date_assigned');
        //         if (deadlineLocal) {
        //             const deadlineUtc = convertDateStringLocalToISOUTC(deadlineLocal);
        //             const payload = {
        //                 data: {
        //                     login: userInfoAruze?.login,
        //                     params: { deadline_date: deadlineUtc },
        //                 },
        //                 key: 'request.request',
        //                 method: 'validate_deadline_date_holiday',
        //             };
        //             const res = await commonApi(payload);
        //             const result = res?.data?.result;
        //             if (result?.DATA?.error === true) {
        //                 toastFail(result?.DATA?.message_error);
        //                 return; // stop submitting create_request
        //             }
        //             // Defensive: if API signals general ERROR
        //             if (result?.RESULT === 'ERROR') {
        //                 toastFail(result?.MESSAGE || 'Deadline không hợp lệ');
        //                 return;
        //             }
        //         }
        //     }
        // } catch (e) {
        //     toastFail('Không kiểm tra được ngày nghỉ');
        //     return;
        // }

        if (values?.errorsFile?.length > 0) {
            setError('filesError', { type: 'manual', message: 'Vui lòng xóa file lỗi' });
            return;
        }
        if (checkProcessWorkFlow) {
            setTypeDialog('viewFlow');
            setVisibleDialog(true);
            setCheckProcessWorkFlow(false);
            setDataPayload(values);
            return;
        }
        onClickSave(values);
    };

    useEffect(() => {
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
        const { isGetDefaultAssign } = statusPeronal;
        if (isGetDefaultAssign && dataDefaultAssignUser && !getValues('user_id')) {
            const { user_id = false } = dataDefaultAssignUser;
            if (user_id) {
                setValue('user_id', convertObjectValue(user_id, true));
                clearErrors('user_id');
                dispatch(actionResetAssignUser());
            }
        }
    }, [statusPeronal, dataClone]);

    const userID = watch('user_id');
    const assignDepartmentId = watch('assign_department_id');
    const selectedYearPeriod = watch('yearPeriod');
    const selectedPlanPeriod = watch('planPeriod');
    const selectedReportPeriod = watch('reportPeriod');

    // useEffect để reset các field khi kỳ năm thay đổi
    useEffect(() => {
        setValue('planPeriod', null);
        setValue('reportPeriod', null);
    }, [selectedYearPeriod?.id, setValue]);

    // useEffect để reset kỳ báo cáo và KPI khi thay đổi kỳ kế hoạch
    useEffect(() => {
        setValue('reportPeriod', null);
        setValue('kpi_id', null);
    }, [selectedPlanPeriod?.id, setValue]);

    // useEffect để reset KPI khi thay đổi phòng ban hoặc người thực hiện
    useEffect(() => {
        setValue('kpi_id', null);
    }, [assignDepartmentId?.id, userID?.id, setValue]);

    // Build params cho Kỳ kế hoạch
    const buildPlanParams = useMemo(() => {
        const yearlyPeriodId = selectedYearPeriod?.value || selectedYearPeriod?.id;
        return (page, limit, search) => {
            if (!yearlyPeriodId) {
                return null;
            }
            return {
                yearly_period_id: yearlyPeriodId,
            };
        };
    }, [selectedYearPeriod?.value, selectedYearPeriod?.id]);

    // Build params cho Kỳ báo cáo
    const buildReportParams = useMemo(() => {
        const monthlyPeriodId = selectedPlanPeriod?.value || selectedPlanPeriod?.id;
        return (page, limit, search) => {
            if (!monthlyPeriodId) {
                return null;
            }
            return {
                monthly_period_id: monthlyPeriodId,
            };
        };
    }, [selectedPlanPeriod?.value, selectedPlanPeriod?.id]);

    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Công việc', path: PATH_ROUTE.dashboard },
                { label: 'Tạo mới dịch vụ nội bộ', path: PATH_ROUTE.createServices },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const onChangePassword = (name, val) => {
        setValue(name, val);
    };

    // render ----------------------------------------------------------
    return (
        <>
            <PageComponent
                showAll
                onClickSave={onSubmit}
                handleSubmit={handleSubmit}
                showFotter={false}
            >
                <LoadingHelper onCloseDialog={handleClose} openDialog={loadingWork || isLoading} />

                {typeDialog === 'viewFlow' ? (
                    <ViewFlowProcess
                        openDialog={visibleDialog}
                        closeDialog={closeDialog}
                        typeDialog={typeDialog}
                        dataPayload={dataPayload}
                    />
                ) : null}

                <Box className={classes.containerBox}>
                    {/* Header */}
                    <Grid item xs={12} className={classes.headerBox}>
                        <Box className={classes.headerBox1}>
                            <Box
                                style={{ display: 'flex', 'align-items': 'center', gap: '40px' }}
                            >
                                <Typography className={classes.heading} style={{ width: 'auto' }}>
                                    {t('Tạo mới dịch vụ nội bộ')}
                                </Typography>
                                <Box width='210px'>
                                  <BoxHeader
                                      eleType='linkPopOver'
                                      eleLeft={t('su_dung_bieu_mau')}
                                      noPaddingHorizontal
                                      dataOptions={dataOptions}
                                      onCLickLink={handleCloneWork} // todo clone
                                  />
                                </Box>
                            </Box>
                            {/* <Box style={{ width: "100%" }}>{eleRight}</Box> */}
                        </Box>
                    </Grid>

                    {/* Main Grid 2 columns */}
                    <Grid container spacing={3}>
                        {/* LEFT COLUMN */}
                        <Grid item xs={12} md={8}>
                            {/* Thông tin chung */}
                            <div
                                style={{
                                    padding: '16px 0px 16px 0',
                                    borderRadius: 10,
                                    marginBottom: 16,
                                    lineHeight: '24px',
                                }}
                            >
                                <CollapseTaskComponent
                                    title={t('thong_tin_chung')}
                                    defaultShow
                                    actionsRight
                                    newCmsFunc={true}
                                    marginBottomTitle={20}
                                >
                                    <Box className={`box-first ${classes.boxFirst}`}>
                                        <Grid
                                            container
                                            spacing={2}
                                            className={classes.listBoxFirst}
                                        >
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <SelectWithPagination
                                                        require
                                                        placeholder={t('chon_nhom_chuc_nang_nhiem_vu')}
                                                        label={t('nhom_chuc_nang')}
                                                        handleChange={onChangeService}
                                                        control={control}
                                                        name='service_id'
                                                        value={watch('service_id')}
                                                        error={_.get(errors, 'service_id', '')}
                                                        id='service_id'
                                                        styles={{
                                                            control: (base, state) => {
                                                                const hasError = Boolean(_.get(errors, 'service_id', ''));
                                                                return {
                                                                    ...base,
                                                                    marginTop: 12,
                                                                    borderRadius: 8,
                                                                    minHeight: 40,
                                                                    border: `1px solid ${hasError ? colors.redC1 : (state.isFocused ? '#B3CFE7' : '#e3e3e3')} !important`,
                                                                    '&:focus-within': {
                                                                        outline: 'none',
                                                                        boxShadow: 'none',
                                                                        border: `1px solid ${hasError ? colors.redC1 : '#B3CFE7'} !important`,
                                                                    },
                                                                };
                                                            },
                                                        }}
                                                        apiConfig={{
                                                            customApi: getConfigInfoApi,
                                                            transformData: (response) => {
                                                                const records = response?.data?.result?.info_request?.list_service || [];
                                                                return convertDataList(records);
                                                            },
                                                            buildParams: (page, limit, search) => ({
                                                                login: getUserInfoAruze()?.login,
                                                                limit,
                                                                page,
                                                                type_menu: 'service_desk',
                                                                config_type: 'service',
                                                                check_config_request_rule: true,
                                                                ...(search ? { key_word: search, keyword: search } : {}),
                                                            }),
                                                            errorMessage: 'Đã có lỗi khi lấy danh sách chức năng nhiệm vụ'
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <NewTopicTreeSelect
                                                        require
                                                        handleChange={onChangeTheme}
                                                        control={control}
                                                        readOnly={!getValues('service_id')?.value}
                                                        serviceId={watch('service_id')}
                                                        name='type_id'
                                                        id='type_id'
                                                        typeMenu='service_desk'
                                                        error={_.get(errors, 'type_id', '')}
                                                        textFieldStyle={{
                                                            marginTop: 12,
                                                            minHeight: 40,
                                                            height: 40,
                                                        }}
                                                        styleLabel={{fontWeight: 500}}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <SelectFieldDefault
                                                        require
                                                        name='category_id'
                                                        placeholder={t('chon_loai_cong_viec')}
                                                        label={t('loai_cong_viec')}
                                                        control={control}
                                                        handleChange={handleChangeCategory}
                                                        dataOption={listConvertDataSearchCategory}
                                                        error={_.get(errors, 'category_id', '')}
                                                        placeholderNoData='Không có dữ liệu'
                                                        id='category_id'
                                                        styles={{
                                                            control: (base, state) => {
                                                                const hasError = Boolean(_.get(errors, 'category_id', ''));
                                                                return {
                                                                    ...base,
                                                                    marginTop: 12,
                                                                    borderRadius: 8,
                                                                    minHeight: 40,
                                                                    border: `1px solid ${hasError ? colors.redC1 : (state.isFocused ? '#B3CFE7' : '#e3e3e3')} !important`,
                                                                    '&:focus-within': {
                                                                        outline: 'none',
                                                                        boxShadow: 'none',
                                                                        border: `1px solid ${hasError ? colors.redC1 : '#B3CFE7'} !important`,
                                                                    },
                                                                };
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>

                                    {/* Dynamic Attributes Fields - Right after row 1 */}
                                    {!_.isEmpty(watch('attributes')) && (
                                        <Box className='attributes-new-service'>
                                            <Grid container spacing={2}>
                                                <Fields
                                                    fieldsName='attributes'
                                                    handleChangeAttribute={handleChangeAttribute}
                                                    {...{ control, register, getValues, setValue, errors, reset }}
                                                />
                                            </Grid>
                                        </Box>
                                    )}

                                    {/* Assigns */}
                                    <Box>
                                        <Grid container spacing={2}>
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <SelectDepartmentAssignment
                                                        id='assign_department_id'
                                                        require
                                                        isNoLabel={false}
                                                        handleChange={handleClickAssignDepartment}
                                                        control={control}
                                                        label={t('don_vi_thuc_hien')}
                                                        placeholder={t('chon_don_vi_thuc_hien')}
                                                        name='assign_department_id'
                                                        errors={errors}
                                                        filter_conditions={{
                                                            service_ids: watch('service_id')?.id,
                                                            user_id: watch().user_id?.id,
                                                        }}
                                                        value={watch()?.assign_department_id}
                                                        ref={refDepartment}
                                                        setValue={setValue}
                                                        getValues={getValues}
                                                        clearErrors={clearErrors}
                                                        handleChangeAssignDepartment={
                                                            handleChangeAssignDepartment
                                                        }
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item md={4} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <SelectUserAssignment
                                                        id='user_id'
                                                        require
                                                        isNoLabel={false}
                                                        handleChange={handleClickUserId}
                                                        control={control}
                                                        label={t('nguoi_thuc_hien')}
                                                        placeholder={t('chon_nguoi_thuc_hien')}
                                                        name='user_id'
                                                        errors={errors}
                                                        value={userID ?? null}
                                                        filter_conditions={{
                                                            department_id: watch('assign_department_id')?.id,
                                                        }}
                                                        ref={userRef}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item md={4} xs={12} className={classes.gridDate}>
                                                <Box className={classes.boxMargin}>
                                                    <DatePickerHelper
                                                        id='date_assigned'
                                                        requireSignal
                                                        require
                                                        isShowIcon={true}
                                                        placeholder='dd/mm/yyyy HH:mm'
                                                        title={t('dead_line_yeu_cau')}
                                                        control={control}
                                                        name='date_assigned'
                                                        disabled={
                                                            !!watch('date_assigned') &&
                                                            isDisabledDateAssign
                                                        }
                                                        selectTimeStamp={true}
                                                        error={_.get(errors, 'date_assigned', '')}
                                                        minDate={minDeadline}
                                                        handleChangeDate={handleChangeDeadline}
                                                        value={watch('date_assigned')}
                                                        defaultValue={watch('date_assigned') || convertDateStringToLocal(dataClone?.date_assigned, 'DD/MM/YYYY HH:mm')}
                                                        textFieldStyle={{
                                                            minHeight: 40,
                                                            height: 40,
                                                            padding: '4px 0px 7px 15px',
                                                        }}
                                                        styleTitle={{
                                                            fontSize: 14,
                                                            fontWeight: 500,
                                                            color: '#151515',
                                                            marginBottom: 12
                                                        }}
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                        <Grid container spacing={2}>
                                            {
                                                (sla_normal && performance_standard > 0) ? (
                                                    <Grid item xs={12} md={4}>
                                                        <TextFieldDefault
                                                            title={'Định mức thời hạn'}
                                                            control={control}
                                                            name="sla_normal"
                                                            disabled
                                                            titleWrapperStyle={{
                                                                marginBottom: 9
                                                            }}
                                                        />
                                                    </Grid>
                                                ) : null
                                            }
                                            {
                                                (sla_normal && performance_standard > 0) ? (
                                                    <Grid item xs={12} md={4}>
                                                        <TextFieldDefault
                                                            title={'Đơn vị tính'}
                                                            control={control}
                                                            name="counter_unit"
                                                            disabled
                                                            titleWrapperStyle={{
                                                                marginBottom: 9
                                                            }}
                                                            textDefault={counter_unit?.name}
                                                        />
                                                    </Grid>
                                                ) : null
                                            }
                                            {
                                                (sla_normal && performance_standard > 0) ? (
                                                    <Grid item xs={12} md={4}>
                                                        <NumericInputField
                                                            title='Số lượng'
                                                            control={control}
                                                            require
                                                            type='number'
                                                            placeholder='Nhập số lượng'
                                                            // handleOnChange={budGetAdvance}
                                                            name='number_of_artifacts'
                                                            isInteger
                                                            decimalPlaces={0}
                                                            styleInput={{
                                                                marginTop: 10,
                                                                minHeight: 40,
                                                            }}
                                                            styleTitle={{
                                                                fontWeight: 600,
                                                            }}
                                                            defaultValue={1}
                                                            error={_.get(errors, 'number_of_artifacts', '')}
                                                        />
                                                    </Grid>
                                                ) : null
                                            }
                                            {
                                                (sla_normal && performance_standard > 0) ? (
                                                    <Grid item xs={12} md={4}>
                                                        <TextFieldDefault
                                                            title={'Định mức hiệu suất'}
                                                            control={control}
                                                            name="performance_standard"
                                                            disabled
                                                        />
                                                    </Grid>
                                                ) : null
                                            }
                                        </Grid>
                                    </Box>


                                    {/* Submit section (tiêu đề/tinyMCE...) */}
                                    {/* <Submit
                    control={control}
                    errors={errors}
                    onChangeSearch={onChangeSearch}
                    getValues={getValues}
                    setValue={setValue}
                    isDisabled={true}
                    id={id}
                    handleChangeUrgency={handleChangeUrgency}
                    dataClone={dataClone}
                  /> */}

                                    {/* {getValues().isShowReasonUrgency && (
                    <TextFieldUrgencyReason
                      name="urgency_reason"
                      control={control}
                      handleOnChange={() => {}}
                      textDefault={getValues().urgency_reason}
                      error={errors}
                    />
                  )} */}
                                </CollapseTaskComponent>
                            </div>

                            {/* Kế hoạch */}
                            <div
                                style={{
                                    padding: '16px 16px 16px 0',
                                    borderRadius: 10,
                                    marginBottom: 16,
                                    lineHeight: '24px',
                                }}
                            >
                                <CollapseTaskComponent
                                    title='Kế hoạch'
                                    defaultShow
                                    newCmsFunc={true}
                                    style={{marginBottom: '16px'}}
                                >
                                    <Box>
                                        <Grid container spacing={2}>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={watch('yearPeriod')?.id || 'no-year-selected'}
                                                    id='yearPeriod'
                                                    label='Kỳ năm'
                                                    placeholder='Chọn kỳ năm'
                                                    control={control}
                                                    handleChange={() => {
                                                        setValue('planPeriod', null);
                                                        setValue('reportPeriod', null);
                                                    }}
                                                    name='yearPeriod'
                                                    value={watch('yearPeriod')}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.yearly.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => ({
                                                            limit,
                                                            page,
                                                            filter_conditions: {
                                                                keyword: search || '',
                                                                get_past: false,
                                                            },
                                                        }),
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={selectedYearPeriod?.value || selectedYearPeriod?.id || 'no-year-selected'}
                                                    id='planPeriod'
                                                    label='Kỳ kế hoạch'
                                                    placeholder='Chọn kỳ kế hoạch'
                                                    control={control}
                                                    handleChange={() => {
                                                        setValue('reportPeriod', null);
                                                    }}
                                                    name='planPeriod'
                                                    value={watch('planPeriod')}
                                                    disabled={!selectedYearPeriod}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.monthly.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: buildPlanParams,
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ kế hoạch'
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={selectedPlanPeriod?.value || selectedPlanPeriod?.id || 'no-plan-selected'}
                                                    id='reportPeriod'
                                                    label='Kỳ báo cáo'
                                                    placeholder='Chọn kỳ báo cáo'
                                                    control={control}
                                                    handleChange={() => {}}
                                                    name='reportPeriod'
                                                    value={watch('reportPeriod')}
                                                    disabled={!selectedPlanPeriod}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'kpi.masterdata.report.period',
                                                        method: 'get_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.records || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.description || item.name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: buildReportParams,
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo'
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                        <Grid container spacing={2}>
                                            <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                                <SelectWithPagination
                                                    key={`${selectedPlanPeriod?.id || 'no-plan'}-${assignDepartmentId?.id || 'no-dept'}-${userID?.id || 'no-user'}`}
                                                    id='kpi_id'
                                                    label='Chỉ tiêu (KPI)'
                                                    placeholder='Chọn chỉ tiêu (KPI)'
                                                    control={control}
                                                    handleChange={() => {}}
                                                    name='kpi_id'
                                                    value={watch('kpi_id')}
                                                    disabled={!selectedPlanPeriod || !assignDepartmentId?.id || !userID?.id}
                                                    immediate={false}
                                                    styles={{
                                                        control: (base, state) => ({
                                                            ...base,
                                                            marginTop: 12,
                                                            borderRadius: 8,
                                                            minHeight: 40,
                                                            border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,
                                                        }),
                                                    }}
                                                    apiConfig={{
                                                        key: 'request.request',
                                                        method: 'get_request_kpi_list',
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA || [];
                                                            return records.map((item) => ({
                                                                id: item.id,
                                                                value: item.id,
                                                                label: item.kpi_name || '',
                                                                data: item,
                                                            }));
                                                        },
                                                        buildParams: (page, limit, search) => {
                                                            const monthlyPeriodId = selectedPlanPeriod?.value || selectedPlanPeriod?.id;
                                                            const departmentId = assignDepartmentId?.id || assignDepartmentId?.value;
                                                            const userId = userID?.id || userID?.value;
                                                            if (!monthlyPeriodId || !departmentId || !userId) {
                                                                return null;
                                                            }
                                                            const params = {
                                                                filter_conditions: {
                                                                    department_id: departmentId,
                                                                    monthly_period_id: monthlyPeriodId,
                                                                    user_id: userId,
                                                                },
                                                            };
                                                            return params;
                                                        },
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách chỉ tiêu KPI'
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </CollapseTaskComponent>
                            </div>

                            {/* Nội dung (files, editor…) */}
                            <div
                                style={{
                                    background: '#FFFFFF',
                                    borderRadius: 10,
                                    padding: '0 0px 16px 0',
                                    marginBottom: 16,
                                    paddingTop: 0,
                                }}
                            >
                                <ListInfoWork
                                    setErrorElementId={setErrorElementId}
                                    errorElementId={errorElementId}
                                    errors={errors}
                                    control={control}
                                    getValues={getValues}
                                    clearErrors={clearErrors}
                                    setError={setError}
                                    setValue={setValue}
                                    isDisabled={true}
                                    isSearching={isSearching}
                                    fileUpload={fileUpload}
                                    handleChangeFile={handleChangeFile}
                                    createSuccess={createSuccess}
                                    handleOnChangeText={handleOnChangeText}
                                />
                            </div>
                        </Grid>

                        {/* RIGHT COLUMN */}
                        <Grid item xs={12} md={4}>
                            <Grid className={classes.listGroup}>
                                <div className={classes.title}>{t('thong_tin_bo_sung')}</div>

                                {/* Urgency */}
                                {/* <Grid xs={12} className={classes.gridGroup} style={{ marginTop: 24 }}>
                  <Typography className={classes.title_1}>{t('muc_do_uu_tien')}</Typography>
                  <Box className={classes.group}>
                    {listDefaultUrgency?.length > 0 &&
                      listDefaultUrgency.map((item, index) => {
                        const active = String(item?.value) === String(activeUrgency);
                        const styleActive = active
                          ? { background: '#ffffff', color: '#005FAF', border: '1px solid #005FAF' }
                          : { background: '#ffffff', border: '1px solid #E3E3E3' };
                        return (
                          <Button
                            key={`urgency-${index}`}
                            variant="contained"
                            className={classes.Button}
                            style={styleActive}
                            onClick={() => handleUrgency(item)}
                          >
                            {item?.label && item.label.split('-')?.[1]?.trim() || item?.label}
                          </Button>
                        );
                      })}
                  </Box>

                  {getValues().isShowReasonUrgency && (
                    <TextFieldUrgencyReason
                      style={{ marginTop: 12 }}
                      name="urgency_reason"
                      control={control}
                      handleOnChange={() => {}}
                      textDefault={getValues().urgency_reason}
                      error={errors}
                    />
                  )}
                </Grid> */}

                                {/* Impact */}
                                {/* <Grid xs={12} className={classes.gridGroup} style={{ marginTop: 24 }}> */}
                                <Grid xs={12} className={classes.gridGroup}>
                                    <Typography className={classes.title_1}>
                                        {t('phan_loai_thong_tin')}
                                    </Typography>
                                    <Box className={classes.group}>
                                        {listDefaultImpact?.length > 0 &&
                                            listDefaultImpact.map((item, index) => {
                                                const active =
                                                    String(item?.value) === String(activeImpact);
                                                const styleActive = active
                                                    ? {
                                                        background: '#ffffff',
                                                        color: '#005FAF',
                                                        border: '1px solid #005FAF',
                                                    }
                                                    : {
                                                        background: '#ffffff',
                                                        border: '1px solid #E3E3E3',
                                                    };
                                                return (
                                                    <Button
                                                        key={`impact-${index}`}
                                                        variant='contained'
                                                        className={classes.Button}
                                                        style={styleActive}
                                                        onClick={() => handleImpact(item)}
                                                        startIcon={
                                                            active ? (
                                                                <img
                                                                    src={icons.iconAccept}
                                                                    alt=''
                                                                />
                                                            ) : null
                                                        }
                                                    >
                                                        {(item?.label &&
                                                            item.label.split('-')?.[1]?.trim()) ||
                                                            item?.label}
                                                    </Button>
                                                );
                                            })}
                                    </Box>

                                    {getValues().isShowPasswordDocument && (
                                        <TextFieldUrgencyReason
                                            style={{ marginTop: 12 }}
                                            control={control}
                                            handleOnChange={onChangePassword}
                                            textDefault={getValues().password_document}
                                            error={errors}
                                            title={t('mat_khau_mo_tai_lieu')}
                                            isRequire
                                            isShowMaxLength={false}
                                            maxLength={24}
                                            name='password_document'
                                            placeholder={t('nhap_mat_khau_mo_tai_lieu')}
                                            type='password'
                                        />
                                    )}
                                </Grid>

                                {/* Attributes moved to LEFT COLUMN - Thông tin chung section */}
                            </Grid>
                        </Grid>
                    </Grid>

                    {/* Footer */}
                    <FooterRequest
                        control={control}
                        isSaveTemplate={isSaveTemplate}
                        handleCancelWork={handleCancelWork}
                        handleSaveTemplate={handleSaveTemplate}
                    />
                </Box>
            </PageComponent>
        </>
    );
};

export default NewServiceComponent;
