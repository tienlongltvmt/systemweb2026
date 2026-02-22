import React, { useEffect, useRef, useState, useMemo } from 'react';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import BoxHeader from '@helpers/BoxHeader';
import ButtonSubmit from '@helpers/ButtonSubmit';
import ListTaskComponent from '@helpers/ListTask';
import PageComponent from '@helpers/PageComponent';
import icons from '@assets/icon';
import { SelectFieldDefault, DatePickerHelper, LoadingHelper } from '@helpers/index';
import { colors } from '@constants/colors';
import { TextFieldDefault } from '@helpers/index';
import { Box, Grid, Collapse, Typography, Button } from '@material-ui/core';
import Checkbox from '@newCommon/Checkbox';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Input from '@material-ui/core/Input';
import { set, useForm } from 'react-hook-form';
import useStyles from './styles';
import { yupResolver } from '@hookform/resolvers/yup';
import * as _ from 'lodash';
import validate from './validate';
import {
    listOptionAction,
} from '@constants/defaultValue';
import { useHistory, useParams, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { connect, useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze, setTemplate } from '@commons/storage';
import * as searchActions from '@actions/search';
import {
    convertTimeUTCToLocalOld,
    getModelName,
    convertDateStringToLocal,
    convertObjectValue,
    convertDateToShow,
    convertDateStringLocalToISOUTC,
} from '@constants/shared';
import folderBoldIcon from '@assets/icon/folderBoldIcon.svg';
import { getTemplate } from '@commons/storage';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import Fields from './fieldArrays';
import moment from 'moment';
import { convertProperty, toastFail } from '@commons/utils';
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
import * as configActions from '@actions/config';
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
import FooterRequest from '@components/Jobs/FooterRequest';
import { useTranslation } from 'react-i18next';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import Divider from '@newCommon/Divider';
import * as settingCommonAction from '@services/actions/settingCommon';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import { getListDepartment } from '@services/actions/department';
import { getServiceInfoApi } from '@services/apis/config';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getListDepartmentApi, userDepartment2Api } from '@services/apis/department';

