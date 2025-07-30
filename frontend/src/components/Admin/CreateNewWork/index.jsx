import React, { useEffect, useRef, useState } from 'react';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import BoxHeader from '@helpers/BoxHeader';
import ButtonSubmit from '@helpers/ButtonSubmit';
import ListTaskComponent from '@helpers/ListTask';
import PageComponent from '@helpers/PageComponent';
import { SelectFieldDefault, DatePickerHelper, LoadingHelper } from '@helpers/index';
import { TextFieldDefault } from '@helpers/index';
import { Box, Grid, Collapse, Typography } from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Input from '@material-ui/core/Input';
import { set, useForm } from 'react-hook-form';
import useStyles from './styles';
import { yupResolver } from '@hookform/resolvers/yup';
import * as _ from 'lodash';
import validate from './validate';
import {
    listDefaultImpact,
    listDefaultUrgency,
    listDefaultSecurity,
} from '@constants/defaultValue';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { connect, useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze, setTemplate } from '@commons/storage';
import * as searchActions from '@actions/search';
import {
    convertTimeUTCToLocalOld,
    getModelName,
    convertDateStringToLocal,
    convertObjectValue,
} from '@constants/shared';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { getTemplate } from '@commons/storage';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import Fields from './fieldArrays';
import moment from 'moment';
import { convertProperty } from '@commons/utils';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
} from '@constants/shared';
import ListInfoWork from './ListInfoWork';
import GroupButton from '@helpers/GroupButton';
import Submit from './Submit';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import * as commonActions from '@actions/common';
import DownloadButton from '@helpers/GroupButton/Download';
import ImportExcel from '@helpers/GroupButton/importExcel';
import PopupImportFile from './importFile';
import WorkRepeat, { listOptionSelectDay, dayOfWeek } from './workRepeat/index';
import * as themeActions from '@actions/theme';
import TopicTreeSelect from '@commons/share/TopicTreeSelect';
import ViewFlowProcess from '@components/Jobs/Detail/DialogHandle/ViewFlowProcess';
import { actionResetDeadline } from '@services/actions/config';
import { actionResetAssignUser } from '@services/actions/personnel';
import TextFieldUrgencyReason from '../NewCreateProFileComponent/TextFieldUrgencyReason';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectUserByDepartment from '@commons/share/SelectUserByDepartment';
import DepartmentSelectComponent from '@commons/share/DepartmentSelectComponent';
import { commonApi } from '@services/apis/common';
import SelectUserAssignment from '@commons/share/SelectUserAssignment';
import SelectDepartmentAssignment from '@commons/share/SelectDepartmentAssignment';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import { useGetSUser } from '@hook/useGetSUser';
import FooterRequest from '@components/Jobs/FooterRequest';
import { useTranslation } from 'react-i18next';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';

