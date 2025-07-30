import React, { useEffect, useState } from 'react';

import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import useStyles from './styles';
import {
    Box,
    Divider,
    Grid,
    LinearProgress,
    TextField,
    Typography,
    Collapse,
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
import { convertProperty } from '@commons/utils';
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
    const statusWork = useSelector((state) => state.work.status);
    const statusCommon = useSelector((state) => state.common.status);
    const statusTheme = useSelector((state) => state.theme.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);
    const themes = useSelector((state) => state.theme.dataListTheme);
    const dataSearchTheme = useSelector((state) => state.theme.dataSearch) || [];
    const statusSearch = useSelector((state) => state.search.status);
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    // fix bug bas from date;
    const dataBasFromDate = useSelector((state) => state.config.dataBasFromDate);
    const statusConfig = useSelector((state) => state.config.status);
    const statusUnitCode = useSelector((state) => state.unitCode.status);
    const dataCommon = useSelector((state) => state.common.dataCommon);

    const listTemplate = getTemplate('service_desk') || [];
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);
    const statusPeronal = useSelector((state) => state.personnel.status);

    const [errorElementId, setErrorElementId] = useState('');
    const [isLoadingCommon, setIsLoadingCommon] = useState(false);
    const [isProject, setIsProject] = React.useState(false);
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataPayload, setDataPayload] = useState(null);
    const [minDeadline, setMinDeadline] = React.useState(new Date());
    const [isDisabledDateAssign, setIsDisabledDateAssign] = React.useState(false);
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

    const userRef = React.useRef();
    const refDepartment = React.useRef();

    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        clearErrors,
        register,
        reset,
        methods,
        getValues,
        setValue,
        setError,
        resetField,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const listConvertUnitCode = dataListUnitCode ? convertDataList(dataListUnitCode, true) : [];
    const listConvertConfig = listService && convertDataList(listService, false);
    const listConvertCategory = listCategory && convertDataList(listCategory);

    // get asssign department info
    const listConvertAssignDepartment =
        listAssignDepartment && convertDataList(listAssignDepartment, true);
    // nguoi thuc hien
    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? convertDataListDetail(listUserAssign, true)
        : [];

    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
        ? convertDataListDescription(listDepartmentByServiceId)
        : listConvertDepartment;

    // data search
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataListDetail(dataSearch, false)
            : listConvertConfig;

    const listConvertDataSearchTheme = statusTheme.isGetSearch ? dataSearchTheme : themes;

    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? convertDataListDescription(dataSearch)
            : listConvertCategory;
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;

    const listConvertDataSearchPersonnel =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserAssign;

    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'service_desk',
    };
    const [isSearching, setIsSearching] = React.useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
    const [isUnitCode, setIsUnitCode] = React.useState(false);
    const [oldNameRequest, setOldNameRequest] = useState('');
    const [oldRequestTextValidate, setOldRequestTextValidate] = useState('');

    const loadingWork = statusWork.isLoading;

    const closeDialog = () => {
        setVisibleDialog(false);
        setDataPayload(null);
        setTypeDialog('');
    };

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                if (paramsSearch.modelName === 'topic') {
                    const { getListSearchThemeGroupBy } = themeActions;
                    return dispatch(
                        getListSearchThemeGroupBy({
                            keyword: paramsSearch?.key_word,
                            service_ids: [parseInt(serviceChangeServiceID)],
                            limit: 100, // todo next page select
                            page: 1,
                            type_menu: 'service_desk',
                        })
                    );
                }
                return dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);
    const onChangeSearch = (params) => {
        const selected = getValues(params.fieldName);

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

    const onChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        setValue('date_assigned', '');
        handleChangeService(data);
        refDepartment.current.handleGetData({ service_ids: data?.id });
        refDepartment.current.resetPage();
    };
    const onChangeTheme = (data) => {
        setValue('category_id', '');
        setValue('date_assigned', '');
        handleChangeTheme(data);
    };

    const handleSaveTemplate = (e) => {
        setIsSaveTemplate(!isSaveTemplate);
        setValue('isSaveTemplate', !isSaveTemplate);
    };

    const handleClickAssignDepartment = (data) => {
        handleChangeAssignDepartment(data);
        // setValue('user_id', null)
        // userRef.current.getListUser({department_id:data?.id ?? false})
        userRef.current.resetPage();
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
        // if(!isProject){
        //     refDepartment.current.handleGetData({user_id:d?.value || undefined})
        // }
    };

    const handleCheckUnitCode = (unitCode) => {
        setIsUnitCode(!isUnitCode);
        setValue('isUnitCode', !isUnitCode);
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

    useEffect(() => {
        if (!_.isEmpty(dataClone?.name_request)) {
            reset(dataClone);
            if (oldNameRequest && oldNameRequest.trim() !== '') {
                setValue('name_request', oldNameRequest);
            }
            if (oldRequestTextValidate && oldRequestTextValidate.trim() !== '') {
                setValue('request_text', oldRequestTextValidate);
                setValue('request_text_validate', oldRequestTextValidate);
            }
            setValue('isUnitCode', requireUnitCode);
            if (dataClone?.default_urgency?.id === 2) {
                setValue('isShowReasonUrgency', true);
                setValue('urgency_reason', dataClone?.urgency_reason);
            }
        }
    }, [dataClone]);

    useEffect(() => {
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
    }, [listAssignDepartment]);

    useEffect(() => {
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
    }, [listUserAssign]);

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
            setValue(
                'date_assigned',
                convertDateStringToLocal(dataDeadline, 'DD/MM/YYYY HH:mm:ss')
            );
            setIsDisabledDateAssign(true);
            setValue(
                'bas_from_date',
                convertDateStringToLocal(dataBasFromDate, 'DD/MM/YYYY HH:mm:ss')
            );
            setMinDeadline(moment(dataDeadline).format('YYYY-MM-DD HH:mm:ss'));
            clearErrors('date_assigned');
            dispatch(actionResetDeadline());
        }
        if (!dataDeadline) {
            setIsDisabledDateAssign(false);
            setValue('date_assigned', '');
        }
    }, [statusConfig]);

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

    const handleCancelWork = () => {
        history.push(PATH_ROUTE.businessCompleted);
    };
    useEffect(() => {
        handleRefresh();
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

    React.useEffect(() => {
        const isSearch = statusCommon?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);

    React.useEffect(() => {
        const isSearchThemeService = statusTheme?.isLoading;
        if (!isSearchThemeService) {
            setIsSearching(false);
        }
    }, [statusTheme]);
    const handleChangeProject = () => {
        setValue('project_managerment_id', '');
        setValue('assign_department_id', '');
        setValue('default_urgency', '');
        setValue('milestone_id', '');
        setValue('user_id', '');
        setValue('date_assigned', '');
        clearErrors('assign_department_id');
        clearErrors('project_managerment_id');
        clearErrors('milestone_id');
        clearErrors('date_assigned');

        setValue('isProject', !isProject);
        setIsProject(!isProject);
    };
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
    //              method: getMethod(key)
    //         }))
    //       };
    //     //  sử dụng search filed
    //   const handleSearch = (data) => {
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
    //       }, 1000);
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
    //             actionCommonSearchRequest({
    //               data: payloadSearch,
    //               key: paramsSearchCommon.key === 'res.users' ? 'bas.project.management' : paramsSearchCommon.key,
    //               method: getMethod(paramsSearchCommon.key),
    //             })
    //           );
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
    const onSubmit = (values) => {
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
    const userID = watch('user_id');
    return (
        <>
            <PageComponent showAll onClickSave={onSubmit} handleSubmit={handleSubmit}>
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
                    <Box style={{ background: '#FFFFFF', borderRadius: 10, padding: 16 }}>
                        <ListTaskComponent // danh sach tac vu
                            onCloseDialog={handleClose}
                            openDialog={open}
                            listTask={dataSubTask}
                        />
                        <Box className={classes.rootHeader}>
                            <Box className={classes.rootTitle}>
                                <Typography className={classes.heading}>
                                    {t('dich_vu_ho_tro')}
                                </Typography>
                                <Box
                                    display={'flex'}
                                    width={'60%'}
                                    justifyContent={'flex-end'}
                                    alignItems={'center'}
                                >
                                    <BoxHeader
                                        styleBox={{ width: '54%' }}
                                        eleType='linkPopOver'
                                        // eleTitle='Dịch vụ hỗ trợ'
                                        eleLeft={t('danh_sach_template')}
                                        noPaddingHorizontal
                                        dataOptions={dataOptions}
                                        onCLickLink={handleCloneWork} // todo clone
                                        flex='flex-end'
                                    />
                                    <Box marginLeft={2}>
                                        <ButtonAccept
                                            title={t('luong_xu_ly')}
                                            styleCustom={styleCustom}
                                            type='submit'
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
                                                id='service_id'
                                                require
                                                isNoLabel={false}
                                                control={control}
                                                register={register}
                                                handleChange={onChangeService}
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                dataOption={listConvertDataSearchService}
                                                label={t('nhom_chuc_nang')}
                                                placeholder={t('chon_nhom_chuc_nang')}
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
                                                typeMenu={'service_desk'}
                                                error={_.get(errors, 'type_id', '')}
                                            />
                                            {/* <SelectFieldDefault
                                        id="type_id"
                                        require
                                        isNoLabel={false}
                                        control={control}
                                        register={register}
                                        handleChange={onChangeTheme}
                                        dataOption={listConvertDataSearchTheme}
                                        isSearching={isSearching}
                                        readOnly={getValues('service_id')?.value ? false : true}
                                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                                        label='Chủ đề'
                                        placeholder='Chọn chủ đề'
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
                                                control={control}
                                                register={register}
                                                handleChange={handleChangeCategory}
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                dataOption={listConvertDataSearchCategory}
                                                label={t('loai_cong_viec')}
                                                readOnly={
                                                    getValues('type_id')?.value ? false : true
                                                }
                                                placeholder={t('chon_loai_cong_viec')}
                                                name='category_id'
                                                error={_.get(errors, 'category_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                            <Box style={{ display: 'flex' }}>
                                {/* <FormControlLabel
                        className={classes.checkedCustom}
                        onClick={(e) => handleCheckUnitCode(e)}
                        checked={isUnitCode}
                        name='isUnitCode'
                        control={<Checkbox  
                            icon={<img src={borderCheckBox} alt='' />} 
                            checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Chuyên quản"
                    /> */}
                            </Box>
                            <Collapse in={isUnitCode} timeout={800}>
                                <Box>
                                    <Grid item container>
                                        <Grid md={6} xs={12}>
                                            <Box className={classes.boxMargin}>
                                                <SelectFieldDefault
                                                    id='unit_code_id'
                                                    require
                                                    isNoLabel
                                                    placeholder={t('ma_don_vi_co_so')}
                                                    control={control}
                                                    handleChange={handleUnitCode}
                                                    isSearching={isSearching}
                                                    onChangeSearch={_.debounce(searchOnApi, 100)}
                                                    dataOption={
                                                        isSearching ? [] : listConvertUnitCode
                                                    }
                                                    label={t('chon_ma_don_vi_co_so')}
                                                    name='unit_code_id'
                                                    error={_.get(errors, 'unit_code_id', '')}
                                                />
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Collapse>
                            {/* Field array thuoc tinh */}
                            {!_.isEmpty(watch('attributes')) && (
                                <Grid className={classes.listInfomationAttributes}>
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
                            )}
                            <Box>
                                {/* <FormControlLabel
                        className={classes.checkedCustom}
                        onChange={(e) => handleChangeProject()}
                        name='isProject'
                        control={<Checkbox icon={<img src={borderCheckBox} alt='' />} 
                            checkedIcon={<img src={iconChecked} alt='' />} />}
                        label="Giao việc theo dự án"
                        checked={isProject} 
                    /> */}
                            </Box>
                            <Box>
                                <Grid item container>
                                    {isProject && (
                                        <Grid md={6} xs={12}>
                                            <Box className={classes.boxMargin}>
                                                <ProjectTreeSelect
                                                    control={control}
                                                    handleChange={() => {}}
                                                    error={_.get(errors, 'project_id', '')}
                                                    require
                                                />
                                            </Box>
                                        </Grid>
                                    )}
                                    <Grid md={isProject ? 6 : 4} xs={12}>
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
                                                    service_ids: getValues('service_id')?.id,
                                                    user_id: getValues().user_id?.id,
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
                                    <Grid md={isProject ? 6 : 4} xs={12}>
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
                                                error={_.get(errors, 'user_id', '')}
                                                value={userID ?? null}
                                                filter_conditions={{
                                                    department_id:
                                                        getValues().assign_department_id?.id,
                                                }}
                                                ref={userRef}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid
                                        md={isProject ? 6 : 4}
                                        xs={12}
                                        className={classes.gridDate}
                                    >
                                        <Box className={classes.boxMargin}>
                                            <DatePickerHelper
                                                id='date_assigned'
                                                requireSignal
                                                require
                                                placeholder={t('chon_dead_line_yeu_cau')}
                                                title={t('dead_line_yeu_cau')}
                                                control={control}
                                                name='date_assigned'
                                                disabled={!!getValues().date_assigned && isDisabledDateAssign}
                                                selectTimeStamp
                                                customPosition='top'
                                                error={_.get(errors, 'date_assigned', '')}
                                                minDate={minDeadline}
                                                defaultValue={getValues().date_assigned}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                            {isProject && (
                                <Box style={{ marginTop: 20 }}>
                                    <Grid container item>
                                        {/* <Grid md={6} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <SelectFieldDefault
                                        id='user_id'
                                        require
                                        isNoLabel={false}
                                        handleChange={handleClickUserId}
                                        control={control}
                                        isSearching={isSearching}
                                        onChangeSearch={handleSearch}
                                        label='Người thực hiện'
                                        placeholder='Chọn người thực hiện'
                                        name='user_id'
                                        error={_.get(errors, 'user_id', '')}
                                        dataOption={isLoadingCommon || isSearching ? [] : dataOption }
                                        isLoading={isLoadingCommon}
                                        handleFocus={() => handleFocus('user_id')}

                                    />
                                </Box>
                            </Grid> */}
                                        {/* <Grid md={6} xs={12} className={classes.gridDate}>
                                <Box className={classes.boxMargin}>
                                    <DatePickerHelper
                                        id="date_assigned"
                                        placeholder='Chọn deadline yêu cầu'
                                        title='Deadline yêu cầu'
                                        control={control}
                                        name='date_assigned'
                                        selectTimeStamp
                                        customPosition='top'
                                        error={_.get(errors, 'date_assigned', '')}
                                        minDate={new Date()}
                                        defaultValue={getValues().date_assigned}
                                    />
                                </Box>
                            </Grid> */}
                                    </Grid>
                                </Box>
                            )}
                            <Submit
                                control={control}
                                errors={errors}
                                onChangeSearch={onChangeSearch}
                                getValues={getValues}
                                setValue={setValue}
                                isDisabled={true}
                                id={id}
                                handleChangeUrgency={handleChangeUrgency}
                                dataClone={dataClone}
                            />
                            {getValues().isShowReasonUrgency && (
                                <TextFieldUrgencyReason
                                    name='urgency_reason'
                                    control={control}
                                    handleOnChange={() => {}}
                                    textDefault={getValues().urgency_reason}
                                    error={errors}
                                />
                            )}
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
        </>
    );
};

export default NewServiceComponent;