const listDefaultImpact = [
  {
      id: 1,
      value: '1',
      label: 'Mức độ quan trọng - Thường',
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
const listImpactNoVeryImportant = [
  {
      id: 1,
      value: '1',
      label: 'Mức độ quan trọng - Thường',
  },
  {
      id: 2,
      value: '2',
      label: 'Mức độ quan trọng - Quan trọng',
  },
];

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
        handleGetDeadLine,
        categoryId,
    } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();
    const { id } = useParams();
    
    // Read URL params for pre-populating service and type from DeclarePlan
    const urlParams = new URLSearchParams(location.search);
    const urlTypeId = urlParams.get('typeId');
    const urlTypeName = urlParams.get('typeName');
    const urlTypeCode = urlParams.get('typeCode');
    const urlServiceId = urlParams.get('serviceId');
    const urlServiceName = urlParams.get('serviceName');
    const urlServiceCode = urlParams.get('serviceCode');
    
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
    const performance_standard = useSelector((state) => state.config.performance_standard);
    const assignment_rule_config_id = useSelector((state) => state.config.assignment_rule_config_id);
    const counter_unit = useSelector((state) => state.config.counter_unit);
    const counter_unit_name = useSelector((state) => state.config.counter_unit_name);
    const sla_normal = useSelector((state) => state.config.sla_normal);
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
    const statusPerson = useSelector((state) => state.personnel.status);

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
    const [isUserChangeDeadline, setIsUserChangeDeadline] = React.useState(false);
    const [isUnitCode, setIsUnitCode] = React.useState(false);
    const [errorElementId, setErrorElementId] = useState('');
    const [listOptionImpact, setListOptionImpact] = useState([]);
    const [isInitFromUrl, setIsInitFromUrl] = useState(false); // Track if initialized from URL

    // Set initial values from URL params (from DeclarePlan navigation)
    useEffect(() => {
        if (urlServiceId && urlServiceName && !isInitFromUrl) {
            const serviceLabel = urlServiceCode 
                ? `[${urlServiceCode}] - ${urlServiceName}` 
                : urlServiceName;
            const serviceData = {
                id: Number(urlServiceId),
                value: Number(urlServiceId),
                label: serviceLabel,
            };
            // Trigger handleChangeService to load related data first
            handleChangeService(serviceData);
            // Set service_id after a short delay to ensure it's not overwritten by other logic
            const timer = setTimeout(() => {
                setValue('service_id', serviceData);
                setIsInitFromUrl(true);
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [urlServiceId, urlServiceName, isInitFromUrl]);

    // Set type_id after service is set - use setTimeout to ensure service is processed first
    useEffect(() => {
        if (urlTypeId && urlTypeName && isInitFromUrl) {
            const timer = setTimeout(() => {
                const typeLabel = urlTypeCode 
                    ? `${urlTypeCode} - ${urlTypeName}` 
                    : urlTypeName;
                const typeData = {
                    id: Number(urlTypeId),
                    value: Number(urlTypeId),
                    label: typeLabel,
                };
                setValue('type_id', typeData);
                // Trigger handleChangeTheme to load related data
                handleChangeTheme(typeData);
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [urlTypeId, urlTypeName, isInitFromUrl]);

    // Set assign_department_id after type_id is set - auto-fill with user's department from localStorage
    useEffect(() => {
        if (urlServiceId && urlTypeId && isInitFromUrl && userInfo?.department_id) {
            const timer = setTimeout(() => {
                const departmentLabel = userInfo?.department_code 
                    ? `[${userInfo.department_code}] - ${userInfo.department_name}` 
                    : userInfo.department_name;
                const departmentData = {
                    id: Number(userInfo.department_id),
                    value: Number(userInfo.department_id),
                    label: departmentLabel,
                    description: userInfo?.parent_department?.name || '',
                };
                setValue('assign_department_id', departmentData);
                // Trigger handleChangeAssignDepartment to load related data (users, etc.)
                handleChangeAssignDepartment(departmentData);
            }, 150);
            return () => clearTimeout(timer);
        }
    }, [urlServiceId, urlTypeId, isInitFromUrl, userInfo?.department_id]);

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

    useEffect(() => {
      if(isCreateFrequence) {
        setListOptionImpact(listImpactNoVeryImportant);
        if(activeImpact == '3') {
          setValue('default_impact', listImpactNoVeryImportant[0]);
          setValue('isShowPasswordDocument', false);
          setActiveImpact(listImpactNoVeryImportant[0]?.value);
          setValue('password_document', '');
        }
      } else {
        setListOptionImpact(listDefaultImpact);
      }
    },[isCreateFrequence]);

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };

    const handleAssign = (e) => {
        setValue('isAssigned', !isAssigned);
        setIsAssigned(!isAssigned);
    };
    const handlePlanned = (e) => {
        const newIsPlanned = !isPlanned;
        
        if (newIsPlanned) {
            // Khi check "Giao việc theo kế hoạch", set giá trị mặc định
            const currentDate = new Date();
            const formattedDate = moment(currentDate).format('DD/MM/YYYY HH:mm');
            setValue('bas_from_date', formattedDate);
        } else {
            // Khi uncheck, clear giá trị
            setValue('bas_from_date', '');
        }
        
        setValue('isPlanned', newIsPlanned);
        setIsPlanned(newIsPlanned);
    };

    const onChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('date_assigned', '');
        setValue('performance_standard', '');
        clearErrors('performance_standard');
        dispatch(configActions.setPerformanceStandardNull());
        handleChangeService(data);
        refDepartment.current.handleGetData({ service_ids: data?.id });
        refDepartment.current.resetPage();
    };
    const onChangeTheme = (data) => {
        setValue('category_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('date_assigned', '');
        setValue('performance_standard', '');
        clearErrors('performance_standard');
        dispatch(configActions.setPerformanceStandardNull());
        handleChangeTheme(data);
    };

    const changeChangeAssignWork = async () => {
        await setValue('project_id', '');
        // await setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('milestone_id', '');
        setValue('performance_standard', '');
        clearErrors('performance_standard');
        dispatch(configActions.setPerformanceStandardNull());
        // setValue('user_id',null)
        clearErrors('assign_department_id');
        clearErrors('project_id');
        setValue('isProject', !isProject);
        setIsProject(!isProject);
        handleChangeAssignWork();
    };

    const handleClickAssignDepartment = (data) => {
        handleChangeAssignDepartment(data);
        userRef.current?.resetPage?.();
    };
    const handleClickPartnerDepartment = (data) => {
        // handleChangePartnerDepartment(data);
        setValue('partner_department_id', data || null);
        setValue('s_user_id', null);
    };

    const handleCheckUnitCode = (unitCode) => {
        setIsUnitCode(!isUnitCode);
        setValue('isUnitCode', !isUnitCode);
    };

    const handleClickUserId = (val) => {
        // const { data = {}} = val;
        // if (checkedAssignWork) {
        //     if (
        //         val &&
        //         String(val?.data?.department_id) !== String(getValues('assign_department_id')?.id)
        //     ) {
        //         setValue('assign_department_id', {
        //             id: val.data.department_id,
        //             value: val.data.department_id,
        //             label: (
        //                 <>
        //                     <div>{val.data.department_name}</div>
        //                     {val.data.name_parent && (
        //                         <div style={{ color: '#a29d9d' }}>{val.data.name_parent}</div>
        //                     )}
        //                 </>
        //             ),
        //         });
        //     }
        // }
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
        const deadlineParent = moment(date).format('YYYY-MM-DD HH:mm');
        if (moment(date) < moment(minDeadline)) {
            const min = moment(minDeadline).format('YYYY-MM-DD HH:mm');
            setDefaultDeadline(new Date(min));
            setMaxDateCreate(min);
        } else setMaxDateCreate(deadlineParent);
        // Mark deadline changed by user
        setIsUserChangeDeadline(true);
    };
    const handleChangeDateCreate = (date) => {
        handleDateCreate(date);
        if (moment(date) < moment(new Date())) {
            const min = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
            setDefaultDate(new Date());
        }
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
        if (params.fieldName === 'partner_department_id'){
            const newPayload = {
                keyword: _.trim(params?.inputValue),
                filter_domain_service: [],
                limit: 20,
                page : 1,
                login: userInfoAruze.login,
            };
            dispatch(getListDepartment({ ...newPayload }));
            return;
        }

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
            // if (params.fieldName === 's_user_id' && getValues('partner_department_id')?.value) {
            //     setParamsSearch({
            //         ...filterSearch,
            //         filter_domain_pbct: Number(getValues('partner_department_id').value),
            //         keyword: _.trim(String(params.inputValue)),
            //     });
            // }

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
            setValue(
                'date_assigned',
                convertDateStringToLocal(dataClone?.deadline_date, 'DD/MM/YYYY HH:mm')
            );
            // lí do khẩn
            if (dataClone?.default_urgency?.id === 2) {
                setValue('isShowReasonUrgency', true);
                setValue('urgency_reason', dataClone?.urgency_reason);
            }
            if(dataClone?.start_date) {
            setValue('start_date', convertDateToShow(dataClone.start_date));
            }
            if(dataClone?.end_date) {
            setValue('end_date', convertDateToShow(dataClone.end_date));
            }
            
            if (dataClone?.is_daily) {
              setValue('frequency', listOptionAction[0]);
            } else {
              const type = listOptionAction.find(item => item.value === dataClone.type);
              setValue('frequency', type);
          }
            // Set expect_work_result từ dataClone
            const expectWorkResult = dataClone?.expect_work_result || dataClone?.clone_request?.expect_work_result;
            if (expectWorkResult) {
                setValue('expect_work_result', expectWorkResult);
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
                convertDateStringToLocal(dataDeadline, 'DD/MM/YYYY HH:mm')
            );
            setValue(
                'bas_from_date',
                convertDateStringToLocal(dataBasFromDate, 'DD/MM/YYYY HH:mm:ss')
            );
            if (!isPlanned) setMinDeadline(new Date());
            clearErrors('date_assigned');
            dispatch(actionResetDeadline());
            // deadline auto-filled from BE suggestion
            setIsUserChangeDeadline(false);
        }
        if (!dataDeadline && !dataClone?.name_request) {
            setValue('date_assigned', '');
        }
    }, [statusConfig]);

    useEffect(() => {
        setValue('sla_normal', sla_normal ? `${sla_normal}h` : '');
        // Set performance_standard value (including 0) when it exists, empty string when undefined/null
        if (performance_standard !== null && performance_standard !== undefined) {
            setValue('performance_standard', Number(performance_standard), { shouldValidate: false, shouldDirty: false });
        } else {
            setValue('performance_standard', null, { shouldValidate: false, shouldDirty: false });
        }
        setValue('counter_unit_name', counter_unit_name ? counter_unit_name : '');
    }, [sla_normal, performance_standard, counter_unit_name]);
    useEffect(() => {
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        // Nếu đang clone, giữ nguyên giá trị từ dataClone
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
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
    }, [listAssignDepartment, dataClone]);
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
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
        if (listUserAssign?.length > 0) {
            const adminUserInfo = listUserAssign.find((item) => item.is_admin);
            if (!_.isEmpty(adminUserInfo)) {
                setValue('user_id', convertObjectValue(adminUserInfo, true));
            }
        }
    }, [listUserAssign, dataClone]);

    useEffect(() => {
        // Chỉ set user_id nếu không có dataClone (không phải đang clone)
        if (!_.isEmpty(dataClone?.name_request)) {
            return; // Đang clone, không override user_id
        }
        
        const { isGetDefaultAssign } = statusPerson;
        if (isGetDefaultAssign && dataDefaultAssignUser) {
            const { user_id = false } = dataDefaultAssignUser;
            if (user_id) {
                setValue('user_id', convertObjectValue(user_id, true));
                dispatch(actionResetAssignUser());
                clearErrors('user_id');
            }
        }
    }, [statusPerson, dataClone]);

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
        <div style={{ display: 'flex', gap: 12, paddingTop: 0, justifyContent: 'flex-end' }}>
            <DownloadButton onClick={handleClickDownLoad} iconStyle={{ marginRight: '4px' }} />
            <PopupImportFile title='Tải lên file excel' />
        </div>
    );

    const getType = (type) => {
        switch (type) {
            case PATH_ROUTE.newCreateProfile:
                return 'cms';
            case PATH_ROUTE.createBusiness:
                return 'task';
            case PATH_ROUTE.createServices:
                return 'service_desk';
            case PATH_ROUTE.createSubrequest:
                return 'task';

            default:
                return '';
        }
    };

    const handleClickSave = async (params) => {
        // If user manually changed deadline, validate holiday before submit
        // try {
        //     if (isUserChangeDeadline) {
        //         const deadlineLocal = getValues('date_assigned');
        //         if (deadlineLocal) {
        //             const deadlineUtc = convertDateStringLocalToISOUTC(deadlineLocal);
        //             const payload = {
        //                 data: {
        //                     login: userInfo?.login || userInfoAruze?.login,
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
        if (params.isSaveTemplate) {
            if (!params.name_clone || params.name_clone.trim() === '') {
                return toastFail('Chưa nhập tên biểu mẫu');
            }
            if (params.name_clone && params.name_clone.trim() !== '') {
                try {
                    const type = getType(
                        location?.pathname.split('/')[2] === 'create-sub-request'
                            ? PATH_ROUTE.createSubrequest
                            : location?.pathname,
                    );
                    const payload = {
                        data: {
                            login: userInfo?.login || userInfoAruze?.login,
                            params: { type },
                        },
                        key: 'request.template',
                        method: 'get_list',
                    };
                    const response = await commonApi(payload);
                    const templates = response?.data?.result?.DATA?.records || [];
                    const isDuplicate = templates.some(temp => 
                        temp.name === params.name_clone.trim()
                    );
                    if (isDuplicate) {
                        return toastFail('Trùng tên biểu mẫu');
                    }
                } catch (error) {
                    console.error('Error checking template name:', error);
                }
            }
        }
        
        if (params?.errorsFile?.length > 0) {
            setError('filesError', {
                type: 'manual',
                message: 'Vui lòng xóa file lỗi',
            });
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
                onClickSave({
                    ...params,
                    report_period_id: params.reportPeriod?.id || '',
                    monthly_period_id: params.planPeriod?.id || '',
                    yearly_period_id: params.yearPeriod?.id || '',
                    kpi_id: params.kpi_id?.id || '',
                });
            }
        } else {
            if (checkProcessWorkFlow) {
                setTypeDialog('viewFlow');
                setVisibleDialog(true);
                setCheckProcessWorkFlow(false);
                setDataPayload(params);
                return;
            }
            onClickSave({
                ...params,
                report_period_id: params.reportPeriod?.id || '',
                monthly_period_id: params.planPeriod?.id || '',
                yearly_period_id: params.yearPeriod?.id || '',
                kpi_id: params.kpi_id?.id || '',
            });
        }
    };
    const handleCancelWork = () => {
        reset(dataItem);
        const backLocation = location?.state?.backLocation;
        const backUrl = location?.state?.backUrl; // fallback legacy
        if (backLocation) {
            history.push(backLocation);
        } else if (backUrl) {
            history.push(backUrl);
        } else {
            history.goBack();
        }
    };

    useEffect(() => {
        reset(dataItem);
    }, []);

    const listDefaultUrgency = [
        {
            id: 1,
            value: '1',
            label: 'Mức độ ưu tiên - Thường',
        },
        {
            id: 2,
            value: '2',
            label: 'Mức độ ưu tiên - Khẩn cấp',
        },
    ];

    const handleImpact = (index, item) => {
        setActiveImpact(item?.value);
        setValue('isShowPasswordDocument', false);
        setValue('password_document', '');
        if (item?.id === 3) {
            setValue('isShowPasswordDocument', true);
        }
        setValue('default_impact', item);
    };
    const handleUrgency = (index, item) => {
        setActiveUrgency(item?.value);
        setValue('isShowReasonUrgency', false);
        setValue('urgency_reason', '');

        if (item?.id === 2) {
            setValue('isShowReasonUrgency', true);
        }
    };

    // Set Breadcrumb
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

    const userID = watch('user_id');
    const assignDepartmentId = watch('assign_department_id');
    const selectedYearPeriod = watch('yearPeriod');
    const selectedPlanPeriod = watch('planPeriod');
    const selectedReportPeriod = watch('reportPeriod');
    const selectedKPI = watch('chi_tieu_kpi');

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

    const onChangePassword = (name, val) => {
        setValue(name, val);
    };

    const onBlurPropsNumberOfArtifacts = event =>{
        //urgency always === 1
        handleGetDeadLine('1', categoryId ,event?.target?.value);
    };

    return (
        <PageComponent
            showAll
            handleSubmit={handleSubmit}
            onClickSave={handleClickSave}
            showFotter={false}
        >
            <LoadingHelper onCloseDialog={() => { }} openDialog={statusWork.isLoading || isLoading} />

            {typeDialog === 'viewFlow' && (
                <ViewFlowProcess
                    openDialog={visibleDialog}
                    closeDialog={() => setVisibleDialog(false)}
                    typeDialog={typeDialog}
                    dataPayload={dataPayload}
                />
            )}

            <Box className={classes.containerBox}>
                <Grid item xs={12} className={classes.headerBox}>
                    <Box className={classes.headerBox1}>
                        <Box flex={1} style={{ display: 'flex', 'align-items': 'center', gap: '40px' }}>
                            <Typography className={classes.heading}>{t('tao_moi_giao_viec')}</Typography>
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
                        <Box>{eleRight}</Box>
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
                                style={{marginBottom: '16px'}}
                            >
                                <Box>
                                    <Grid 
                                        container 
                                        spacing={2} 
                                        style={{
                                            marginTop: '0'
                                        }}
                                    >
                                        <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                            <SelectWithPagination
                                                id='service_id'
                                                require
                                                label={t('nhom_chuc_nang')}
                                                placeholder={t('chon_nhom_chuc_nang_nhiem_vu')}
                                                handleChange={onChangeService}
                                                value={watch('service_id')}
                                                control={control}
                                                name='service_id'
                                                error={_.get(errors, 'service_id', '')}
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
                                                    customApi: getServiceInfoApi,
                                                    transformData: (response) => {
                                                        const records = response?.data?.result?.list_service || [];
                                                        return convertDataList(records);
                                                    },
                                                    buildParams: (page, limit, search) => ({
                                                        login: userInfoAruze.login,
                                                        limit,
                                                        page,
                                                        department_id: userInfoAruze?.department_id,
                                                        check_config_request_rule: true,
                                                        ...(search ? { key_word: search, keyword: search } : {}),
                                                    }),
                                                    errorMessage: 'Đã có lỗi khi lấy danh sách chức năng nhiệm vụ'
                                                }}
                                            />
                                        </Grid>
                                        <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
                                            <NewTopicTreeSelect
                                                require
                                                handleChange={onChangeTheme}
                                                control={control}
                                                serviceId={watch('service_id')}
                                                name='type_id'
                                                id='type_id'
                                                typeMenu='task'
                                                error={_.get(errors, 'type_id', '')}
                                                styleLabel={{
                                                    fontSize: 14,
                                                    fontWeight: 500,
                                                    marginBottom: 12
                                                }}
                                                closeIconPosTop={13}
                                            />
                                        </Grid>
                                        <Grid item md={4} xs={12} style={{padding: '12px 8px'}}>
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
                                                            },
                                                        }
                                                    },
                                                }}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>
                                {!_.isEmpty(watch('attributes')) && (
                                    <Box mb={1} mt={1} className='attr'>
                                        <Grid>
                                            <Box>
                                                <Grid container spacing={2}>
                                                    <Fields
                                                        style={{ maxWidth: '100% !important' }}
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
                                        </Grid>
                                    </Box>
                                 )}
                                <Box>
                                    {/* Đơn vị thực hiện + Người thực hiện */}
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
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
                                            
                                        </Grid>
                                        <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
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
                                                    department_id: watch('assign_department_id')?.id
                                                }}
                                                ref={userRef}
                                            />
                                        </Grid>
                                        {!watch('isFrequency') && 
                                            <Grid item xs={12} md={4} className='wrap-deadline' style={{padding: '12px 8px'}}>
                                                <DatePickerHelper
                                                    className={classes.serviceId}
                                                    id='date_assigned'
                                                    requireSignal
                                                    require
                                                    title={t('dead_line_yeu_cau')}
                                                    placeholder={t('dd/mm/yyyy  HH:mm')}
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
                                        }
                                    </Grid>
                                </Box>
                                <Box>
                                    {/* Đơn vị thực hiện + Người thực hiện */}
                                    <Grid container spacing={2}>
                                        {
                                            (!watch('isFrequency') && sla_normal && performance_standard >= 0) ? (
                                                <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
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
                                                <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
                                                    <TextFieldDefault
                                                        title={'Đơn vị tính'}
                                                        control={control}
                                                        name="counter_unit_name"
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
                                                <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
                                                    <NumericInputField
                                                        title='Số lượng'
                                                        control={control}
                                                        require
                                                        type='number'
                                                        placeholder='Nhập số lượng'
                                                        // handleOnChange={budGetAdvance}
                                                        name={'number_of_artifacts'}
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
                                        <Grid item xs={12} md={4} style={{padding: '12px 8px'}}>
                                            <NumericInputField
                                                key={`performance_standard_${performance_standard}`}
                                                title={'Định mức hiệu suất tiêu chuẩn'}
                                                control={control}
                                                name="performance_standard"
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
                                                <Typography style={{ color: colors.redC1, fontSize: 12, marginTop: 4 }}>
                                                    Định mức hiệu suất tiêu chuẩn đang được cài đặt = 0, click{' '}
                                                    <a
                                                        href={`${PATH_ROUTE.createMapping}/${assignment_rule_config_id}`}
                                                        style={{ color: colors.blueC1, textDecoration: 'underline', cursor: 'pointer' }}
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
                                        {/* TODO: BE sẽ xử lý logic phần này sau */}
                                        {/*<Grid item md={4} xs={12} style={{padding: '12px 8px'}}>*/}
                                        {/*    <SelectFieldDefault*/}
                                        {/*        id='muc_tieu'*/}
                                        {/*        label='Mục tiêu'*/}
                                        {/*        placeholder='Chọn mục tiêu'*/}
                                        {/*        control={control}*/}
                                        {/*        handleChange={() => {}}*/}
                                        {/*        dataOption={[]}*/}
                                        {/*        name='muc_tieu'*/}
                                        {/*        styles={{*/}
                                        {/*            control: (base, state) => ({*/}
                                        {/*                ...base,*/}
                                        {/*                marginTop: 12,*/}
                                        {/*                borderRadius: 8,*/}
                                        {/*                minHeight: 40,*/}
                                        {/*                border: `1px solid ${state.isFocused ? '#B3CFE7' : '#e3e3e3'} !important`,*/}
                                        {/*            }),*/}
                                        {/*        }}*/}
                                        {/*    />*/}
                                        {/*</Grid>*/}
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
                                                            // padding: '4px 0px 7px 15px',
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
                                                    value={getValues('s_user_id')}
                                                    error={_.get(errors, 's_user_id', '')}
                                                    labelMarginBottom={12}
                                                    disabled={!watch('partner_department_id')?.id}
                                                    params={{
                                                        partner_department_id: watch('partner_department_id'),
                                                    }}
                                                    apiConfig={{
                                                        customApi: userDepartment2Api,
                                                        transformData: (response) => {
                                                            const records = response?.data?.result?.DATA?.list_user || [];
                                                            return convertDataList(records);
                                                        },
                                                        buildParams: (page, limit, search) => {
                                                            const partnerDeptId = getValues('partner_department_id')?.id;
                                                            if (!partnerDeptId) return null;
                                                            return {
                                                                login: userInfoAruze.login,
                                                                params: {
                                                                    limit,
                                                                    page,
                                                                    partner_department_id: partnerDeptId,
                                                                    ...(search ? { keyword: search } : {}),
                                                                }
                                                            };
                                                        },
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
                                                        placeholder='dd/mm/yyyy  HH:mm'
                                                        control={control}
                                                        name='bas_from_date'
                                                        error={_.get(errors, 'bas_from_date', '')}
                                                        defaultValue={watch('bas_from_date')}
                                                        handleChangeDate={handleChangeDateCreate}
                                                        minDate={new Date()}
                                                        disableReactHookFormValidation={true}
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

                                {/* Tạo công việc định kỳ */}
                                <Box className={classes.columnItem}>
                                    <WorkRepeat
                                        className={classes.columnItemChild}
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
                                handleChangeFile={props.handleChangeFile}
                                createSuccess={createSuccess}
                                handleOnChangeText={handleOnChangeText}
                                dataClone={dataClone}
                            />
                        </div>
                    </Grid>

                    {/* RIGHT COLUMN */}
                    <Grid item xs={12} md={4}>
                        <Grid className={classes.listGroup}>
                            <div className={classes.title}>Thông tin bổ sung</div>
                            <Grid xs={12} className={classes.gridGroup}>
                                <Typography className={classes.title_1}>
                                    {t('phan_loai_thong_tin')}
                                </Typography>
                                <Box className={classes.group}>
                                    {listOptionImpact?.length > 0 &&
                                        listOptionImpact.map((item, index) => {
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
                                        handleOnChange={onChangePassword}
                                        textDefault={getValues().password_document}
                                        error={errors}
                                        title={t('mat_khau_mo_tai_lieu')}
                                        isRequire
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

                    {/* Footer */}
                    <FooterRequest
                        control={control}
                        isSaveTemplate={isSaveTemplate}
                        handleCancelWork={handleCancelWork}
                        handleSaveTemplate={handleSaveTemplate}
                        isCreateFrequence={isCreateFrequence}
                    />
                </Grid>
            </Box>
        </PageComponent>
    );
};

export default NewWorkComponent;