const NewWorkComponent = (props) => {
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
        isLoading,
        listAttribute,
        listDepartmentByServiceId,
        dataClone,
        handleCloneWork,
        handleChangeAttribute,
        handleDateCreate,
        handleUnitCode,
        requireUnitCode,
        dataListUnitCode,
        handleFindUnitCode,
        handleSearch,
        handleFindServiceInfo,
        fileUpload,
        serviceChangeWorkID,
        setIsCreateFrequence,
        isCreateFrequence,
    } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const { id } = useParams();
    const statusWork = useSelector((state) => state.work.status);
    const statusCommon = useSelector((state) => state.common.status);
    const statusTheme = useSelector((state) => state.theme.status);
    const statusUnitCode = useSelector((state) => state.unitCode.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);
    const themes = useSelector((state) => state.theme.dataListTheme);
    const dataSearchTheme = useSelector((state) => state.theme.dataSearch) || [];
    const statusSearch = useSelector((state) => state.search.status);
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    // fix bug bas from date;
    const dataBasFromDate = useSelector((state) => state.config.dataBasFromDate);
    const statusConfig = useSelector((state) => state.config.status);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);
    const statusPeronal = useSelector((state) => state.personnel.status);
    const dataCommon = useSelector((state) => state.common.dataCommon);
    const [activeImpact, setActiveImpact] = useState('1');
    const [activeUrgency, setActiveUrgency] = useState('1');
    const { onClickSave, open, handleClose, handleClickOpen } = props;
    const [dataListThemeWork, setDataListThemeWork] = useState([]);
    const [isLoadingCommon, setIsLoadingCommon] = useState(false);
    const [dataListSearchThemeWork, setDataListSearchThemeWork] = useState([]);
    const [defaultDate, setDefaultDate] = useState(new Date());
    const [defaultDeadline, setDefaultDeadline] = useState('');
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataPayload, setDataPayload] = useState(null);
    const userInfo = getUserInfoAruze();

    const closeDialog = () => {
        setVisibleDialog(false);
        setDataPayload(null);
        setTypeDialog('');
    };

    // useRef
    const userRef = useRef();
    const refDepartment = useRef();
    const getChildrenWork = (item, depth) => {
        dataListThemeWork.push({
            id: item.id,
            value: item.id,
            label: '\u00a0'.repeat((depth - 1) * 3) + `${item.name}`,
        });

        if (!Array.isArray(item.children) || item.children.length === 0) {
            depth = 1;
            return;
        }
        depth++;

        item.children.map((child) => {
            getChildrenWork(child, depth);
        });
    };

    var count = -1;
    const getParentWork = (item, depth, isDisabled, index, hiddenDisableTheme) => {
        dataListSearchThemeWork.push({
            id: item.id,
            value: item.id,
            label: '\u00a0'.repeat((depth - 1) * 3) + `${item.name}`,
            isDisabled: isDisabled,
        });
        if (item.parent_id && item.parent_id.id && !hiddenDisableTheme) {
            index = index + count;
            const isParent = {
                id: item.parent_id.id,
                value: item.parent_id.id,
                label: paramsSearch?.key_word,
                text: item.parent_id.name,
                isDisabled: true,
            };
            dataListSearchThemeWork.splice(index, 0, isParent);
        }

        if (!Array.isArray(item.children) || item.children.length === 0) {
            depth = 1;
            return;
        }
        depth++;

        item.children.map((child) => {
            getParentWork(child, depth, false, 0, true);
        });
    };
    const handleOnChangeText = (fielName, content, contentLengt, editor) => {
        setValue('request_text', editor.getContent());
        setValue('request_text_validate', editor.getContent({ format: 'text' }));
    };
    useEffect(() => {
        listTheme.map((item) => {
            getChildrenWork(item, 1);
        });
    }, [listTheme]);

    useEffect(() => {
        dataSearchTheme.map((item, index) => {
            if (item.parent_id && item.parent_id.id) {
                count++;
                getParentWork(item, 2, false, index);
            } else {
                getParentWork(item, 1, false, index);
            }
        });
    }, [dataSearchTheme]);

    useEffect(() => {
        setDataListThemeWork([]);
    }, [serviceChangeWorkID]);

    const listConvertUnitCode = dataListUnitCode ? convertDataList(dataListUnitCode, true) : [];
    const listConvertConfig = listService && convertDataList(listService, false);
    const listConvertTheme = listTheme && dataListThemeWork;
    const listConvertCategory = listCategory && convertDataList(listCategory);

    const listConvertAssignDepartment =
        listAssignDepartment && convertDataList(listAssignDepartment, true); // get asssign department info
    // nguoi thuc hien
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

    // data search
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataList(dataSearch, false)
            : listConvertConfig;

    const listConvertDataSearchTheme = statusTheme.isGetSearch ? dataSearchTheme : themes;

    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? convertDataList(dataSearch)
            : listConvertCategory;

    const listConvertDataSearchDepartmentByServiceId =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartmentByServiceId;

    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;

    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        clearErrors,
        formState: { isValid, touched },
        setError,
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
    const [isPlanned, setIsPlanned] = React.useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [maxDateCreate, setMaxDateCreate] = React.useState('');
    const [minDeadline, setMinDeadline] = React.useState(new Date());
    const [isUnitCode, setIsUnitCode] = React.useState(false);
    const [errorElementId, setErrorElementId] = useState('');

    const listTemplate = getTemplate('task') || [];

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

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };

    const handleAssign = (e) => {
        setValue('isAssigned', !isAssigned);
        setIsAssigned(!isAssigned);
    };
    const handlePlanned = (e) => {
        if (isPlanned) setDefaultDate(new Date());
        setValue('isPlanned', !isPlanned);
        setIsPlanned(!isPlanned);
    };

    const onChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('date_assigned', '');
        handleChangeService(data);
        refDepartment.current.handleGetData({ service_ids: data?.id });
        refDepartment.current.resetPage();
    };
    const onChangeTheme = (data) => {
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('date_assigned', '');
        handleChangeTheme(data);
    };

    const changeChangeAssignWork = async () => {
        await setValue('project_id', '');
        // await setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('milestone_id', '');
        // setValue('user_id',null)
        clearErrors('assign_department_id');
        clearErrors('project_id');
        setValue('isProject', !isProject);
        setIsProject(!isProject);
        handleChangeAssignWork();
    };

    const handleClickAssignDepartment = (data) => {
        handleChangeAssignDepartment(data);
        // setValue('user_id', null);
        setValue('date_assigned', 'none');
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

    const handleCheckUnitCode = (unitCode) => {
        setIsUnitCode(!isUnitCode);
        setValue('isUnitCode', !isUnitCode);
    };

    const handleClickUserId = (val) => {
        // const { data = {}} = val;
        if (checkedAssignWork) {
            if (
                val &&
                String(val?.data?.department_id) !== String(getValues('assign_department_id')?.id)
            ) {
                setValue('assign_department_id', {
                    id: data.department_id,
                    value: val.data.department_id,
                    label: (
                        <>
                            <div>{val.data.department_name}</div>
                            {val.data.name_parent && (
                                <div style={{ color: '#a29d9d' }}>{val.data.name_parent}</div>
                            )}
                        </>
                    ),
                });
            }
        }
        // if(!checkedAssignWork){
        //     refDepartment.current.handleGetData({user_id:val?.value || undefined})
        // }
    };

    const handleClickSUserId = (data) => {
        const findUser = listConvertDataSearchPersonnelSUser.find(
            (u) => String(u?.id) === String(data?.id)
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

    const handleChangeDeadline = (date) => {
        const deadlineParent = moment(date).format('YYYY-MM-DD HH:mm:ss');
        if (moment(date) < moment(minDeadline)) {
            const min = moment(minDeadline).format('YYYY-MM-DD HH:mm:ss');
            setDefaultDeadline(new Date(min));
            setMaxDateCreate(min);
        } else setMaxDateCreate(deadlineParent);
    };
    const handleChangeDateCreate = (date) => {
        const dateCreate = moment(date).format('YYYY-MM-DD HH:mm:ss');
        handleDateCreate(date);
        if (moment(date) < moment(new Date())) {
            const min = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
            setDefaultDate(new Date());
            setMinDeadline(dateCreate);
        } else setMinDeadline(dateCreate);
    };
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'task',
    };

    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            // handleSearch()
            const timeOutId = setTimeout(() => {
                if (paramsSearch.modelName === 'topic') {
                    const { getListSearchThemeGroupBy } = themeActions;
                    setDataListSearchThemeWork([]);
                    return dispatch(
                        getListSearchThemeGroupBy({
                            keyword: paramsSearch?.key_word,
                            service_ids: [parseInt(serviceChangeWorkID)],
                            limit: 100, // todo next page select
                            page: 1,
                            type_menu: 'task',
                        })
                    );
                }
                return dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);

    const searchOnServiceInfoApi = (params) => {
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
        }
        handleFindServiceInfo(_.trim(params?.inputValue));
    };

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

    const searchOnApi = (params) => {
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            handleFindUnitCode(_.trim(params?.inputValue));
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
        }
    };

    const [isSearching, setIsSearching] = useState(false);
    const loadingWork = statusWork.isLoading;

    React.useEffect(() => {
        const isSearch = statusCommon?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);

    React.useEffect(() => {
        const isSearchTheme = statusTheme?.isLoading;
        if (!isSearchTheme) {
            setIsSearching(false);
        }
    }, [statusTheme]);

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) {
            setActiveImpact(dataClone?.default_impact?.value);
            setActiveUrgency(dataClone?.default_urgency?.value);
            setIsSearching(false);
            reset(dataClone);
            setIsProject(checkedAssignWork);
            setValue('isProject', checkedAssignWork);
            // setIsAssigned(!_.isEmpty(dataClone?.s_user_id?.label));
            setValue('isAssigned', !_.isEmpty(dataClone?.s_user_id?.label));
            setValue('isUnitCode', requireUnitCode);
            // lí do khẩn
            if (dataClone?.default_urgency?.id === 2) {
                setValue('isShowReasonUrgency', true);
                setValue('urgency_reason', dataClone?.urgency_reason);
            }
        }
    }, [dataClone]);

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        const isSearchCode = statusUnitCode.isLoading;
        const isSearchServiceInfo = statusConfig.isLoadingGetServiceInfo;
        if (!isSearch || !isSearchCode || !isSearchServiceInfo) {
            setIsSearching(false);
        }
    }, [statusSearch, statusUnitCode, statusConfig]);

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline && dataDeadline) {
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
            dispatch(actionResetDeadline());
        }
        if (!dataDeadline) {
            setValue('date_assigned', '');
        }
    }, [statusConfig]);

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
    //     useEffect(() => {
    //         if(listUserAssign?.length > 0) {
    //             const dataDetail = listUserAssign?.find((i)=>i.is_admin === true)
    //             if(dataDetail) {
    //                 setValue('user_id',{
    //                     id:dataDetail?.id,
    //                     label:dataDetail?.name || '',
    //                     value:dataDetail?.id
    //                 })
    //             }
    //         }
    //    }, [isGetDefaultAssign, listUserAssign])

    useEffect(() => {
        const { isGetDefaultAssign } = statusPeronal;
        if (isGetDefaultAssign && dataDefaultAssignUser && !getValues('user_id')) {
            const { user_id = false } = dataDefaultAssignUser;
            if (user_id) {
                setValue('user_id', convertObjectValue(user_id, true));
                clearErrors('user_id');
                dispatch(actionResetAssignUser());
            }
        }
    }, [statusPeronal]);

    useEffect(() => {
        setValue('attributes', listAttribute);
    }, [listAttribute]);

    useEffect(() => {
        if (!isLoading && createSuccess) {
            reset(dataItem);
        }
    }, [isLoading, createSuccess]);
    useEffect(() => {
        setValue('isProject', false);
        setValue('isAssigned', false);
        setValue('isSaveTemplate', false);
        setValue('isPlanned', false);
        setValue('isUnitCode', false);
    }, []);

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
    const renderGroupButton = () => {
        return (
            <>
                <ButtonOutLine
                    title='Hủy bỏ'
                    styleCustom={styleCustomOutline}
                    onClick={() => handleCancelWork()}
                />
                <ButtonAccept title={'Tạo mới'} styleCustom={styleCustom} type='submit' />
            </>
        );
    };

    useEffect(() => {
        if (errors && Object.keys(errors)?.length > 0) {
            setCheckProcessWorkFlow(false);
            const firstErrorElementId = Object.keys(errors)[0];
            let elem = document.getElementById(firstErrorElementId);
            if (
                firstErrorElementId &&
                firstErrorElementId !== 'name_request' &&
                firstErrorElementId !== 'request_text_validate' &&
                _.isEmpty(elem)
            ) {
                elem?.scrollIntoView();
            } else {
                setErrorElementId(firstErrorElementId);
            }
        }
    }, [errors]);

    //download tep mau
    const API_END_POINT = process.env.URL_API.substring(0, process.env.URL_API.length - 3);
    const FILE_DOWNLOAD =
        API_END_POINT +
        'ai_masterdata_importer/static/import_template/giao-viec-hang-loat-template.xlsx';

    const handleClickDownLoad = () => {
        window.open(FILE_DOWNLOAD);
    };

    const eleRight = (
        <div style={{ display: 'flex', gap: 12, paddingTop: 8 }}>
            <DownloadButton onClick={handleClickDownLoad} />
            <PopupImportFile title='Import công việc' />
        </div>
    );

    const eleActionLeft = (
        <div>
            <ButtonAccept
                title={'Luồng xử lý'}
                styleCustom={styleCustom}
                type='submit'
                onClick={() => setCheckProcessWorkFlow(true)}
            />
        </div>
    );

    const handleClickSave = (params) => {
        if (params?.errorsFile?.length > 0) {
            setError('filesError', { type: 'manual', message: 'Vui lòng xóa file lỗi' });
            return;
        }
        if (isCreateFrequence) {
            if (!params.frequency) {
                setError('frequency', {
                    type: 'manual',
                    message: 'Chọn tần suất',
                });
            } else if (!params.start_date) {
                setError('start_date', {
                    type: 'manual',
                    message: 'Chọn thời gian bắt đầu hiệu lực',
                });
            } else if (
                params.frequency?.value === 'week' &&
                (!('selected_week_day' in params) || params?.selected_week_day.length < 1)
            ) {
                setError('isAllWeek', {
                    type: 'manual',
                    message: 'Chọn ngày',
                });
            } else if (
                params.frequency?.value === 'month' &&
                (!('selected_month' in params) || params?.selected_month.length < 1)
            ) {
                setError('selected_month', {
                    type: 'manual',
                    message: 'Chọn tháng',
                });
            } else if (
                params.frequency?.value === 'month' &&
                params?.typeDateStart?.value === 'calender' &&
                params?.selected_day_in_month?.length < 1
            ) {
                setError('typeDateStart', {
                    type: 'manual',
                    message: 'Chọn ngày trong tháng',
                });
            } else if (params.frequency?.value === 'month' && !params?.typeDateStart) {
                setError('typeDateStart', {
                    type: 'manual',
                    message: 'Chọn ngày',
                });
            } else {
                if (checkProcessWorkFlow) {
                    setTypeDialog('viewFlow');
                    setVisibleDialog(true);
                    setCheckProcessWorkFlow(false);
                    setDataPayload(params);
                    return;
                }
                onClickSave(params);
            }
        } else {
            if (checkProcessWorkFlow) {
                setTypeDialog('viewFlow');
                setVisibleDialog(true);
                setCheckProcessWorkFlow(false);
                setDataPayload(params);
                return;
            }
            onClickSave(params);
        }
    };
    const handleCancelWork = () => {
        reset(dataItem);
        history.push(PATH_ROUTE.businessCompleted);
    };

    useEffect(() => {
        reset(dataItem);
    }, []);

    //     const convertCommonData =
    //     !_.isEmpty(dataCommon) && dataCommon.length > 0
    //       ? convertDataList(dataCommon, false)
    //       : [];
    //   const dataOption =
    //     !_.isEmpty(dataSearchCommon) && dataSearchCommon.length > 0
    //       ? convertDataList(dataSearchCommon, false)
    //       : convertCommonData;
    //     const getKeyByFiledName = (key) => {
    //         switch (key) {
    //             case 'project_id':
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
    //     const handleFocus = async(name) => {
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
    //         const project_id =  await getValues().project_id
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

    //       };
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
    //         const project_id = getValues().project_id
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
    const userID = watch('user_id');
    return (
        <PageComponent showAll handleSubmit={handleSubmit} onClickSave={handleClickSave}>
            <LoadingHelper onCloseDialog={handleClose} openDialog={loadingWork} />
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
                    <Box className={classes.headerNewWork}>
                        <BoxHeader
                            eleType='linkPopOver'
                            eleTitle={t('giao_viec')}
                            eleLeft={t('danh_sach_template')}
                            eleRight={eleRight}
                            eleActionLeft={eleActionLeft}
                            noPaddingHorizontal
                            onCLickLink={handleCloneWork} // todo clone
                            dataOptions={dataOptions}
                            hasAction={true}
                        />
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
                                            id='service_id'
                                            require
                                            isNoLabel={false}
                                            label={t('nhom_chuc_nang')}
                                            placeholder={t('chon_nhom_chuc_nang')}
                                            handleChange={onChangeService}
                                            isSearching={isSearching}
                                            onChangeSearch={_.debounce(searchOnServiceInfoApi, 100)}
                                            control={control}
                                            dataOption={listConvertDataSearchService}
                                            name='service_id'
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
                                    isNoLabel={false}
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
                                            id='category_id'
                                            require
                                            isNoLabel={false}
                                            label={t('loai_cong_viec')}
                                            placeholder={t('chon_loai_cong_viec')}
                                            control={control}
                                            handleChange={handleChangeCategory}
                                            isSearching={isSearching}
                                            readOnly={!getValues('type_id')?.value}
                                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                                            dataOption={
                                                isSearching ? [] : listConvertDataSearchCategory
                                            }
                                            name='category_id'
                                            error={_.get(errors, 'category_id', '')}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        {!_.isEmpty(watch('attributes')) && (
                            <Grid className={classes.listInfomationAttributes}>
                                <Fields
                                    fieldsName='attributes'
                                    handleChangeAttribute={handleChangeAttribute}
                                    {...{ control, register, getValues, setValue, errors, reset }}
                                />
                            </Grid>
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
                        <Box className={watch('isFrequency') ? classes.disabled : ''}>
                            <FormControlLabel
                                className={classes.checkedCustom}
                                onChange={(e) =>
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
                                                active={true}
                                                is_check_cms={true}
                                                require
                                            />
                                        </Box>
                                    </Grid>
                                )}
                                <Grid md={checkedAssignWork ? 4 : 6} xs={12}>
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
                                            error={_.get(errors, 'assign_department_id', '')}
                                            filter_conditions={{
                                                service_ids: getValues().service_id?.id,
                                                user_id: getValues().user_id?.id,
                                            }}
                                            value={getValues()?.assign_department_id}
                                            isDisable={!getValues('category_id')?.value}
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
                                <Grid md={checkedAssignWork ? 4 : 6} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <SelectUserAssignment
                                            id='user_id'
                                            require
                                            isNoLabel={false}
                                            control={control}
                                            handleChange={handleClickUserId}
                                            label={t('nguoi_thuc_hien')}
                                            placeholder={t('chon_nguoi_thuc_hien')}
                                            isDisable={!getValues('category_id')?.value}
                                            name='user_id'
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
                                    name='isAssigned'
                                    control={
                                        <Checkbox
                                            icon={<img src={borderCheckBox} alt='' />}
                                            checkedIcon={<img src={iconChecked} alt='' />}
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
                                                id='partner_department_id'
                                                require
                                                isNoLabel={false}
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
                                                name='partner_department_id'
                                                error={_.get(errors, 'partner_department_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                id='s_user_id'
                                                require
                                                isNoLabel={false}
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
                                                name='s_user_id'
                                                error={_.get(errors, 's_user_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Collapse>
                        </Box>
                        <Box>
                            <Submit
                                control={control}
                                errors={errors}
                                onChangeSearch={onChangeSearch}
                                getValues={getValues}
                                setValue={setValue}
                                isDisabled={true}
                                id={id}
                                handleChangeUrgency={handleChangeUrgency}
                                activeImpact={activeImpact}
                                activeUrgency={activeUrgency}
                                setActiveImpact={setActiveImpact}
                                setActiveUrgency={setActiveUrgency}
                            />
                        </Box>
                        {getValues().isShowReasonUrgency && (
                            <TextFieldUrgencyReason
                                name='urgency_reason'
                                control={control}
                                handleOnChange={() => {}}
                                textDefault={getValues().urgency_reason}
                                error={errors}
                            />
                        )}
                        <Box>
                            <Box style={{ display: 'flex' }}>
                                <FormControlLabel
                                    className={classes.checkedCustom}
                                    onClick={(e) => handlePlanned(e)}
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
                            </Box>
                            <Grid item container>
                                {isPlanned && (
                                    <Grid md={6} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <DatePickerHelper
                                                defaultValue={defaultDate}
                                                id='bas_from_date'
                                                require
                                                requireSignal
                                                isNoLabel={false}
                                                placeholder={t('ngay_bat_dau_cong_viec')}
                                                title={t('chon_ngay_bat_dau_cong_viec')}
                                                control={control}
                                                name='bas_from_date'
                                                error={_.get(errors, 'bas_from_date', '')}
                                                handleChangeDate={(e) => handleChangeDateCreate(e)}
                                                disabled={!isPlanned}
                                                customPosition='top'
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
                                            id='date_assigned'
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            placeholder={t('deadline_yeu_cau')}
                                            title={t('chon_deadline_yeu_cau')}
                                            control={control}
                                            handleChangeDate={(e) => handleChangeDeadline(e)}
                                            name='date_assigned'
                                            error={_.get(errors, 'date_assigned', '')}
                                            selectTimeStamp
                                            customPosition='top'
                                            minDate={minDeadline}
                                            defaultValue={getValues().date_assigned}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        <WorkRepeat
                            setIsCreateFrequence={setIsCreateFrequence}
                            isCreateFrequence={isCreateFrequence}
                            control={control}
                            errors={errors}
                            getValues={getValues}
                            setValue={setValue}
                            dataInit={
                                !_.isEmpty(dataClone?.name_request)
                                    ? { ...dataClone, type_init: 'copy' }
                                    : {}
                            }
                            hasInitValue={!_.isEmpty(dataClone?.name_request)}
                            isProject={isProject}
                        />
                    </CollapseTaskComponent>
                </Box>
                <Box
                    style={{
                        background: '#FFFFFF',
                        borderRadius: 10,
                        padding: 16,
                        marginTop: 16,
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
                </Box>
                <FooterRequest
                    control={control}
                    isSaveTemplate={isSaveTemplate}
                    handleCancelWork={handleCancelWork}
                    handleSaveTemplate={handleSaveTemplate}
                />
            </Box>
        </PageComponent>
    );
};

export default NewWorkComponent;
