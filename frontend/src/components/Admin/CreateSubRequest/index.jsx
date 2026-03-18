import * as commonActions from '@actions/common';
import * as departmentAction from '@actions/department';
import * as searchActions from '@actions/search';
import * as themeActions from '@actions/theme';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import SelectDepartmentAssignment from '@commons/share/SelectDepartmentAssignment';
import SelectUserAssignment from '@commons/share/SelectUserAssignment';
import TopicTreeSelect from '@commons/share/TopicTreeSelect';
import { getTemplate, getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import ViewFlowProcess from '@components/Jobs/Detail/DialogHandle/ViewFlowProcess';
import FooterRequest from '@components/Jobs/FooterRequest';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal, getModelName } from '@constants/shared';
import BoxHeader from '@helpers/BoxHeader';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import GroupButton from '@helpers/GroupButton';
import { DatePickerHelper, LoadingHelper, SelectFieldDefault, TextFieldDefault } from '@helpers/index';
import ListTaskComponent from '@helpers/ListTask';
import PageComponent from '@helpers/PageComponent';
import { useGetSUser } from '@hook/useGetSUser';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Collapse, Divider, Grid, Typography } from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import { searchApi } from '@services/apis/search';
import * as _ from 'lodash';
import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router';
import { useMemo } from 'react';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
} from '../../../constants/shared';
import TextFieldUrgencyReason from '../NewCreateProFileComponent/TextFieldUrgencyReason';
import Fields from './fieldArrays';
import ListInfoWork from './ListInfoWork';
import useStyles from './styles';
import Submit from './Submit';
import validate from './validate';
import * as settingCommonAction from '@services/actions/settingCommon';
import icons from '@assets/icon';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import { getListDepartmentApi, userDepartment2Api } from '@services/apis/department';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getConfigInfoApi } from '@services/apis/config';

const listDefaultImpact = [
    {
        id: 1,
        value: '1',
        label: 'Mức độ quan trọng - Thông thường',
    },
    {
        id: 2,
        value: '2',
        label: 'Mức độ quan trọng - Quan trọng',
    },
    {
        id: 3,
        value: '3',
        label: 'Mức độ quan trọng - Rất quan trọng',
    },
];

