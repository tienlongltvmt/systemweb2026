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
import { DatePickerHelper, LoadingHelper, SelectFieldDefault } from '@helpers/index';
import ListTaskComponent from '@helpers/ListTask';
import PageComponent from '@helpers/PageComponent';
import { useGetSUser } from '@hook/useGetSUser';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Collapse, Grid, Typography } from '@material-ui/core';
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
    } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();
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
    // nhóm chủ đề options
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

    const { dataOption: dataOptionUsers, setParamsFilter, paramsFilter } = useGetSUser();
    const handleClickPartnerDepartment = (data) => {
        // handleChangePartnerDepartment(data);
        setParamsFilter({
            ...paramsFilter,
            params: {
                ...paramsFilter.params,
                partner_department_id: data?.id,
            },
        });
        setValue('s_user_id', null);
    };

    const onChangeSearchSUser = ({ fieldName, inputValue }) => {
        setParamsFilter({
            ...paramsFilter,
            params: {
                ...paramsFilter.params,
                keyword: inputValue,
            },
        });
    };

    const changeChangeAssignWork = async () => {
        await setValue('project_id', '');
        await setValue('assign_department_id', '');
        await setValue('project_managerment_id', '');
        setValue('milestone_id', '');
        setValue('default_urgency', '');

        clearErrors('assign_department_id');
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
    const dispatch = useDispatch();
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

    const handleOnChangeText = (fielName, content, contentLengt, editor) => {
        setValue('request_text', editor.getContent());
        setValue('request_text_validate', editor.getContent({ format: 'text' }));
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
            reset(dataClone);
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
                convertDateStringToLocal(dataDeadline, 'DD/MM/YYYY HH:mm:ss')
            );
            setValue(
                'bas_from_date',
                convertDateStringToLocal(dataBasFromDate, 'DD/MM/YYYY HH:mm:ss')
            );
            if (!isPlanned) setMinDeadline(moment(dataDeadline).format('YYYY-MM-DD HH:mm:ss'));
            clearErrors('date_assigned');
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
            // nguoi thuc hien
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
    }, [listAssignDepartment]);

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

    // useEffect(() => {
    //     if (!_.isEmpty(listConvertDataSearchCategory) && listConvertDataSearchCategory.length === 1){
    //         if (String(listConvertDataSearchCategory[0].value) !== String(getValues('category_id')?.value)) {
    //             setValue('category_id',listConvertDataSearchCategory[0])
    //             handleChangeCategory(listConvertDataSearchCategory[0])
    //         }
    //     }
    // }, [listCategory])

    const handlePlanned = (e) => {
        setValue('isPlanned', !isPlanned);
        setIsPlanned(!isPlanned);
    };

    const handleChangeDeadline = (date) => {
        const deadlineParent = moment(date).format('YYYY-MM-DD HH:mm:ss');
        setMaxDateCreate(deadlineParent);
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
        onClickSave({ ...values, isPrivate });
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

    const handleChangeCategoryComponent = (e) => {
        handleChangeCategory(e);
        setMinDeadline(new Date());
    };
    const isShowReasonUrgency = watch('isShowReasonUrgency');
    const userID = watch('user_id');
    return (
        <PageComponent showAll handleSubmit={handleSubmit} onClickSave={onSubmit}>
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
                <Box style={{ background: '#FFFFFF', borderRadius: 10, padding: 16 }}>
                    <ListTaskComponent // danh sach tac vu
                        onCloseDialog={handleClose}
                        openDialog={open}
                        listTask={dataSubTask}
                    />
                    <Box className={classes.rootHeader}>
                        <Box className={classes.rootTitle}>
                            <Typography className={classes.heading}>{t('giao_viec')}</Typography>
                            <Box
                                display={'flex'}
                                width={'60%'}
                                justifyContent={'flex-end'}
                                alignItems={'center'}
                            >
                                {/* <CustomizedCheckedLabel label='Private' setChecked={setIsPrivate} checked={isPrivate}/> */}
                                <BoxHeader
                                    eleType="linkPopOver"
                                    // eleTitle='Giao việc'
                                    eleLeft={t('danh_sach_template')}
                                    noPaddingHorizontal
                                    onCLickLink={handleCloneWork} // todo clone
                                    dataOptions={dataOptions}
                                    flex="flex-end"
                                />
                                <Box marginLeft={2}>
                                    <ButtonAccept
                                        title={t('luong_xu_ly')}
                                        styleCustom={styleCustom}
                                        type="submit"
                                        onClick={() => setCheckProcessWorkFlow(true)}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                    <CollapseTaskComponent
                        title={t('thong_tin_chung')}
                        defaultShow={true}
                        actionsRight
                        // titleActions='Tạo tác vụ'
                    >
                        <Box className={classes.boxFirst}>
                            <Grid item container className={classes.listBoxFirst}>
                                <Grid md={4} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <SelectFieldDefault
                                            id="service_id"
                                            require={false}
                                            label={t('nhom_chuc_nang')}
                                            placeholder={t('chon_nhom_chuc_nang')}
                                            handleChange={onChangeService}
                                            isSearching={isSearching}
                                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                                            control={control}
                                            dataOption={listConvertDataSearchService}
                                            name="service_id"
                                            error={_.get(errors, 'service_id', '')}
                                        />
                                    </Box>
                                </Grid>
                                <Grid md={4} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <NewTopicTreeSelect
                                                require
                                                handleChange={onChangeTheme}
                                                control={control}
                                                readOnly={!getValues('service_id')?.value}
                                                serviceId={watch('service_id')}
                                                name='type_id'
                                                id='type_id'
                                                typeMenu={'task'}
                                                error={_.get(errors, 'type_id', '')}
                                            />
                                        {/* <SelectFieldDefault
                                    id="type_id"
                                    require
                                   ={false}
                                    label="Chủ đề"
                                    placeholder='Chọn chủ đề'
                                    handleChange={onChangeTheme}
                                    isSearching={isSearching}
                                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                                    control={control}
                                    readOnly={getValues('service_id')?.value ? false : true}
                                    dataOption={ isSearching ? [] : listConvertDataSearchTheme}
                                    name='type_id'
                                    error={_.get(errors, 'type_id', '')}

                                /> */}
                                    </Box>
                                </Grid>
                                <Grid md={4} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <SelectFieldDefault
                                            id="category_id"
                                            require
                                            label={t('loai_cong_viec')}
                                            placeholder={t('chon_loai_cong_viec')}
                                            control={control}
                                            handleChange={(e) => handleChangeCategoryComponent(e)}
                                            isSearching={isSearching}
                                            readOnly={getValues('type_id')?.value ? false : true}
                                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                                            dataOption={
                                                isSearching ? [] : listConvertDataSearchCategory
                                            }
                                            name="category_id"
                                            error={_.get(errors, 'category_id', '')}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        {/* hide chuyen quan */}
                        {/* <Box style={{ display: 'flex' }}>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        onClick={(e) => handleCheckUnitCode(e)}
                        checked={isUnitCode}
                        name='isUnitCode'
                        control={<Checkbox  
                            icon={<img src={borderCheckBox} alt='' />} 
                            checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Chuyên quản"
                    />
                </Box>
                <Collapse in={isUnitCode} timeout={800} >
                    <Box>
                        <Grid item container>
                            <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        require
                                       
                                        placeholder='Mã đơn vị cơ sở'
                                        control={control}
                                        handleChange={handleUnitCode}
                                        isSearching={isSearching}
                                        onChangeSearch={_.debounce(searchOnApi, 100)}
                                        dataOption={ isSearching ? [] : listConvertUnitCode}
                                        label='Chọn mã đơn vị cơ sở'
                                        name='unit_code_id'
                                        error={_.get(errors, 'unit_code_id', '')}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </Box>
                </Collapse> */}
                        {!_.isEmpty(watch('attributes')) && (
                            <Grid className={classes.listInfomationAttributes}>
                                <Fields
                                    fieldsName="attributes"
                                    handleChangeAttribute={handleChangeAttribute}
                                    {...{ control, register, getValues, setValue, errors, reset }}
                                />
                            </Grid>
                        )}
                        <Box>
                            <Submit
                                dataClone={dataClone}
                                control={control}
                                errors={errors}
                                onChangeSearch={onChangeSearch}
                                getValues={getValues}
                                setValue={setValue}
                                isDisabled={true}
                                id={id}
                                handleChangeUrgency={handleChangeUrgency}
                            />
                        </Box>
                        {isShowReasonUrgency && (
                            <TextFieldUrgencyReason
                                name="urgency_reason"
                                control={control}
                                handleOnChange={() => {}}
                                textDefault={getValues().urgency_reason}
                                error={errors}
                            />
                        )}
                    </CollapseTaskComponent>
                </Box>
                <Box
                    style={{ background: '#FFFFFF', borderRadius: 10, padding: 16, marginTop: 16 }}
                >
                    <CollapseTaskComponent
                        title={t('thong_tin_giao_viec')}
                        defaultShow={true}
                        actionsRight
                    >
                        <Box>
                            {dataClone?.request_type !== 'service_desk' && (
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    onChange={(e) => changeChangeAssignWork()}
                                    name="isProject"
                                    control={
                                        <Checkbox
                                            icon={<img src={borderCheckBox} alt="" />}
                                            checkedIcon={<img src={iconChecked} alt="" />}
                                        />
                                    }
                                    label={t('giao_viec_theo_du_an')}
                                    checked={isProject}
                                />
                            )}
                        </Box>
                        <Box>
                            <Grid item container>
                                {checkedAssignWork && (
                                    <Grid md={checkedAssignWork ? 4 : 6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <ProjectTreeSelect
                                                control={control}
                                                handleChange={() => {}}
                                                error={_.get(errors, 'project_id', '')}
                                                is_check_cms={true}
                                                active={true}
                                                require
                                            />
                                        </Box>
                                    </Grid>
                                )}
                                <Grid md={checkedAssignWork ? 4 : 6} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <SelectDepartmentAssignment
                                            require
                                            id="assign_department_id"
                                            handleChange={handleClickAssignDepartment}
                                            control={control}
                                            isSearching={isSearching}
                                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                                            dataOption={
                                                isSearching
                                                    ? []
                                                    : listConvertDataSearchDepartmentByServiceId
                                            }
                                            label={t('don_vi_thuc_hien')}
                                            placeholder={t('chon_don_vi_thuc_hien')}
                                            name="assign_department_id"
                                            error={_.get(errors, 'assign_department_id', '')}
                                            filter_conditions={{
                                                service_ids: getValues().service_id?.id,
                                                user_id: getValues().user_id?.id,
                                            }}
                                            value={getValues()?.assign_department_id}
                                            ref={refDepartment}
                                            setValue={setValue}
                                            getValues={getValues}
                                            clearErrors={clearErrors}
                                            handleChangeAssignDepartment={
                                                handleChangeAssignDepartment
                                            }
                                            // checkBoxDepartment={true}
                                        />
                                    </Box>
                                </Grid>
                                <Grid md={checkedAssignWork ? 4 : 6} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <SelectUserAssignment
                                            id="user_id"
                                            require
                                            isNoLabel={false}
                                            handleChange={handleClickUserId}
                                            control={control}
                                            label={t('nguoi_thuc_hien')}
                                            placeholder={t('chon_nguoi_thuc_hien')}
                                            name="user_id"
                                            error={_.get(errors, 'user_id', '')}
                                            value={userID ?? null}
                                            filter_conditions={{
                                                department_id: getValues().assign_department_id?.id,
                                            }}
                                            ref={userRef}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>

                        <Box>
                            <Box style={{ display: 'flex' }}>
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    onClick={(e) => handleAssign(e)}
                                    checked={isAssigned}
                                    name="isAssigned"
                                    control={
                                        <Checkbox
                                            icon={<img src={borderCheckBox} alt="" />}
                                            checkedIcon={<img src={iconChecked} alt="" />}
                                        />
                                    }
                                    label={t('giao_viec_ho')}
                                />
                            </Box>
                            <Collapse in={isAssigned} timeout={800}>
                                <Grid item container>
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                id="partner_department_id"
                                                handleChange={handleClickPartnerDepartment}
                                                control={control}
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                dataOption={
                                                    isSearching
                                                        ? []
                                                        : listConvertDataSearchDepartment
                                                }
                                                label={t('phong_ban_chu_tri')}
                                                placeholder={t('chon_phong_ban_chu_tri')}
                                                name="partner_department_id"
                                                error={_.get(errors, 'partner_department_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                id="s_user_id"
                                                handleChange={handleClickSUserId}
                                                control={control}
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(
                                                    onChangeSearchSUser,
                                                    400
                                                )}
                                                dataOption={isSearching ? [] : dataOptionUsers}
                                                label={t('nguoi_chu_tri')}
                                                placeholder={t('chon_nguoi_chu_tri')}
                                                name="s_user_id"
                                                error={_.get(errors, 's_user_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Collapse>
                            {/* {
                        dataCloneWork && dataCloneWork?.request_type !== 'task' && 
                        <Grid md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <DatePickerHelper
                                    id="date_assigned"
                                    require
                                    requireSignal
                                    placeholder='Deadline yêu cầu'
                                    title='Deadline yêu cầu'
                                    control={control}
                                    handleChangeDate={(e) =>handleChangeDeadline(e)}
                                    name='date_assigned'
                                    error={_.get(errors, 'date_assigned', '')}
                                    selectTimeStamp
                                    customPosition='top'
                                    minDate={minDeadline}
                                />
                            </Box>
                        </Grid>
                   } */}
                        </Box>
                        <Box>
                            <Box style={{ display: 'flex' }}>
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    onClick={(e) => handlePlanned(e)}
                                    checked={isPlanned}
                                    name="isPlanned"
                                    control={
                                        <Checkbox
                                            icon={<img src={borderCheckBox} alt="" />}
                                            checkedIcon={<img src={iconChecked} alt="" />}
                                        />
                                    }
                                    label={t('giao_viec_theo_ke_hoach')}
                                />
                            </Box>
                            <Grid item container>
                                {isPlanned && (
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <DatePickerHelper
                                                require
                                                requireSignal
                                                id="date_created"
                                                placeholder={t('ngay_bat_dau_cong_viec')}
                                                title={t('chon_ngay_bat_dau_cong_viec')}
                                                control={control}
                                                name="date_created"
                                                error={_.get(errors, 'date_created', '')}
                                                handleChangeDate={(e) => handleChangeDateCreate(e)}
                                                disabled={!isPlanned}
                                                customPosition="top"
                                                minDate={new Date()}
                                                selectTimeStamp
                                                maxDate={maxDateCreate}
                                            />
                                        </Box>
                                    </Grid>
                                )}

                                <Grid md={6} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <DatePickerHelper
                                            require
                                            requireSignal
                                            id="date_assigned"
                                            placeholder={t('deadline_yeu_cau')}
                                            title={t('chon_deadline_yeu_cau')}
                                            control={control}
                                            handleChangeDate={(e) => handleChangeDeadline(e)}
                                            name="date_assigned"
                                            error={_.get(errors, 'date_assigned', '')}
                                            selectTimeStamp
                                            customPosition="top"
                                            minDate={minDeadline}
                                            defaultValue={getValues().date_assigned}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </CollapseTaskComponent>
                </Box>
                <Box
                    style={{
                        background: '#FFFFFF',
                        borderRadius: 10,
                        padding: '0px 16px 16px 16px',
                        marginTop: 16,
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
                </Box>

                {/* {
                    isEmergency && (
                        <>
                            <Box style={{ marginTop: 22 }}>
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    control={<Checkbox icon={<img src={borderCheckBox} alt='' />} 
                                        checkedIcon={<img src={iconChecked} alt='' />} />}
                                    label="Vượt cấp"
                                    checked
                                />
                            </Box>
                            <Box style={{marginTop: 30}}>
                                <Grid item container>
                                    <Grid md={4} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                            handleChange={handleChange}
                                                control={control}
                                                dataOption={listConvertReason}
                                                label='Lí do ghi khẩn'
                                                name='reason_id'
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={4} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <TextFieldDefault 
                                           
                                                title ='Ghi chú'
                                                placeholder='Ghi chú'
                                                control={control}
                                                name='note'
                                            />

                                        </Box>
                                    </Grid>
                
                                </Grid>
                            </Box>
                        </>
                    )
                }
           */}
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
