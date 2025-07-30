import React, { memo, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Checkbox, FormControlLabel, Grid, Typography } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
    convertDateStringLocalToISOUTC,
    convertDateStringToLocal,
    convertObjectValue,
} from '@constants/shared';
import DepartmentSelectComponent from '@commons/share/DepartmentSelectComponent';
import { TextFieldDefault } from '@helpers/';
import { useParams } from 'react-router';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { toastFail } from '@commons/utils';
import TopicTreeSelect from '@commons/share/TopicTreeSelect';
import { DatePickerHelper } from '@helpers/index';
import { getListDepartmentApi } from '@services/apis/department';
import { getUserInfoAruze } from '@commons/storage';
import * as userAction from '@actions/user';
import moment from 'moment';
import { useFieldArray } from 'react-hook-form';
import { actionResetAssignUser, getDefaultAssignUser } from '@services/actions/personnel';
import { getAssignUserApi } from '@services/apis/user';
import { actionResetDeadline, getDeadline } from '@services/actions/config';
import { searchApi } from '@services/apis/search';
import { commonApi, getRequestTypeCodeApi } from '@services/apis/common';
import { resetWork } from '@services/actions/work';
import AttributeValueSelect from '@commons/share/AttributeValueSelect';
import SelectionProjectFilter from '@commons/share/SelectionProjectFilter';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import { useTranslation } from 'react-i18next';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import NumericInputField from '@helpers/CommonDialog/NumericInput';