const CreateSubRequestComponent = (props) => {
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
        listProject,
        handleChangeProject,
        listImpactConfig,
        listUrgencyConfig,
        handleChangeFile,
        handleChangeAssignWork,
        checkedAssignWork,
        handleChangePartnerDepartment,
        listUserDepartment,
        handleChangeUrgency,
        dataSubTask,
        dataListReason,
        isEmergency,
        dataItem,
        createSuccess,
        listDepartment,
        dataUserAssign,
        typeMenu,
        isLoading,
        listDepartmentByServiceId,
        dataClone,
        handleCloneWork,
        listAttribute,
        handleChangeAttribute,
        handleUnitCode,
        requireUnitCode,
        dataListUnitCode,
        handleFindUnitCode,
        handleDateCreate,
        fileUpload,
        shouldUpdateDepartment,
        setShouldUpdateDepartment,
        handleGetDeadLine,
        categoryId,
    } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();
    const dispatch = useDispatch();
    const { state } = location;
    const statusCommon = useSelector((state) => state.common.status);
    const statusWork = useSelector((state) => state.work.status);
    const statusTask = useSelector((state) => state.task.status);
    const statusUnitCode = useSelector((state) => state.unitCode.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    // fix bug bas from date;
    const dataBasFromDate = useSelector((state) => state.config.dataBasFromDate);
    const statusConfig = useSelector((state) => state.config.status);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);
    const statusPeronal = useSelector((state) => state.personnel.status);
    const dataCloneWork = useSelector((state) => state?.work?.dataCloneWork);
    const performance_standard = useSelector((state) => state.config.performance_standard);
    const counter_unit = useSelector((state) => state.config.counter_unit);
    const sla_normal = useSelector((state) => state.config.sla_normal);
    const assignment_rule_config_id = useSelector((state) => state.config.assignment_rule_config_id);
    const [isPlanned, setIsPlanned] = React.useState(false);
    const [maxDateCreate, setMaxDateCreate] = React.useState('');
    const [minDeadline, setMinDeadline] = React.useState(new Date());
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);
    const [dataAllDepartment, setDataAllDepartment] = useState([]);
    const [dataDefaultAllDepartment, setDefaultDataAllDepartment] = useState([]);

    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataPayload, setDataPayload] = useState(null);
    const [activeImpact, setActiveImpact] = useState('1');

    const { isGetDefaultAssign } = statusPeronal;

    const { onClickSave, open, handleClose, handleClickOpen } = props;

    const listConvertUnitCode = dataListUnitCode ? convertDataList(dataListUnitCode, true) : [];
    const listConvertConfig = listService && convertDataList(listService, false);
    const listConvertTheme = listTheme && convertDataList(listTheme);
    const listConvertCategory = listCategory && convertDataList(listCategory);

    const listConvertAssignDepartment =
        listAssignDepartment && convertDataList(listAssignDepartment, true); // get asssign department info

    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? convertDataListDetail(listUserAssign, true)
        : [];
    // search nguoi thuc hien
    const listConvertDataSearchPersonnel =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserAssign;

    const listConvertProject = listProject && convertDataList(listProject, true);

    //nguoi chu tri
    const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
        ? convertDataListDetail(listUserDepartment, true)
        : [];

    // search nguoi chu tri
    const listConvertDataSearchPersonnelSUser =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserDepartment;
    const listConvertReason = dataListReason && convertDataList(dataListReason, true);

    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
        ? convertDataListDescription(listDepartmentByServiceId)
        : listConvertDepartment;
    // nhóm chức năng nhiệm vụ options
    const dataListTheme = useSelector((state) => state.theme.dataListTheme);
    const statusTheme = useSelector((state) => state.theme.status);
    const dataSearchTheme = useSelector((state) => state.theme.dataSearch) || [];
    const listConvertDataSearchTheme = statusTheme?.isGetSearch ? dataSearchTheme : dataListTheme;
    // data search
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataList(dataSearch, false)
            : listConvertConfig;

    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? convertDataList(dataSearch)
            : listConvertCategory;

    const listConvertDataSearchDepartmentByServiceId =
        !_.isEmpty(dataAllDepartment) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataAllDepartment)
            : listConvertDepartmentByServiceId;

    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;
    const [isLoadingCommon, setIsLoadingCommon] = useState(false);
    // ref
    const userRef = useRef();
    const refDepartment = useRef();
    const dataCommon = useSelector((state) => state.common.dataCommon);
    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        clearErrors,
        setError,
        formState: { isValid, touched },
        register,
        reset,
        methods,
        getValues,
        setValue,
    } = useForm({
        resolver: yupResolver(validate),
    });

    const [isProject, setIsProject] = React.useState(false);
    const [isAssigned, setIsAssigned] = React.useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [maxDeadline, setMaxDeadline] = React.useState('');
    const [isDeadlineOver, setIsDeadlineOver] = React.useState(false);
    const [isUnitCode, setIsUnitCode] = React.useState(false);
    const [errorElementId, setErrorElementId] = useState('');
    const [isCheckedDepartment, setIsCheckedDepartment] = React.useState(false);
    const [isPrivate, setIsPrivate] = React.useState(false);
    const [defaultDate, setDefaultDate] = useState(new Date());
    const [isCategoryInitialized, setIsCategoryInitialized] = useState(false);
    const [isUserChangeDeadline, setIsUserChangeDeadline] = React.useState(false);

    const listTemplate = getTemplate('sub-request') || [];

    const dataOptions = _.isEmpty(listTemplate)
        ? []
        : listTemplate.map((temp) => {
            const newTemp = {
                id: temp.value,
                text: temp.label,
                icon: folderBoldIcon,
            };
            return newTemp;
        });

    const { id } = useParams();

    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Công việc', path: PATH_ROUTE.dashboard },
                { label: 'Tạo mới công việc', path: PATH_ROUTE.createBusiness },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const closeDialog = () => {
        setVisibleDialog(false);
        setDataPayload(null);
        setTypeDialog('');
    };

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };

    const handleAssign = (e) => {
        setValue('isAssigned', !isAssigned);
        setIsAssigned(!isAssigned);
    };

    const onChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        handleChangeService(data);
        refDepartment.current.handleGetData({ service_ids: data?.id });
        refDepartment.current.resetPage();
    };
    const onChangeTheme = (data) => {
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        handleChangeTheme(data);
    };

    const handleClickAssignDepartment = (data) => {
        handleChangeAssignDepartment(data);
        // setValue('user_id', null)
        // userRef.current.getListUser({department_id:data?.id ?? false})
        userRef.current.resetPage();
    };

    const handleClickPartnerDepartment = (data) => {
        setValue('s_user_id', null);
    };

    const changeChangeAssignWork = async () => {
        await setValue('project_id', '');
        await setValue('project_managerment_id', '');
        setValue('milestone_id', '');
        setValue('default_urgency', '');

        // Không reset assign_department_id để giữ lại giá trị đã chọn
        // Chỉ reset các field liên quan đến project

        clearErrors('project_id');
        clearErrors('project_managerment_id');
        setValue('isProject', !isProject);
        setIsProject(!isProject);
        handleChangeAssignWork();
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
    const userInfoAruze = getUserInfoAruze();
    let paramsSearchDefault = {
        login: userInfoAruze?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: typeMenu,
    };
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                if (paramsSearch.modelName === 'topic') {
                    const { getListSearchThemeGroupBy } = themeActions;
                    return dispatch(
                        getListSearchThemeGroupBy({
                            keyword: paramsSearch?.key_word,
                            service_ids: Number(getValues('service_id').value),
                            limit: 100, // todo next page select
                            page: 1,
                            type_menu: 'task',
                        })
                    );
                }
                if (isCheckedDepartment) {
                    const payload = {
                        login: userInfoAruze?.login,
                        key_word: paramsSearch?.key_word,
                        model: 'hr.department',
                        modelName: 'department',
                        type_menu: typeMenu,
                        limit: 100,
                    };
                    return dispatch(searchActions.search(payload));
                }
                return dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);

    React.useEffect(() => {
        const isSearch = statusCommon?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);
    const onChangeSearch = (params) => {

         if (params.fieldName === 'partner_department_id'){
            const newPayload = {
                keyword: _.trim(params?.inputValue),
                filter_domain_service: [],
                limit: 20,
                page : 1,
                login: userInfoAruze.login,
            };
            dispatch(departmentAction.getListDepartment({ ...newPayload }));
            return;
        }

        if (
            !_.isEmpty(String(params.inputValue)) &&
            !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
        ) {
            if (!_.isEmpty(String(params.inputValue))) {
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
                if (
                    !isProject &&
                    params.fieldName === 'user_id' &&
                    getValues('assign_department_id')?.value
                ) {
                    setParamsSearch({
                        ...filterSearch,
                        filter_domain_ad: Number(getValues('assign_department_id').value),
                    });
                }
                if (params.fieldName === 's_user_id' && getValues('partner_department_id')?.value) {
                    setParamsSearch({
                        ...filterSearch,
                        filter_domain_pbct: Number(getValues('partner_department_id').value),
                    });
                }
                if (
                    isProject &&
                    params.fieldName === 'user_id' &&
                    getValues('project_managerment_id')?.value
                ) {
                    setParamsSearch({
                        ...filterSearch,
                        filter_domain_project: Number(getValues('project_managerment_id').value),
                    });
                }
                setSearchKey(_.trim(String(params.inputValue)));
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            if (isCheckedDepartment) {
                setDataAllDepartment(dataDefaultAllDepartment);
            }
            setIsSearching(false);
            setSearchKey('');
            dispatch(themeActions.resetSearchThemeGroupBy());
            dispatch(searchActions.resetSearch());
            dispatch(commonActions.actionRestDataSearch());
        }
    };

    const handleClickSUserId = (data) => {
        const findUser = listConvertDataSearchPersonnelSUser.find(
            (u) => String(u?.id) === String(data.id)
        );
        if (
            findUser?.detail &&
            String(findUser?.detail?.department_id) !==
            String(getValues('partner_department_id')?.id)
        ) {
            const departmentUser = findUser?.detail;
            setValue('partner_department_id', {
                id: departmentUser.department_id,
                value: departmentUser.department_id,
                label: (
                    <>
                        <div>{departmentUser.department_name}</div>
                        {departmentUser.name_parent && (
                            <div style={{ color: '#a29d9d' }}>{departmentUser.name_parent}</div>
                        )}
                    </>
                ),
            });
        }
    };

    const handleClickUserId = (d) => {
        if (checkedAssignWork) {
            const { data = {} } = d;
            if (
                data &&
                String(data?.department_id) !== String(getValues('assign_department_id')?.id)
            ) {
                setValue('assign_department_id', {
                    id: data.department_id,
                    value: data.department_id,
                    label: `[${data?.department_code}] - ${data?.department_name}`
                });
            }
        }
    };

    const handleOnChangeText = (fielName, content, contentLengt, editor) => {
        setValue('request_text', editor.getContent());
    };

    const handleCheckUnitCode = (unitCode) => {
        setIsUnitCode(!isUnitCode);
        setValue('isUnitCode', !isUnitCode);
    };

    const loadingWork = statusWork.isLoading;
    const loadingTask = statusTask.isLoading;
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        reset(dataItem);
    }, []);

    useEffect(() => {
        if (isGetDefaultAssign && dataDefaultAssignUser?.user_id?.id && !getValues('user_id')) {
            setValue('user_id', {
                id: dataDefaultAssignUser?.user_id?.id,
                value: dataDefaultAssignUser?.user_id?.id,
                label: dataDefaultAssignUser?.user_id?.name,
            });
            clearErrors('user_id');
        }
    }, [isGetDefaultAssign]);

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) {
            // Transform dataClone để convert sang đúng format
            const transformedData = {
                ...dataClone,
                // Transform assign_department từ flat values sang object format
                assign_department_id: (dataClone?.assign_department_id && dataClone?.assign_department_name) ? {
                    id: dataClone.assign_department_id,
                    value: dataClone.assign_department_id,
                    label: `[${dataClone.assign_department_code || ''}] - ${dataClone.assign_department_name}`
                } : false,
                // Transform user_id từ flat values sang object format
                user_id: (dataClone?.user_id && dataClone?.user_name) ? {
                    id: dataClone.user_id,
                    value: dataClone.user_id,
                    label: dataClone.user_name
                } : false
            };

            
            reset(transformedData);
            
            setIsProject(checkedAssignWork);
            setValue('isProject', checkedAssignWork);
            setIsAssigned(!_.isEmpty(dataClone?.s_user_id?.label));
            setValue('isAssigned', !_.isEmpty(dataClone?.s_user_id?.label));
            setValue('isUnitCode', requireUnitCode);

            const deadlineParent = moment(dataClone?.deadline_date_parent, 'YYYY-MM-DD HH:mm:ss');

            if (dataClone?.default_urgency?.id === 2) {
                setValue('isShowReasonUrgency', true);
                setValue('urgency_reason', dataClone?.urgency_reason);
            }
            if (deadlineParent.isValid && deadlineParent.isAfter(moment(new Date()))) {
                setMaxDeadline(deadlineParent.format('YYYY-MM-DD HH:mm:ss'));
            }
            if (deadlineParent.isValid && deadlineParent.isBefore(moment(new Date()))) {
                setIsDeadlineOver(true);
                toastFail(t('cong_viec_da_het_han_khong_the_tao_tac_vu'));
            } else {
                setIsDeadlineOver(false);
            }
        }
    }, [dataClone]);

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        const isSearchCode = statusUnitCode.isLoading;
        if (!isSearch || !isSearchCode) {
            setIsSearching(false);
        }
    }, [statusSearch, statusUnitCode]);

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline && dataDeadline && !isDeadlineOver) {
            setValue(
                'date_assigned',
                convertDateStringToLocal(dataDeadline, 'DD/MM/YYYY HH:mm')
            );
            setValue(
                'bas_from_date',
                convertDateStringToLocal(dataBasFromDate, 'DD/MM/YYYY HH:mm:ss')
            );
            if (!isPlanned) setMinDeadline(moment(dataDeadline).format('YYYY-MM-DD HH:mm:ss'));
            clearErrors('date_assigned');
            // deadline auto-filled from BE suggestion
            setIsUserChangeDeadline(false);
        }
        if (!dataDeadline) {
            setValue('date_assigned', '');
            setMinDeadline(new Date());
        }
        if (isDeadlineOver) {
            setValue('date_assigned', '');
        }
    }, [statusConfig]);

    useEffect(() => {
        setValue('attributes', listAttribute);
    }, [listAttribute]);
    useEffect(() => {
        if (!_.isEmpty(listAssignDepartment)) {
            const currentDeptId = getValues('assign_department_id')?.id;
            const existsInNewList = currentDeptId && listConvertAssignDepartment.some(dept => dept.id === currentDeptId);
            
            // Cập nhật nếu được gọi từ handleChangeAttribute HOẶC giá trị hiện tại không có trong list mới
            if (shouldUpdateDepartment || !existsInNewList) {
                // Ưu tiên lấy từ listAssignDepartment (response API get_assign_department_info)
                const deptToSet = listAssignDepartment?.assign_department?.id 
                    ? {
                        id: listAssignDepartment.assign_department.id,
                        value: listAssignDepartment.assign_department.id,
                        label: listAssignDepartment.assign_department.name
                    }
                    : listConvertAssignDepartment[0];
                
                const userToSet = listAssignDepartment?.user_id?.id
                    ? {
                        id: listAssignDepartment.user_id.id,
                        value: listAssignDepartment.user_id.id,
                        label: listAssignDepartment.user_id.name
                    }
                    : (dataUserAssign?.id ? {
                        id: dataUserAssign.id,
                        value: dataUserAssign.id,
                        label: dataUserAssign.name
                    } : null);
                setValue('assign_department_id', deptToSet);
                if (userToSet) {
                    setValue('user_id', userToSet);
                    clearErrors('user_id');
                }
                handleChangeAssignDepartment(deptToSet);
                clearErrors('assign_department_id');
                
                // Reset flag sau khi cập nhật
                if (shouldUpdateDepartment && setShouldUpdateDepartment) {
                    setShouldUpdateDepartment(false);
                }
            }
        } else {
            setValue('assign_department_id', '');
            setValue('user_id', '');
            handleChangeAssignDepartment('');
            clearErrors('assign_department_id');
            clearErrors('user_id');
        }
    }, [listAssignDepartment, shouldUpdateDepartment]);

    useEffect(() => {
        if (!loadingTask && createSuccess) {
            reset(dataItem);
        }
    }, [loadingTask, createSuccess]);
    useEffect(() => {
        setValue('isProject', false);
        setValue('isAssigned', false);
        setValue('isSaveTemplate', false);
        setValue('isUnitCode', false);
    }, []);

    useEffect(() => {
        if (isCategoryInitialized || _.isEmpty(listConvertDataSearchCategory)) return;
        
        const currentCategoryId = getValues('category_id')?.value;
        
        if (currentCategoryId) {
            const matchedCategory = listConvertDataSearchCategory.find(
                (item) => String(item.value) === String(currentCategoryId)
            );
            if (matchedCategory) {
                handleChangeCategory(matchedCategory);
                setIsCategoryInitialized(true);
            }
        } else if (listConvertDataSearchCategory.length === 1) {
            setValue('category_id', listConvertDataSearchCategory[0]);
            handleChangeCategory(listConvertDataSearchCategory[0]);
            setIsCategoryInitialized(true);
        }
    }, [listConvertDataSearchCategory, isCategoryInitialized]);

    const handlePlanned = (e) => {
        setValue('isPlanned', !isPlanned);
        setIsPlanned(!isPlanned);
    };

    const handleChangeDeadline = (date) => {
        const deadlineParent = moment(date).format('YYYY-MM-DD HH:mm:ss');
        setMaxDateCreate(deadlineParent);
        // Mark deadline changed by user
        setIsUserChangeDeadline(true);
    };

    const onBlurPropsNumberOfArtifacts = event => {
        //urgency always === 1
        if (handleGetDeadLine && event?.target?.value) {
            const assignDepartmentId = watch('assign_department_id')?.id || watch('assign_department_id')?.value;
            handleGetDeadLine('1', categoryId, assignDepartmentId, event?.target?.value);
        }
    };
    const handleChangeDateCreate = (date) => {
        const dateCreate = moment(date).format('YYYY-MM-DD HH:mm:ss');
        handleDateCreate(date);
        setMinDeadline(dateCreate);
    };
    //
    const { ButtonOutLine, ButtonAccept, ButtonReject } = GroupButton;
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

    const handleGoBackParentPage = () => {
        // Kiểm tra từ detailReview sang
        if (state?.fromDetailReview && state?.backUrl) {
            history.push(state.backUrl);
            return;
        }
        
        // Kiểm tra từ màn kế hoạch sang (pageRoot === 'create-plan-config')
        if (state?.pageRoot === 'create-plan-config' && state?.backUrl) {
            // Parse backUrl để lấy pathname và search
            const urlParts = state.backUrl.split('?');
            const pathname = urlParts[0];
            const search = urlParts[1] ? `?${urlParts[1]}` : '';
            
            // Navigate về với state để giữ đúng componentType
            history.push({
                pathname: pathname,
                search: search,
                state: {
                    componentType: state.componentType, // Giữ nguyên componentType từ khi sang
                    pageRoot: state.pageRoot,
                    planId: state.planId,
                }
            });
            return;
        }
        
        // Nếu không có backUrl thì quay về detail của request cha
        history.push(`${PATH_ROUTE.detailRequestNew}/${id}`);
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
    const onSubmit = (values) => {
        if (values?.errorsFile?.length > 0) {
            setError('filesError', { type: 'manual', message: t('vui_long_xoa_file_loi') });
            return;
        }
        if (checkProcessWorkFlow) {
            setTypeDialog('viewFlow');
            setVisibleDialog(true);
            setCheckProcessWorkFlow(false);
            setDataPayload(values);
            return;
        }
        onClickSave({
            ...values,
            isPrivate,
            report_period_id: values.reportPeriod?.id || '',
            monthly_period_id: values.planPeriod?.id || '',
            yearly_period_id: values.yearPeriod?.id || '',
            kpi_id: values.kpi_id?.id || '',
        });
    };
    //       const convertCommonData =
    //     !_.isEmpty(dataCommon) && dataCommon.length > 0
    //       ? convertDataList(dataCommon, false)
    //       : [];
    //      const dataOption =
    //     !_.isEmpty(dataSearchCommon) && dataSearchCommon.length > 0
    //       ? convertDataList(dataSearchCommon, false)
    //       : convertCommonData;
    //       const getKeyByFiledName = (key) => {
    //         switch (key) {
    //             case 'project_managerment_id':
    //                 return 'bas.project.management'
    //             case 'milestone_id':
    //                 return 'project.milestone'
    //             case 'user_id':
    //                 return 'res.users'
    //             default:
    //             return
    //         }
    //     }
    //     const getMethod = (key) => {
    //         if( key === 'bas.project.management' ) return 'list_security_project'
    //         if( key === 'res.users') return 'get_project_participants'
    //         return 'search'
    //     }
    //       const handleFocus = async(name) => {
    //         setIsLoadingCommon(true);
    //         const { actionCommonRequest, actionResetDataCommon } = commonActions;
    //         const key = getKeyByFiledName(name);
    //         let payload = {}
    //         payload = {
    //             login:userInfoAruze.login,
    //             params: {
    //               args: [],
    //               limit:20,
    //             },
    //         };
    //         const project_id =  await getValues().project_managerment_id
    //         if( key === 'project.milestone' ) {
    //             payload.params.args =  [['project_id', '=', project_id?.id]]
    //         }
    //         if( key === 'bas.project.management'){
    //             payload.params.json_value = {
    //                 limit: 20,
    //                 page: 1,
    //                 filter_conditions: {
    //                     state:['doing']
    //                 },
    //             }
    //             delete payload.params.args
    //             delete payload.params.limit
    //         }
    //         if (key ==='res.users'){
    //             payload.params = {}
    //             payload.id = +project_id?.id
    //         }
    //         if (!key || key == '') {
    //           dispatch(actionResetDataCommon());
    //           setIsLoadingCommon(false);
    //           return;
    //         }
    //         dispatch(actionCommonRequest({
    //             data: payload,
    //             key: key === 'res.users' ? 'bas.project.management' : key,
    //             method: getMethod(key)
    //         }));

    //     };
    //     //  sử dụng search filed
    //   const handleSearchCommon = (data) => {
    //     const { inputValue, fieldName } = data;
    //     if (!_.isEmpty(String(inputValue))) {
    //       setIsSearching(true);
    //       let keySearch = ''
    //       if(fieldName.split('.')?.length > 2){
    //         keySearch = getKeyByFiledName(fieldName.split('.')[2])
    //       }else{
    //         keySearch = getKeyByFiledName(fieldName);
    //       }
    //       setParamsSearchCommon({
    //         key_word: String(inputValue).trim(),
    //         key: keySearch,
    //       });
    //     }
    //     if (_.isEmpty(String(inputValue))) {
    //       setIsSearching(false);
    //       setParamsSearchCommon({
    //         key_word: '',
    //         key: '',
    //       });
    //       dispatch(commonActions.actionRestDataSearch());
    //     }
    //   };
    //   // loading list select option
    //   useEffect(() => {
    //     if (statusCommon.isLoading && dataCommon) {
    //       setTimeout(() => {
    //         setIsLoadingCommon(false);
    //       }, 600);
    //     }
    //   }, [statusCommon, dataCommon]);
    //   const [paramsSearchCommon, setParamsSearchCommon] = useState({
    //     key_word: '',
    //     key: '',
    //   });
    //   // effect check search bởi keyword và filed name
    //   useEffect(() => {
    //     if (!_.isEmpty(paramsSearchCommon.key_word) && !_.isEmpty(paramsSearchCommon.key)) {
    //       const timeOutId = setTimeout(() => {
    //         const { actionCommonSearchRequest } = commonActions;
    //         let payloadSearch = {}
    //         payloadSearch = {
    //           login: userInfoAruze.login,
    //           params: {
    //             args: [['name', 'ilike', paramsSearchCommon?.key_word]],
    //             limit:20,
    //           },
    //         };
    //         const project_id = getValues().project_managerment_id
    //         if(paramsSearchCommon.key === 'project.milestone' && project_id?.id){
    //             payloadSearch.params.args =  [['name', 'ilike', paramsSearchCommon?.key_word],['project_id', '=', project_id?.id]]
    //         }
    //         if(paramsSearchCommon.key === 'bas.project.management' ) {
    //             payloadSearch.params.json_value = {
    //                 limit: 20,
    //                 page: 1,
    //                 filter_conditions: {
    //                     name:paramsSearchCommon?.key_word,
    //                     state:['doing']
    //                 },
    //             }
    //             delete payloadSearch.params.args
    //             delete payloadSearch.params.limit

    //         }
    //         if (paramsSearchCommon.key ==='res.users'){
    //             payloadSearch.params = {
    //                 limit:20,
    //                 page:1,
    //                 keyword:paramsSearchCommon?.key_word,
    //             }
    //             payloadSearch.id = project_id?.id
    //         }
    //         return dispatch(
    //           actionCommonSearchRequest({
    //             data: payloadSearch,
    //             key: paramsSearchCommon.key === 'res.users' ? 'bas.project.management' : paramsSearchCommon.key,
    //             method: getMethod(paramsSearchCommon.key),
    //           })
    //         );
    //       }, 700);
    //       return () => clearTimeout(timeOutId);
    //     }
    //   }, [paramsSearchCommon]);

    //   useEffect(() => {
    //     const isGetSearch = statusCommon;
    //     if (isGetSearch) {
    //       setIsSearching(false);
    //     }
    //   }, [statusCommon]);

    //   const handleChangeProjectManagerment = (event) =>{
    //     if(_.isEmpty(event)) return  setValue('milestone_id','')

    //   }
    const checkBoxDepartment = () => {
        return (
            <div className={classes.divCheckbox}>
                <Checkbox
                    color="primary"
                    inputProps={{ 'aria-label': 'secondary checkbox' }}
                    onChange={handleChangeCheckBox}
                    checked={isCheckedDepartment}
                />
                <Typography>{t('tat_ca_don_vi')}</Typography>
            </div>
        );
    };
    const handleChangeCheckBox = (event) => {
        setIsCheckedDepartment(event.target.checked);
    };
    useEffect(() => {
        if (isCheckedDepartment) {
            statusSearch.iSearchDepartment = true;
            const payload = {
                login: userInfoAruze?.login,
                model: 'hr.department',
                modelName: 'department',
                type_menu: typeMenu,
                limit: 100,
            };
            searchApi(payload)
                .then((response) => {
                    const { result = {} } = response?.data;
                    const { RESULT = '', list_result = [] } = result;
                    if (RESULT === 'SUCCESS') {
                        setDataAllDepartment(list_result);
                        setDefaultDataAllDepartment(list_result);
                    }
                })
                .catch((err) => {
                    console.error(err);
                });
        } else {
            statusSearch.iSearchDepartment = false;
            setDataAllDepartment([]);
            dispatch(
                departmentAction.getListDepartment({
                    login: userInfoAruze?.login,
                    limit: 100,
                    page: 1,
                })
            );
        }
    }, [isCheckedDepartment]);
    useEffect(() => {
        if (dataSearch.length > 0 && statusSearch.iSearchDepartment) {
            setDataAllDepartment(dataSearch);
        }
    }, [dataSearch]);

    useEffect(() => {
        setValue('sla_normal', sla_normal ? `${sla_normal}h` : '');
        if (performance_standard !== null && performance_standard !== undefined) {
            setValue('performance_standard', Number(performance_standard), {
                shouldValidate: false,
                shouldDirty: false
            });
        } else {
            setValue('performance_standard', null, { shouldValidate: false, shouldDirty: false });
        }
        setValue('counter_unit', counter_unit?.name || '');
    }, [sla_normal, performance_standard, counter_unit]);

    const handleChangeCategoryComponent = (e) => {
        handleChangeCategory(e);
        setMinDeadline(new Date());
    };

    const userID = watch('user_id');
    const assignDepartmentId = watch('assign_department_id');
    const selectedYearPeriod = watch('yearPeriod');
    const selectedPlanPeriod = watch('planPeriod');
    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [urlParams, setUrlParams] = useState(null);

    // Lưu URL params khi component mount
    useEffect(() => {
        const searchParams = new URLSearchParams(location.search);
        const yearlyPeriodId = searchParams.get('yearlyPeriodId');
        const yearlyPeriodName = searchParams.get('yearlyPeriodName');
        const monthlyPeriodId = searchParams.get('monthlyPeriodId');
        const monthlyPeriodName = searchParams.get('monthlyPeriodName');

        if (yearlyPeriodId && yearlyPeriodName && monthlyPeriodId && monthlyPeriodName) {
            setUrlParams({
                yearPeriod: {
                    id: parseInt(yearlyPeriodId),
                    value: parseInt(yearlyPeriodId),
                    label: decodeURIComponent(yearlyPeriodName),
                },
                planPeriod: {
                    id: parseInt(monthlyPeriodId),
                    value: parseInt(monthlyPeriodId),
                    label: decodeURIComponent(monthlyPeriodName),
                }
            });
        }
    }, []);

    // Set giá trị sau khi component đã render
    useEffect(() => {
        if (urlParams && !selectedYearPeriod && !selectedPlanPeriod) {
            setTimeout(() => {
                setValue('yearPeriod', urlParams.yearPeriod);
                setValue('planPeriod', urlParams.planPeriod);
                setIsInitialLoad(false);
            }, 500);
        }
    }, [urlParams, selectedYearPeriod, selectedPlanPeriod]);

    // useEffect để reset các field khi kỳ năm thay đổi
    useEffect(() => {
        if (isInitialLoad) return;
        setValue('planPeriod', null);
        setValue('reportPeriod', null);
    }, [selectedYearPeriod?.id]);

    // useEffect để reset kỳ báo cáo và KPI khi thay đổi kỳ kế hoạch
    useEffect(() => {
        if (isInitialLoad) return;
        setValue('reportPeriod', null);
        setValue('kpi_id', null);
    }, [selectedPlanPeriod?.id]);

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

    const handleImpact = (index, item) => {
        setActiveImpact(item?.value);
        setValue('isShowPasswordDocument', false);
        setValue('password_document', '');
        if (item?.id === 3) {
            setValue('isShowPasswordDocument', true);
        }
        setValue('default_impact', item);
    };

    return (
        <PageComponent showAll handleSubmit={handleSubmit} onClickSave={onSubmit} showFotter={false}>
            <LoadingHelper onCloseDialog={handleClose} openDialog={loadingWork || isLoading} />
            {typeDialog == 'viewFlow' && (
                <ViewFlowProcess
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    dataPayload={dataPayload}
                />
            )}
            <Box className={classes.containerBox}>
                <Grid item xs={12} className={classes.headerBox}>
                    <Box className={classes.headerBox1}>
                        <Box flex={1} style={{ display: 'flex', 'align-items': 'center', gap: '40px' }}>
                            <Typography className={classes.heading}>{t('tao_moi_giao_viec')}</Typography>
                            <BoxHeader
                                eleType='linkPopOver'
                                eleLeft={t('su_dung_bieu_mau')}
                                noPaddingHorizontal
                                dataOptions={dataOptions}
                                onCLickLink={handleCloneWork} // todo clone
                                styleBox={{
                                    minWidth: '210px'
                                }}
                            />
                        </Box>
                        {/* <Box>{eleRight}</Box> */}
                    </Box>
                </Grid>
                <Grid container spacing={3}>
                    {/* LEFT COLUMN */}
                    <Grid item xs={12} md={8}>
                        {/* Thông tin chung */}
                        <div
                            style={{
                                padding: '16px 16px 16px 0',
                                borderRadius: 10,
                                marginBottom: 16,
                                lineHeight: '24px',
                            }}
                        >
                            <CollapseTaskComponent
                                title={t('thong_tin_chung')}
                                defaultShow
                                newCmsFunc={true}
                            >
                                <Box className={classes.boxFirst}>
                                    <Grid container spacing={2}>
                                        <Grid item md={4} xs={12}>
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
                                                    control: (base, state) => ({
                                                        ...base,
                                                        marginTop: 12,
                                                        borderRadius: 8,
                                                        minHeight: 40,
                                                    }),
                                                }}
                                                apiConfig={{
                                                    customApi: getConfigInfoApi,
                                                    transformData: (response) => {
                                                        const records = response?.data?.result?.info_request?.list_service || [];
                                                        return convertDataList(records);
                                                    },
                                                    buildParams: (page, limit, search) => ({
                                                        login: userInfoAruze?.login,
                                                        limit,
                                                        page,
                                                        config_type: 'service',
                                                        check_config_request_rule: true,
                                                        ...(search ? { key_word: search, keyword: search } : {}),
                                                    }),
                                                    errorMessage: 'Đã có lỗi khi lấy danh sách chức năng nhiệm vụ'
                                                }}
                                            />
                                        </Grid>
                                        <Grid item md={4} xs={12}>
                                            <NewTopicTreeSelect
                                                require
                                                handleChange={onChangeTheme}
                                                control={control}
                                                serviceId={watch('service_id')}
                                                name='type_id'
                                                id='type_id'
                                                typeMenu='task'
                                                error={_.get(errors, 'type_id', '')}
                                                textFieldStyle={{
                                                    marginTop: 12,
                                                    minHeight: 40,
                                                    height: 40,
                                                }}
                                                styleLabel={{
                                                    fontSize: 14,
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Grid>
                                        <Grid item md={4} xs={12}>
                                            <SelectFieldDefault
                                                id='category_id'
                                                require
                                                label={t('loai_cong_viec')}
                                                placeholder={t('chon_loai_cong_viec')}
                                                control={control}
                                                handleChange={handleChangeCategory}
                                                dataOption={listConvertDataSearchCategory}
                                                name='category_id'
                                                error={_.get(errors, 'category_id', '')}
                                                styles={{
                                                    control: (base, state) => ({
                                                        ...base,
                                                        marginTop: 12,
                                                        borderRadius: 8,
                                                        minHeight: 40,
                                                    }),
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                                {/* Thuộc tính - Hàng thứ 2 */}
                                {!_.isEmpty(watch('attributes')) && (
                                    <Box className={classes.boxFirst}>
                                        <Grid container spacing={2}>
                                            <Fields
                                                fieldsName='attributes'
                                                handleChangeAttribute={handleChangeAttribute}
                                                {...{
                                                    control,
                                                    register,
                                                    getValues,
                                                    setValue,
                                                    errors,
                                                    reset,
                                                }}
                                            />
                                        </Grid>
                                    </Box>
                                )}
                                <Box className={classes.boxFirst}>
                                    {/* Đơn vị thực hiện + Người thực hiện */}
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={4}>
                                            <SelectDepartmentAssignment
                                                id='assign_department_id'
                                                require
                                                label={t('don_vi_thuc_hien')}
                                                placeholder={t('chon_don_vi_thuc_hien')}
                                                control={control}
                                                handleChange={handleClickAssignDepartment}
                                                name='assign_department_id'
                                                error={_.get(errors, 'assign_department_id', '')}
                                                value={getValues()?.assign_department_id}
                                                filter_conditions={{
                                                    service_ids: watch('service_id')?.id,
                                                    user_id: watch('user_id')?.id,
                                                }}
                                                ref={refDepartment}
                                                setValue={setValue}
                                                getValues={getValues}
                                                clearErrors={clearErrors}
                                                handleChangeAssignDepartment={
                                                    handleChangeAssignDepartment
                                                }
                                            />
                                        </Grid>
                                        <Grid item xs={12} md={4}>
                                            <SelectUserAssignment
                                                id='user_id'
                                                className={classes.serviceId}
                                                require
                                                label={t('nguoi_thuc_hien')}
                                                placeholder={t('chon_nguoi_thuc_hien')}
                                                control={control}
                                                handleChange={handleClickUserId}
                                                name='user_id'
                                                error={_.get(errors, 'user_id', '')}
                                                value={watch('user_id') ?? null}
                                                filter_conditions={{
                                                    department_id: watch('assign_department_id')?.id,
                                                }}
                                                ref={userRef}
                                            />
                                        </Grid>
                                        {!watch('isFrequency') && (
                                            <Grid item xs={12} md={4} className='wrap-deadline' style={{ padding: '12px 8px' }}>
                                                <DatePickerHelper
                                                    className={classes.serviceId}
                                                    id='date_assigned'
                                                    requireSignal
                                                    require
                                                    title={t('dead_line_yeu_cau')}
                                                    placeholder={t('dd/mm/yyyy  hh:ss')}
                                                    control={control}
                                                    name='date_assigned'
                                                    error={_.get(errors, 'date_assigned', '')}
                                                    handleChangeDate={handleChangeDeadline}
                                                    defaultValue={getValues().date_assigned}
                                                    minDate={minDeadline}
                                                    selectTimeStamp={true}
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
                                                    isShowIcon={true}
                                                    disabled={sla_normal && performance_standard >= 0}
                                                />
                                            </Grid>
                                        )}
                                    </Grid>
                                </Box>
                                <Box className={classes.boxFirst}>
                                    {/* Đơn vị thực hiện + Người thực hiện */}
                                    <Grid container spacing={2}>
                                        {
                                            (!watch('isFrequency') && sla_normal && performance_standard >= 0) ? (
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
                                            (!watch('isFrequency') && sla_normal && performance_standard >= 0) ? (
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
                                            ((!watch('isFrequency') && sla_normal && performance_standard >= 0) || watch('isFrequency')) ? (
                                                <Grid item xs={12} md={4}>
                                                    <NumericInputField
                                                        title='Số lượng'
                                                        control={control}
                                                        require
                                                        type='number'
                                                        placeholder='Nhập số lượng'
                                                        name='number_of_artifacts'
                                                        isInteger
                                                        decimalPlaces={0}
                                                        blockZero={true}
                                                        styleInput={{
                                                            marginTop: 10,
                                                            minHeight: 40,
                                                        }}
                                                        styleTitle={{
                                                            fontWeight: 600,
                                                        }}
                                                        defaultValue={1}
                                                        error={_.get(errors, 'number_of_artifacts', '')}
                                                        onBlurProps={onBlurPropsNumberOfArtifacts}
                                                    />
                                                </Grid>
                                            ) : null
                                        }
                                        <Grid item xs={12} md={4}>
                                            <NumericInputField
                                                key={`performance_standard_${performance_standard}`}
                                                title={'Định mức hiệu suất tiêu chuẩn'}
                                                control={control}
                                                name='performance_standard'
                                                type='number'
                                                placeholder='Nhập định mức hiệu suất (giờ)'
                                                decimalPlaces={2}
                                                blockZero={false}
                                                minValue={0}
                                                disabled={assignment_rule_config_id}
                                                require={!performance_standard || performance_standard === 0}
                                                defaultValue={performance_standard !== null && performance_standard !== undefined ? String(performance_standard) : ''}
                                                styleInput={{
                                                    marginTop: 10,
                                                    minHeight: 40,
                                                    backgroundColor: assignment_rule_config_id ? '#f5f5f5' : '',
                                                }}
                                                styleTitle={{
                                                    fontWeight: 600,
                                                }}
                                                error={_.get(errors, 'performance_standard', '')}
                                            />
                                            {performance_standard === 0 && assignment_rule_config_id !== 0 && (
                                                <Typography style={{ color: '#EE0000', fontSize: 12, marginTop: 4 }}>
                                                    Định mức hiệu suất tiêu chuẩn đang được cài đặt = 0, click{' '}
                                                    <a
                                                        href={`${PATH_ROUTE.createMapping}/${assignment_rule_config_id}`}
                                                        style={{ color: '#005FAF', textDecoration: 'underline', cursor: 'pointer' }}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            window.open(`${window.location.origin}${PATH_ROUTE.createMapping}/${assignment_rule_config_id}`, '_blank');
                                                        }}
                                                    >
                                                        link
                                                    </a>{' '}
                                                    để thay đổi (nếu cần)
                                                </Typography>
                                            )}
                                        </Grid>
                                    </Grid>
                                </Box>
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
                                                defaultValue={watch('yearPeriod')}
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
                                                defaultValue={watch('planPeriod')}
                                                disabled={!selectedYearPeriod}
                                                immediate={!!urlParams?.planPeriod}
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

                        {/* Thông tin giao việc */}
                        <div
                            style={{
                                padding: '16px 16px 16px 0',
                                borderRadius: 10,
                                marginBottom: 16,
                            }}
                        >
                            <CollapseTaskComponent
                                title={t('thong_tin_giao_viec')}
                                newCmsFunc={true}
                                defaultShow
                            >
                                <Box
                                    className={`${watch('isFrequency') ? classes.disabled : ''} ${classes.columnItem
                                        }`}
                                >
                                    {/* Checkbox: Giao việc theo dự án */}
                                    <FormControlLabel
                                        className={classes.checkedCustom}
                                        onChange={() =>
                                            !watch('isFrequency') ? changeChangeAssignWork() : ''
                                        }
                                        name='isProject'
                                        control={
                                            watch('isFrequency') ? (
                                                <Checkbox disabled />
                                            ) : (
                                                <Checkbox
                                                    icon={<img src={borderCheckBox} alt='' />}
                                                    checkedIcon={<img src={iconChecked} alt='' />}
                                                />
                                            )
                                        }
                                        label={t('giao_viec_theo_du_an')}
                                        checked={isProject}
                                    />

                                    {/* Đơn vị thực hiện + Người thực hiện */}
                                    <Collapse
                                        in={checkedAssignWork}
                                        className={checkedAssignWork && classes.columnItemChild}
                                    >
                                        <Grid container spacing={0}>
                                            {checkedAssignWork && (
                                                <Grid item xs={12} md={12}>
                                                    <ProjectTreeSelect
                                                        control={control}
                                                        handleChange={() => { }}
                                                        error={_.get(errors, 'project_id', '')}
                                                        active={true}
                                                        is_check_cms={true}
                                                        require
                                                        textFieldStyle={{
                                                            marginTop: 12,
                                                            minHeight: 40,
                                                            height: 40,
                                                            padding: '4px 0px 7px 15px',
                                                        }}
                                                    />
                                                </Grid>
                                            )}
                                        </Grid>
                                    </Collapse>
                                </Box>

                                {/* Checkbox: Giao việc hộ */}
                                <Box className={classes.columnItem}>
                                    <FormControlLabel
                                        className={classes.checkedCustom}
                                        onClick={handleAssign}
                                        checked={isAssigned}
                                        name='isAssigned'
                                        control={
                                            <Checkbox
                                                icon={<img src={borderCheckBox} alt='' />}
                                                checkedIcon={<img src={iconChecked} alt='' />}
                                            />
                                        }
                                        label={t('giao_viec_ho')}
                                    />
                                    <Collapse
                                        in={isAssigned}
                                        className={isAssigned && classes.columnItemChild}
                                    >
                                        <Grid container spacing={2}>
                                            <Grid item xs={12} md={6}>
                                                <SelectWithPagination
                                                    name='partner_department_id'
                                                    require
                                                    error={_.get(errors, 'partner_department_id', '')}
                                                    control={control}
                                                    label={t('phong_ban_chu_tri')}
                                                    placeholder={t('chon_phong_ban_chu_tri')}
                                                    handleChange={handleClickPartnerDepartment}
                                                    labelMarginBottom={12}
                                                    apiConfig={{
                                                        customApi: getListDepartmentApi,
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.list_department || [];
                                                            return convertDataListDescription(records);
                                                        },
                                                        buildParams: (page, limit, search) => ({
                                                            login: userInfoAruze.login,
                                                            limit,
                                                            page,
                                                            ...(search ? { key_word: search, keyword: search } : {}),
                                                        }),
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách phòng ban'
                                                    }}
                                                />
                                            </Grid>
                                            <Grid item xs={12} md={6}>
                                                <SelectWithPagination
                                                    id='s_user_id'
                                                    require
                                                    label={t('nguoi_chu_tri')}
                                                    placeholder={t('chon_nguoi_chu_tri')}
                                                    control={control}
                                                    handleChange={handleClickSUserId}
                                                    name='s_user_id'
                                                    value={watch('s_user_id')}
                                                    error={_.get(errors, 's_user_id', '')}
                                                    labelMarginBottom={12}
                                                    params={{
                                                        partner_department_id: watch('partner_department_id'),
                                                    }}
                                                    apiConfig={{
                                                        customApi: userDepartment2Api,
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.list_user || [];
                                                            return convertDataList(records);
                                                        },
                                                        buildParams: (page, limit, search) => ({
                                                            login: userInfoAruze.login,
                                                            params:{
                                                                limit,
                                                                page,
                                                                partner_department_id: getValues('partner_department_id')?.id,
                                                                ...(search ? { keyword: search } : {}),
                                                            }
                                                            
                                                        }),
                                                        errorMessage: 'Đã có lỗi khi lấy danh sách người chủ trì'
                                                    }}
                                                />
                                            </Grid>
                                        </Grid>
                                    </Collapse>
                                </Box>
                                <Box className={classes.columnItem}>
                                    {/* Checkbox: Giao việc theo kế hoạch */}
                                    <FormControlLabel
                                        className={classes.checkedCustom}
                                        onClick={handlePlanned}
                                        checked={isPlanned}
                                        name='isPlanned'
                                        control={
                                            <Checkbox
                                                icon={<img src={borderCheckBox} alt='' />}
                                                checkedIcon={<img src={iconChecked} alt='' />}
                                            />
                                        }
                                        label={t('giao_viec_theo_ke_hoach')}
                                    />
                                    {/* Deadline */}
                                    <Collapse
                                        in={isPlanned}
                                        className={isPlanned && classes.columnItemChild}
                                    >
                                        <Grid container spacing={0}>
                                            {isPlanned && (
                                                <Grid item xs={12} md={6}>
                                                    <DatePickerHelper
                                                        id='bas_from_date'
                                                        require
                                                        requireSignal
                                                        isShowIcon={true}
                                                        title={t('chon_ngay_bat_dau_cong_viec')}
                                                        placeholder={t(
                                                            'chon_ngay_bat_dau_cong_viec'
                                                        )}
                                                        control={control}
                                                        name='bas_from_date'
                                                        error={_.get(errors, 'bas_from_date', '')}
                                                        defaultValue={defaultDate}
                                                        handleChangeDate={handleChangeDateCreate}
                                                        minDate={new Date()}
                                                        textFieldStyle={{
                                                            minHeight: 40,
                                                            height: 40,
                                                            padding: '4px 0px 7px 15px',
                                                        }}
                                                        styleTitle={{
                                                            marginBottom: 12
                                                        }}
                                                    />
                                                </Grid>
                                            )}
                                        </Grid>
                                    </Collapse>
                                </Box>
                            </CollapseTaskComponent>
                        </div>

                        {/* Nội dung */}
                        <div
                            style={{
                                padding: '16px 16px 16px 0',
                                borderRadius: 10,
                                marginBottom: 16,
                            }}
                        >
                            {/* <CollapseTaskComponent title={t("noi_dung")} defaultShow newCmsFunc={true}> */}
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
                                fileUpload={fileUpload}
                                handleChangeFile={handleChangeFile}
                                createSuccess={createSuccess}
                                handleOnChangeText={handleOnChangeText}
                                dataClone={dataClone}
                            />
                            {/* </CollapseTaskComponent> */}
                        </div>
                    </Grid>

                    {/* RIGHT COLUMN */}
                    <Grid item xs={12} md={4}>
                        <Grid className={classes.listGroup}>
                            <div className={classes.title}>Thông tin bổ sung</div>
                            <Grid xs={12} className={classes.gridGroup}>
                                <Typography className={classes.title_1}>
                                    {t('muc_do_quan_trong')}
                                </Typography>
                                <Box className={classes.group}>
                                    {listDefaultImpact?.length > 0 &&
                                        listDefaultImpact.map((item, index) => {
                                            const active = item?.value === activeImpact;
                                            const styleActive = {
                                                background: '#ffffff',
                                                color: '#005FAF',
                                                border: '1px solid #005FAF',
                                            };

                                            return (
                                                <Button
                                                    key={`impact-${index}`}
                                                    variant='contained'
                                                    className={classes.Button}
                                                    style={
                                                        active
                                                            ? styleActive
                                                            : {
                                                                background: '#ffffff',
                                                                border: '1px solid #E3E3E3',
                                                            }

                                                    }
                                                    onClick={() => handleImpact(index, item)}
                                                >
                                                    {active && (
                                                        <img src={icons.iconAccept} alt='' />
                                                    )}
                                                    {item?.label &&
                                                        item.label.split('-')?.length > 1
                                                        ? item.label.split('-')[1]
                                                        : ''}
                                                </Button>
                                            );
                                        })}
                                </Box>
                                {getValues().isShowPasswordDocument && (
                                    <TextFieldUrgencyReason
                                        style={{ marginTop: '12px' }}
                                        control={control}
                                        // handleOnChange={onChangePassword}
                                        textDefault={getValues().password_document}
                                        error={errors}
                                        title={t('mat_khau_mo_tai_lieu')}
                                        isRequire={false}
                                        maxLength={24}
                                        isShowMaxLength={false}
                                        name='password_document'
                                        placeholder={t('nhap_mat_khau_mo_tai_lieu')}
                                        type='password'
                                    />
                                )}
                            </Grid>
                        </Grid>
                    </Grid>
                </Grid>
                <FooterRequest
                    control={control}
                    isSaveTemplate={isSaveTemplate}
                    handleCancelWork={handleGoBackParentPage}
                    handleSaveTemplate={handleSaveTemplate}
                />
            </Box>
        </PageComponent>
    );
};

export default CreateSubRequestComponent;