const convertDataOptionTrueFormat = (option) => {
    return {
        id: option.id,
        value: option.name,
        label: option.name,
    };
};
const ProfileInfomation = (props) => {
    // danh sách người tiếp nhận
    const { t } = useTranslation();
    const [listDepartment, setListDepartment] = useState([]);
    const listUserAssign = useSelector((state) => state.user.dataAssignUser);
    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? convertDataListDetail(listUserAssign, true)
        : [];
    const login = getUserInfoAruze()?.login;
    const dispatch = useDispatch();
    const classes = useStyles();
    const { id } = useParams();
    const {
        dataCreateProfile,
        handleChangeFilterProfile,
        errors,
        control,
        getValues,
        onChangeSearch,
        isSearching,
        setValue,
        state,
        resetField,
        handleSearchListFundCode,
        setError,
        clearErrors,
        setErrorElementId,
        typePage,
        serviceChangeID,
        paramsSearch,
        dataListSearchProfile,
        getDeadLineRequest,
        listProfile,
        watch,
    } = props;
    const isFund = getValues()?.is_fund ? true : false;
    const [listAttribute, setListAttribute] = useState([]);

    //
    const [isTrueWL, setIsTrueWL] = useState(true);
    const [serviceId, setServiceId] = useState(null);
    const [typeId, setTypeId] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [checkTypeNotWF, setCheckTypeNotWF] = useState(false);
    const [checkDuplicateType, setCheckDuplicateType] = useState(null);
    // params search user
    const [isSearchingUser, setIsSearchingUser] = useState(false);
    const [isGetSearchUser, setIsGetSearchUser] = useState(false);
    const [paramsSearchUser, setParamsSearchUser] = useState(null);
    const [dataListSearchUser, setDataListSearchUser] = useState();
    //
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    const statusConfig = useSelector((state) => state.config.status);
    const workStatus = useSelector((state) => state.work.status);
    const statusPerson = useSelector((state) => state.personnel.status);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);

    //search
    const statusSearch = useSelector((state) => state.search.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const detailWork = useSelector((state) => state?.work?.dataWorkDetailContent);
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const dataDetail = useSelector((state) => state?.scheduleRequest.detailSchedule);
    const dataSearchCommon = useSelector((state) => state.common.dataSearch);

    const statusCommon = useSelector((state) => state.common.status);
    const statusTheme = useSelector((state) => state.theme.status);
    // nhóm chức năng options
    const listService = useSelector((state) => state.config.dataConfigInfo?.list_service);
    const listConvertConfig = Array.isArray(listService) && convertDataList(listService, false);
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataList(dataSearch, false)
            : listConvertConfig;
    // nhóm chủ đề options
    const listTheme = useSelector((state) => state.theme.dataListTheme);
    const dataSearchTheme = useSelector((state) => state.theme.dataSearch) || [];
    const listConvertDataSearchTheme = statusTheme.isGetSearch ? dataSearchTheme : listTheme;
    // nhóm loại công việc
    const listServices = useSelector((state) => state?.config?.dataServiceConfig);
    const listServiceOption = convertDataList(listServices, true);
    const statusCategory = useSelector((state) => state.category.status);
    const dataSearchCategory = useSelector((state) => state.category.dataSearch);
    const listCategory = useSelector((state) => state.category.dataListCategory);
    const listConvertCategory = listCategory && convertDataList(listCategory);
    const listConvertDataSearchCategory =
        !_.isEmpty(dataSearchCategory) && statusCategory.isGetSearch
            ? convertDataList(dataSearchCategory)
            : listConvertCategory;
    //  nhóm thuộc tính
    const attributesList = useSelector((state) => state.configTopic.listAttributes);
    const isGetListAttribute = useSelector(
        (state) => state?.configTopic?.status?.isGetListAttribute
    );
    const listNewAttribute =
        Array.isArray(attributesList.attribute) && attributesList.attribute.length > 0
            ? attributesList.attribute
            : [];
    const listConvertAttribute =
        listNewAttribute.length > 0
            ? listNewAttribute.map((item) => {
                  return {
                      id: item?.attribute_id,
                      label: item?.attribute,
                      value: item?.attribute_id,
                      isFund: !item?.is_required,
                      value_ids:
                          Array.isArray(item?.value_ids) &&
                          item?.value_ids?.length > 0 &&
                          item?.value_ids.map((v) => {
                              return convertObjectValue(v);
                          }),
                  };
              })
            : [];
    useEffect(() => {
        if (typePage === 'schedule' && !_.isEmpty(dataDetail)) {
            let listAtt = dataDetail.attributes?.map((item) => {
                return {
                    id: item.id,
                    label: item.name,
                    value: item.id,
                };
            });
            setListAttribute(listAtt);
        } else {
            setValue('attributes', listConvertAttribute);
            if (listConvertAttribute?.length > 0) {
                setValue('isAttribute', true);
            } else {
                setValue('isAttribute', false);
            }
            setListAttribute(listConvertAttribute);
        }
    }, [typePage, dataDetail, attributesList]);

    // nhóm hồ sơ cũ
    const budgetRecods = useSelector((s) => s.work.listFundCode);
    const listBudgetRecords = budgetRecods?.DATA;
    const listSearch = useSelector((s) => s.work.dataSearchFundCode);
    const dataSearchListFundCode = listSearch?.DATA;
    // const listBudgetRecordsConvert =
    //   Array.isArray(listBudgetRecords) && listBudgetRecords.length > 0
    //     ? listBudgetRecords.map((item) => {
    //         return {
    //           id: item.id,
    //           label: item.name,
    //           value: item.id,
    //         };
    //       })
    //     : [];

    // const listBudgetRecordsSearch =
    //   Array.isArray(dataSearchListFundCode) && dataSearchListFundCode.length > 0
    //     ? dataSearchListFundCode.map((item) => {
    //         return {
    //           id: item.id,
    //           label: item.name,
    //           value: item.id,
    //         };
    //       })
    //     : listBudgetRecordsConvert;
    // set value detail
    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = processWorkResponse?.DATA?.DATA;
    useEffect(() => {
        if (processWork && Object.keys(processWork).length > 0)
            return handleSetDetailValue(processWork);
    }, [processWork, listAttribute]);

    useEffect(() => {
        if (dataDetail && typePage === 'schedule') {
            if (!_.isEmpty(dataDetail)) {
                setValue('service_id', convertDataOptionTrueFormat(dataDetail.service));
                setValue('type_id', convertDataOptionTrueFormat(dataDetail.request_type));
                setValue('category_id', convertDataOptionTrueFormat(dataDetail.category));
                setValue(
                    'partner_department_id',
                    convertDataOptionTrueFormat(dataDetail.department)
                );
                dataDetail.attributes.map((item, index) => {
                    setValue(
                        `attributes.${index}.attribute`,
                        convertDataOptionTrueFormat(
                            item?.attribute_value ? item?.attribute_value : item
                        )
                    );
                });
            }
        }
    }, [dataDetail, typePage, listServiceOption]);

    const handleSetDetailValue = (data) => {
        const {
            attribute_value_ids = [],
            fund_lines,
            service_id = {},
            request_type = {},
            category_id,
        } = data;
        const detailService = convertObjectValue(service_id, true);
        const detailType = convertObjectValue(request_type, true);
        const detailCategory = convertObjectValue(category_id, true);
        setValue('service_id', detailService);
        setValue('type_id', detailType);
        setValue('category_id', detailCategory);
        getDepartmentWithTypeId(detailType?.id);
        if (id && Array.isArray(fund_lines) && fund_lines?.length > 0) {
            if (
                fund_lines[0]?.fund_id &&
                fund_lines[0]?.fund_id?.id &&
                fund_lines[0]?.fund_id.name
            ) {
                setValue('fund_info', fund_lines[0]?.fund_id?.name);
            }
        }
        if (Array.isArray(listAttribute) && listAttribute?.length > 0) {
            listAttribute.map((item, index) => {
                const detail = attribute_value_ids?.find((att) => att?.attribute?.id === item?.id);
                if (_.isEmpty(detail)) return;
                setValue(`attributes.${index}.attribute`, convertObjectValue(detail, true));
            });
        }
        // time out handler refresh data clone cms
        setTimeout(() => {
            dispatch(resetWork());
        }, 2000);
    };

    // thay dôỉ logic để tránh bị cache
    useEffect(() => {
        if (processWork) {
            const {
                assign_department_id = {},
                user_id = {},
                request_type = {},
                deadline_date = '',
            } = processWork;

            const detailUser = convertObjectValue(user_id, true);
            const detailDepartment = convertObjectValue(assign_department_id, true);
            const deadline = convertDateStringToLocal(deadline_date);
            setValue('user_id', detailUser);
            setValue('department_id', detailDepartment);
            setValue('deadline_date', deadline);
            if (request_type?.undefined) {
                setValue('isNotWorkflow', true);
            } else {
                setValue('isNotWorkflow', false);
            }
            if (processWork?.type?.code !== 'cms') {
                setValue('is_fund', undefined);
                setValue('isAdvance', undefined);
                clearErrors('budget_lines');
                clearErrors('short_name');
                clearErrors('fund_reason_id');
            }
            const detailTheme =
                Array.isArray(listTheme) && listTheme?.length > 0
                    ? listTheme.find((i) => i.id === processWork?.request_type?.id)
                    : null;
            if (processWork?.type?.code === 'cms') {
                setValue('is_fund', detailTheme?.is_fund);
            }
        }
    }, [processWork, listTheme]);

    useEffect(() => {
        if (!id) {
            handleRefresh();
        }
    }, [id]);

    const handleRefresh = () => {
        setValue('service_id', null);
        setValue('type_id', null);
        setValue('category_id', null);
        setValue('fund_info', null);
    };

    useEffect(() => {
        if (
            !id &&
            Array.isArray(listConvertAttribute) &&
            listConvertAttribute?.length > 0 &&
            Object.keys(detailWork).length <= 0
        ) {
            listConvertAttribute.map((item, index) => {
                setValue(`attributes.${index}.attribute`, null);
            });
        }
    }, [id, attributesList]);
    const isReadOnly = id ? true : false;
    const [valueSearch, setValueSearch] = React.useState('');
    const handleOnBlur = (e, val) => {
        if (val) {
            setValueSearch(val);
            handleSearchListFundCode(val);
        } else {
            handleChangeFilterProfile('fund_info', '');
            clearErrors('fund_info');
        }
    };

    React.useEffect(() => {
        const isSearchSuccess = workStatus?.isSearchFundCodeSuccess;
        if (isSearchSuccess) {
            const listNameBudget =
                Array.isArray(dataSearchListFundCode) && dataSearchListFundCode?.length > 0
                    ? dataSearchListFundCode.map((i) => i.name)
                    : [];
            if (valueSearch !== '') {
                const isExist = listNameBudget.includes(valueSearch);
                if (!isExist) {
                    handleChangeFilterProfile('fund_info', '');
                    setError('fund_info', {
                        type: 'manual',
                        message: t('ho_so_nay_khong_ton_tai'),
                    });
                } else {
                    const isFundInfo = dataSearchListFundCode.find((i) => i.name === valueSearch);
                    handleChangeFilterProfile('fund_info', isFundInfo);
                    clearErrors('fund_info');
                }
            }
        }
        if (workStatus.isRequestInfo) {
            const item = convertObjectValue(detailWorkV2?.DATA?.DATA?.project_id);
            setValue('project_id', item);
        }
    }, [workStatus]);
    const handleChangeService = (event) => {
        handleChangeFilterProfile('service_id', event);
        setValue('type_id', '');
        setValue('category_id', '');
        // to do check not workflow
        dispatch(userAction.resetAssignUser());
        setValue('user_id', null);
        setValue('department_id', null);
        setValue('isNotWorkflow', false);
        setValue('deadline_date', 'none');
    };
    const [topicsWithPOCode, setTopicsWithPOCode] = useState([]);
    const [isLoadingPOCode, setIsLoadingPOCode] = useState(false);
    const selectedTopic = watch('type_id');

    // Fetch topics with PO code when component mounts
    const fetchTopicsWithPOCode = async () => {
        setIsLoadingPOCode(true);
        try {
            const payload ={
                data: {

                },
            }
            getRequestTypeCodeApi(payload).then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                setTopicsWithPOCode(result || []);
            });
            
        } catch (error) {
            setTopicsWithPOCode([]);
        } finally {
            setIsLoadingPOCode(false);
        }
    };

    useEffect(() => {
        fetchTopicsWithPOCode();
    }, []);

    // Check if selected topic requires PO code
    const isRequirePOCode = useMemo(() => {
        return !isLoadingPOCode && topicsWithPOCode.includes(selectedTopic?.data?.code);
    }, [selectedTopic, topicsWithPOCode, isLoadingPOCode]);

    // Update isRequirePOCode field in form when requirement changes
    useEffect(() => {
        // Set the form field that controls validation
        setValue('isRequirePOCode', isRequirePOCode);
        
        if (!isRequirePOCode) {
            clearErrors('po_code');
            // Reset po_code value when not required
            setValue('po_code', null);
        }
    }, [isRequirePOCode, clearErrors, setValue]);

    const getDepartmentWithTypeId = (id) => {
        const payload = {
            key_word: '',
            limit: 20,
            login,
            model: 'hr.department',
            modelName: 'department',
            request_type_id: id ? +id : false,
            type_menu: 'cms',
        };
        searchApi(payload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', list_result = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataListDescription(list_result);
                    setListDepartment(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };
    // const getDepartmentList = async (request_type_id) => {
    //     try {
    //         const payload = {
    //             limit: 20,
    //             login,
    //             page: 1,
    //             request_type_id:request_type_id?+request_type_id: false
    //         };
    //         const response = await getListDepartmentApi(payload);
    //         const { data = {} } = response;
    //         const { result = {} } = data;
    //         const { RESULT = '', list_department = [] } = result;
    //         if (RESULT === 'SUCCESS') {
    //             const newData =
    //                 list_department?.length > 0 ? convertDataListDescription(list_department) : [];
    //             setListDepartment(newData);
    //         }
    //     } catch (error) {
    //         toastFail(error?.data?.message ? error?.data?.message : 'Đã có lỗi xảy ra');
    //         console.error(error);
    //     }
    // };

    // useEffect(() => {
    //     getDepartmentList();
    // }, []);
    useEffect(() => {
        if (listUserAssign?.length > 0) {
            const adminUserInfo = listUserAssign.find((item) => item.is_admin);
            if (!_.isEmpty(adminUserInfo)) {
                setValue('user_id', convertObjectValue(adminUserInfo, true));
            }
        }
    }, [listUserAssign]);

    const handleChangeDepartment = (event) => {
        if (event?.value) {
            const payload = {
                login: login,
                assign_department_id: Number(event?.value),
                project_management_id: false,
                limit: 20,
                page: 1,
                get_admin: true,
                default_urgency: '1',
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
            };
            dispatch(userAction.getAssignUser(payload));
            getAssignUserInfo(event?.value);
        } else {
            dispatch(userAction.resetAssignUser());
        }
        // Fix bug #5984 Để trống dealine để user tự nhập
        //getDeadLineRequest({department_id:event?.value,default_urgency:dataCreateProfile.default_urgency})
        setValue('deadline_date', '');
        setValue('user_id', null);
    };
    const getAssignUserInfo = (department_id) => {
        dispatch(
            getDefaultAssignUser({
                login,
                category_id: +getValues()?.category_id?.id,
                department_id: +department_id,
                type_id: +getValues()?.type_id?.id,
                request_type: 'cms',
                attribute_ids: [],
                attribute_value_ids: [],
                unit_code_id: false,
            })
        );
    };
    const listViewDepartments =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listDepartment;
    const isShowFieldNotWorkflow = watch('isNotWorkflow');

    const handleChangeUser = (event) => {
        if (event?.detail) {
            if (event?.detail?.department_id) {
                const newDetail = {
                    id: event?.detail?.department_id,
                    name: event?.detail?.department_name,
                    code: event?.detail?.department_code,
                };
                const departmentUser = convertObjectValue(newDetail);
                setValue('department_id', departmentUser);
            } else setValue('department_id', '');
        }
    };
    useEffect(() => {
        if (statusCategory.isGetListCategory) {
            if (listCategory?.length === 1) {
                const newData = convertObjectValue(listCategory[0]);
                setValue('category_id', newData);
                handleChangeFilterProfile('category_id', newData);
            }
        }
    }, [statusCategory]);

    const { fields } = useFieldArray({
        control,
        name: 'attributes',
    });

    useEffect(() => {
        const { isGetDefaultAssign } = statusPerson;
        if (isGetDefaultAssign && dataDefaultAssignUser) {
            const { user_id = false } = dataDefaultAssignUser;
            if (user_id) {
                setValue('user_id', convertObjectValue(user_id, true));
                dispatch(actionResetAssignUser());
                clearErrors('user_id');
            }
        }
    }, [statusPerson]);

    const getSearchUser = (payload) => {
        getAssignUserApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT, MESSAGE, list_user = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_user, true);
                    setDataListSearchUser(newData);
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien')
                    );
                }
            })
            .catch((errors) => {
                toastFail(t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien'));
                console.error(errors);
            })
            .finally(() => {
                setIsGetSearchUser(true);
                setIsSearchingUser(false);
            });
    };

    const onChangeSearchUser = (data) => {
        const { inputValue = '' } = data;
        if (inputValue) {
            setIsSearchingUser(true);
            const payload = {
                login: login,
                assign_department_id: Number(getValues()?.department_id?.id),
                project_management_id: false,
                limit: 20,
                page: 1,
                get_admin: true,
                default_urgency: '1',
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
                name: inputValue,
            };
            setParamsSearchUser(payload);
        }
        if (_.isEmpty(inputValue)) {
            setIsGetSearchUser(false);
            setIsSearchingUser(false);
            setParamsSearchUser(null);
            setDataListSearchUser([]);
        }
    };
    useEffect(() => {
        if (paramsSearchUser) {
            const timeOutId = setTimeout(() => {
                getSearchUser(paramsSearchUser);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchUser]);

    const listOptionsUserAssign =
        !_.isEmpty(dataListSearchUser) && isGetSearchUser
            ? dataListSearchUser
            : listConvertUserAssign;

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline) {
            const date =
                convertDateStringToLocal(dataDeadline) !== 'Invalid date'
                    ? convertDateStringToLocal(dataDeadline)
                    : null;
            setValue('deadline_date', date);
            dispatch(actionResetDeadline());
            clearErrors('deadline_date');
        }
    }, [statusConfig]);

    const handleChangeAttribute = async (index, event, item) => {
        handleChangeFilterProfile('attributes', {
            position: index,
            value_id: event,
            attribute: item,
        });
        const currentData = { ...dataCreateProfile };
        currentData.list_attribute_value_id[index] = event && event?.id ? +event?.id : null;

        getDeadLineRequest({
            department_id: getValues()?.department_id?.id,
            default_urgency: dataCreateProfile.default_urgency || '1',
            attribute_value_ids: currentData.list_attribute_value_id,
        });
        checkHaveWL();
    };
    useEffect(() => {
        if (dataCreateProfile) {
            setTypeId(dataCreateProfile?.type_id);
            setCategoryId(dataCreateProfile?.category_id);
            setServiceId(dataCreateProfile?.service_id);
        }
    }, [dataCreateProfile]);
    const checkHaveWL = () => {
        if (
            typeId &&
            serviceId &&
            categoryId &&
            dataCreateProfile?.list_attribute_value_id.filter((item) => item)?.length ===
                fields?.length &&
            isGetListAttribute
        ) {
            const payload = {
                data: {
                    login: login,
                    params: {
                        type_id: dataCreateProfile?.type_id,
                        category_id: dataCreateProfile?.category_id,
                        attribute_ids: fields.map((val) => val?.value),
                        attribute_value_ids: dataCreateProfile?.list_attribute_value_id,
                        department_id: null,
                    },
                },
                key: 'request.request',
                method: 'has_workflow',
            };
            commonApi(payload).then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setIsTrueWL(DATA);
                    setValue('isNotWorkflow', !DATA);
                    if (DATA) {
                        setValue('user_id', null);
                        setValue('department_id', null);
                        setValue('deadline_date', '');
                    }
                }
            });
        } else {
            setIsTrueWL(true);
            !checkTypeNotWF && setValue('isNotWorkflow', false);
            setValue('user_id', null);
            setValue('department_id', null);
            setValue('deadline_date', '');
        }
    };
    useEffect(() => {
        checkHaveWL();
    }, [typeId, serviceId, categoryId, fields]);

    const handleChangeProject = (event) => {
        setValue('project_id', event);
    };
    const [isChecked,setIsChecked] = useState(false);
    const dataServiceId = watch('service_id');

    const isShowCheckBox = useMemo(() => {
        return dataServiceId?.label?.includes('08');
    }, [dataServiceId]);

    // Xử lý khi chọn chủ đề
    const handleChangeType = async (event) => {
        setIsTrueWL(true);
        handleChangeFilterProfile('type_id', event);
        setValue('is_fund', event?.is_fund);

        //check chọn lại chủ đề đã chọn trước
        if (checkDuplicateType?.data?.id !== event?.data?.id) {
            setValue('category_id', '');
        }
        setCheckDuplicateType(event);

        getDepartmentWithTypeId(event?.id);
        if (!event?.is_fund) {
            clearErrors('budget_lines');
            clearErrors('fund_reason_id');
            clearErrors('short_name');
            setValue('isAdvance', false);
            setErrorElementId('name_request');
        }

        // Reset các giá trị liên quan
        Array.isArray(listConvertAttribute) &&
            listConvertAttribute.map((_, index) => {
                setValue(`attributes.${index}.attribute`, '');
            });
        dispatch(userAction.resetAssignUser());
        setValue('user_id', null);
        setValue('department_id', null);
        setValue('deadline_date', '');
        
        // Clear and reset PO code when changing topic
        setValue('po_code', null);
        clearErrors('po_code');
        
        // Reset isRequirePOCode until the check is performed
        setValue('isRequirePOCode', false);

        if (event?.data?.undefined) {
            setValue('isNotWorkflow', true);
            setCheckTypeNotWF(true);
        } else {
            setValue('isNotWorkflow', false);
            setCheckTypeNotWF(false);
        }
    };

    return (
        <Box className={classes.root}>
            {/* <Typography className={classes.heading}>Thông tin hồ sơ</Typography> */}
            <Grid item container className={classes.listInfomation}>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            require
                            placeholder={t('chon_nhom_chuc_nang')}
                            label={t('nhom_chuc_nang')}
                            handleChange={handleChangeService}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            control={control}
                            dataOption={isSearching ? [] : listConvertDataSearchService}
                            name="service_id"
                            error={_.get(errors, 'service_id', '')}
                            isDisable={isReadOnly}
                            id="service_id"
                        />
                    </Box>
                </Grid>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <NewTopicTreeSelect
                            require
                            handleChange={handleChangeType}
                            control={control}
                            readOnly={!getValues('service_id')?.value}
                            serviceId={watch('service_id')}
                            name='type_id'
                            id='type_id'
                            typeMenu={'cms'}
                            error={_.get(errors, 'type_id', '')}
                            isDisable={isReadOnly}
                        />
                    </Box>
                </Grid>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            require
                            placeholder={t('chon_loai_cong_viec')}
                            label={t('loai_cong_viec')}
                            control={control}
                            readOnly={getValues('type_id')?.value ? false : true}
                            handleChange={(event) =>
                                handleChangeFilterProfile('category_id', event)
                            }
                            onChangeSearch={_.debounce(onChangeSearch, 200)}
                            isSearching={isSearching}
                            dataOption={isSearching ? [] : listConvertDataSearchCategory}
                            name="category_id"
                            error={_.get(errors, 'category_id', '')}
                            isDisable={isReadOnly}
                            id="category_id"
                        />
                    </Box>
                </Grid>
            </Grid>

            {/* new field for cms has not workflow */}
            <Grid className={classes.listInfomationAttributes}>
                <Grid
                    md={4}
                    xs={12}
                    className={classes.gridSelectProject}
                    style={{ minHeight: 57 }}
                >
                    <Box className={classes.boxSelect}>
                        <ProjectTreeSelect
                            control={control}
                            // value={watch(`project_id`)}
                            handleChange={handleChangeProject}
                            is_check_cms={true}
                            active={true}
                        />
                    </Box>
                </Grid>
                {(getValues()?.type_id || getValues()?.request_type?.id)&& categoryId &&
                    Array.isArray(fields) &&
                    fields?.length > 0 &&
                    fields.map((item, index) => {
                        return (
                            <Grid md={4} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <AttributeValueSelect
                                        require={!item?.isFund}
                                        label={item?.label}
                                        placeholder={`Chọn ${item?.label}`}
                                        handleChange={(event) =>
                                            handleChangeAttribute(index, event, item)
                                        }
                                        control={control}
                                        dataOption={item?.value_ids ? item?.value_ids : []}
                                        name={`attributes.${index}.attribute`}
                                        isDisable={isReadOnly}
                                        error={_.get(errors, `attributes.${index}.attribute`, '')}
                                        value={getValues(`attributes.${index}.attribute`)}
                                    />
                                </Box>
                            </Grid>
                        );
                    })}
                {id && isFund && dataCreateProfile && dataCreateProfile?.related_fund_id ? (
                    <Grid md={4} xs={12} className={classes.GridFiled}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title={t('ho_so_ngan_sach_lien_quan')}
                            placeholder={t('nhap_ma_ho_so_ngan_sach_lien_quan')}
                            control={control}
                            name="fund_info"
                            disabled={isReadOnly}
                            handleOnBlur={handleOnBlur}
                            requireSignal
                            // handleOnChange={(_,val)=>onChangeSearch({fieldName:"fund_info",inputValue:val})}
                            error={_.get(errors, 'fund_info', '')}
                        />
                        {/* <SelectFieldDefault
              isNoLabel={false}
              label="Hồ sơ liên quan"
              placeholder="Mã hồ sơ"
              control={control}
              name="fund_info"
              onChangeSearch={_.debounce(onChangeSearch, 100)}
              handleChange={(event) => {
                handleChangeFilterProfile('fund_info', event);
              }}
              dataOption={listBudgetRecordsSearch}
              isSearching={isSearching}
              isDisable={isReadOnly}
            /> */}
                    </Grid>
                ) : !id && isFund ? (
                    <Grid md={4} xs={12} className={classes.GridFiled}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title={t('ho_so_ngan_sach_lien_quan')}
                            placeholder={t('nhap_ma_ho_so_ngan_sach_lien_quan')}
                            control={control}
                            name="fund_info"
                            disabled={isReadOnly}
                            handleOnBlur={handleOnBlur}
                            requireSignal
                            error={_.get(errors, 'fund_info', '')}
                            // handleOnChange={(_,val)=>onChangeSearch({fieldName:"fund_info",inputValue:val})}
                            isSuggest={true}
                            titleSuggest={t(
                                'chi_ap_dung_khi_trinh_ho_so_thay_doi_noi_dung_so_voi_ho_so_da_duoc_phe_duyet'
                            )}
                        />
                        {/* <SelectFieldDefault
              isNoLabel={false}
              label="Hồ sơ liên quan (không bắt buộc)"
              placeholder="Mã hồ sơ"
              control={control}
              name="fund_info"
              onChangeSearch={_.debounce(onChangeSearch, 100)}
              handleChange={(event) => {
                handleChangeFilterProfile('fund_info', event);
              }}
              dataOption={listBudgetRecordsSearch}
              isSearching={isSearching}
              isDisable={isReadOnly}
            /> */}
                    </Grid>
                ) : null}
            </Grid>
            {
                isShowCheckBox && 
                <FormControlLabel
                    className={classes.checkedCustom}
                    control={
                            <Checkbox
                            icon={<img src={borderCheckBox} alt="" />}
                            checkedIcon={<img src={iconChecked} alt="" />}
                            checked={isChecked}
                            />
                    }
                    label={t('Giá trị trước/ sau thuế')}
                    onChange={() => setIsChecked(!isChecked)}
                />
            }
            <Grid item container className={classes.listInfomation}>
                {isChecked && (
                    <Grid md={4} xs={12} className={classes.GridFiled}>
                        {/* <TextFieldDefault
                            isNoLabel={false}
                            title='Giá trị trước thuế'
                            placeholder='Nhập giá trị sau thuế'
                            control={control}
                            name='pre_tax_value'
                            disabled={isReadOnly}
                        /> */}
                        <NumericInputField
                          title='Giá trị trước thuế'
                          placeholder='Nhập giá trị sau thuế'
                          requireSignal
                          control={control}
                          type="number"
                          name={'pre_tax_value'}
                          isInteger
                          decimalPlaces={0}
                          disabled={isReadOnly}
                        />
                    </Grid>
                )}
                {isChecked && (
                    <Grid md={4} xs={12} className={classes.GridFiled}>
                        <NumericInputField
                          title='Giá trị sau thuế'
                          placeholder='Nhập giá trị sau thuế'
                          requireSignal
                          control={control}
                          type="number"
                          name={'after_tax_value'}
                          isInteger
                          decimalPlaces={0}
                          disabled={isReadOnly}
                        />
                    </Grid>
                )}
            </Grid>
            {(isShowFieldNotWorkflow || !isTrueWL) && (
                <Grid item container className={classes.listInfomation}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            {/* <SelectFieldDefault
                                require
                                placeholder="Chọn đơn vị phê duyệt"
                                label="Đơn vị phê duyệt"
                                handleChange={handleChangeDepartment}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                control={control}
                                dataOption={isSearching ? [] : listViewDepartments}
                                name="department_id"
                                error={_.get(errors, 'department_id', '')}
                                isDisable={isReadOnly}
                                id="department_id"
                                readOnly={getValues('type_id')?.value && getValues('category_id')?.value ? false : true}
                            /> */}
                            <DepartmentSelectComponent
                                require
                                placeholder={t('chon_don_vi_phe_duyet')}
                                label={t('don_vi_phe_duyet')}
                                handleChange={handleChangeDepartment}
                                control={control}
                                name="department_id"
                                error={_.get(errors, 'department_id', '')}
                                isDisable={isReadOnly}
                                id="department_id"
                                readOnly={
                                    getValues('type_id')?.value && getValues('category_id')?.value
                                        ? false
                                        : true
                                }
                                filter_conditions={{
                                    approval_permission: true,
                                }}
                                value={getValues()?.department_id}
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require
                                // placeholder="Chọn người phê duyệt"
                                label={t('nguoi_phe_duyet')}
                                control={control}
                                handleChange={handleChangeUser}
                                readOnly={true}
                                dataOption={isSearchingUser ? [] : listOptionsUserAssign}
                                onChangeSearch={_.debounce(onChangeSearchUser, 100)}
                                isSearching={isSearchingUser}
                                name="user_id"
                                error={_.get(errors, 'user_id', '')}
                                isDisable={true}
                                id="user_id"
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelectDateLine}>
                            <DatePickerHelper
                                id="deadline_date"
                                require
                                requireSignal
                                isNoLabel={false}
                                placeholder={t('chon_dead_line_yeu_cau')}
                                title={t('dead_line_yeu_cau')}
                                control={control}
                                // handleChangeDate={(e) =>handleChangeDeadline(e)}
                                name="deadline_date"
                                error={_.get(errors, 'deadline_date', '')}
                                selectTimeStamp
                                defaultValue={getValues().deadline_date}
                                minDate={new Date()}
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}
            {isRequirePOCode && (
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title={t('PO Code')}
                            placeholder={t('Nhập mã PO')}
                            control={control}
                            name="po_code"
                            require={isRequirePOCode}
                            error={isRequirePOCode ? _.get(errors, 'po_code', '') : ''}
                            isDisable={isLoadingPOCode || isReadOnly}
                            inputProps={{
                                pattern: '[a-zA-Z0-9]*',
                                maxLength: 150,
                            }}
                        />
                    </Box>
                </Grid>
            )}
        </Box>
    );
};

ProfileInfomation.propTypes = {
    handleChangeFilterProfile: PropTypes.func,
    onChangeSearch: PropTypes.func,
    isSearching: PropTypes.bool,
};

export default memo(ProfileInfomation);
