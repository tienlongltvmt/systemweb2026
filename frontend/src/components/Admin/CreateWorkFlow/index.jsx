import React, { useEffect, useState, memo, useRef } from 'react';
import IconButton from '@material-ui/core/IconButton';
import AddIcon from '@material-ui/icons/Add';
import StageComponent from './stage';
import useStyles from './styles';
import { toastFail } from '@commons/utils';
import * as workFlowAction from '@actions/workflow';
import * as assginCodeAction from '@actions/assignCode';

import { Box, Grid, Tabs, Tab, Typography, Divider } from '@material-ui/core';
import { PageComponent, SelectFieldDefault, LoadingHelper } from '@helpers/index';
import { useForm } from 'react-hook-form';
import { convertObjectValue, getModelName } from '@constants/shared';
import * as _ from 'lodash';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import { convertDataListDescription, convertDataList } from '../../../constants/shared';
import { useHistory, useLocation, useParams } from 'react-router';
import GroupButton from '@helpers/GroupButton';
import DynamicAttribute from './selectDynamic';
import { PATH_ROUTE } from '@constants/pathRoute';
import CustomizedCheckedLabel from '@commons/Checked/CustomizedCheckedLabel';
import { TextFieldDefault } from '@helpers/index';
import TableHistory from './TableHistory';
import { commonApi } from '@services/apis/common';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
    PaperProps: {
        style: {
            maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
            width: 250,
        },
    },
};

const CreateWorkFlowComponent = (props) => {
    const classes = useStyles();
    const {
        onClickSave,
        listService,
        onChangeService,
        dataItem,
        listNewAttribute,
        isLoading,
        onChangeTheme,
        dataDefault,
        onChangeCategory,
        listDepartment,
        listDepartmentByServiceId,
        handleChangeAssignDepartment,
        defaultStage,
        stageFileds,
        setStageFileds,
        getTypeWorkFlow,
        setSelectFields,
        selectFields,
        serviceId,
        typeId,
        setFilterDepartment,
        filterDepartment,
        handlerViewData,
    } = props;
    statusConfigTopic;

    var selectedAttributes = [];
    const { ButtonOutLine, ButtonAccept } = GroupButton;
    const itemRef = useRef();
    const location = useLocation();
    const { state } = location;
    const statusWork = useSelector((state) => state.work.status);
    const statusWorkFlow = useSelector((state) => state.workFlow.status);
    const statusConfigTopic = useSelector((state) => state.configTopic.status);
    const loadingCreateWorkFlow = useSelector(
        (state) => state.workFlow.status.isLoadingCreateWorkflow
    );
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const dataSearchListDepartment = useSelector((state) => state.assignCode.dataSearchDepartment);
    const statusCreate = useSelector((state) => state.workFlow.status.isCreateWorkFlow);
    const dataType = useSelector((state) => state.configTopic.listConfigurationTopic);
    const dataCategoryRequest = useSelector((state) => state.workFlow.listCategoryVersion2);
    const statusSearch = useSelector((state) => state.search.status);
    const [defaultCodeWF, setDefaultCodeWF] = useState(null);
    const [type, setType] = useState(null);
    const [isSearching, setIsSearching] = React.useState(false);
    const [paramSearchStage, setParamSearchStage] = React.useState(null);
    const history = useHistory();
    const listNewDeparment = useSelector((state) => state.assignCode.ListDepartment);
    const listNewDeparmentInStage = useSelector((state) => state.assignCode.dataDepartmentInStage);
    const statusAssginCode = useSelector((state) => state.assignCode.status);
    const [dataSearchDepartment, setDataSearchDepartment] = useState(null);
    const [tab, setTab] = React.useState(0);
    const [dataSearchType, setDataSearchType] = React.useState();
    const [isChangeTheme, setIsChangeTheme] = React.useState(false);
    const [isPrivate, setIsPrivate] = React.useState(false);
    const [loading, setLoading] = useState(false);
    const { id } = useParams();
    const handleChangeTab = (event, newValue) => {
        setTab(newValue);
    };
    const getDetailWF = async (id) => {
        setLoading(true);
        const payload = {
            data: {
                id,
                params: {},
            },
            key: 'request.kind.line',
            method: 'get_data_for_detail',
        };
        const res = await commonApi(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = res.data.result.DATA;
            setType(state?.type);
            setDefaultCodeWF(data?.name);
            viewDetail(data?.general);
            handlerViewData(data?.general);
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Lấy thông tin chi tiết thất bại');
        }

        setLoading(false);
    };

    useEffect(() => {
        if (state?.item?.id || id) {
            getDetailWF(state?.item?.id || id);
        }
    }, [state, id]);
    const viewDetail = (data) => {
        const { service, category, subject, department, atrributes = [] } = data;

        if (service?.id) {
            setValue('service_id', convertObjectValue(service) ?? null);
        }
        if (category?.id) {
            setValue('category_id', convertObjectValue(category) ?? null);
        }
        if (subject?.id) {
            setValue('type_id', convertObjectValue(subject) ?? null);
        }
        if (department?.id) {
            setValue('assign_department_id', convertObjectValue(department) ?? null);
        }
        const filed =
            atrributes?.length > 0 &&
            atrributes?.map((attribute) => {
                return {
                    attribute_id: {
                        id: attribute?.id,
                        label:
                            attribute?.name && attribute?.code
                                ? `[${attribute?.code}] - ${attribute?.name}`
                                : attribute?.name,
                        value: attribute?.id,
                    },
                    value_ids:
                        Array.isArray(attribute?.values) && attribute?.values.length > 0
                            ? attribute?.values.map((valueAttribute) => valueAttribute.id)
                            : [],
                };
            });

        if (filed.length > 0) {
            setSelectFields(filed);
            filed.map((item, index) => {
                setValue(`optimize-${index}`, item?.attribute_id);
                setValue(`value-attribute-${index}`, item?.value_ids);
            });
        }
        // State private checkbox
        if (department?.id) {
            const isPrivate = data?.is_private ? true : false;
            setIsPrivate(isPrivate);
        }
    };

    const [open, setOpen] = React.useState(false);

    const handleClose = () => {
        setOpen(false);
        setLoading(false);
    };
    const listConvertDepartment =
        listNewDeparment.department_list &&
        convertDataListDescription(listNewDeparment.department_list);

    const listConvertDeparmentInStage =
        listNewDeparmentInStage.department_list &&
        convertDataList(listNewDeparmentInStage.department_list);
    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
        ? convertDataListDescription(listDepartmentByServiceId)
        : listConvertDepartment;

    const listConvertConfig = !_.isEmpty(listService)
        ? listService.map((item) => ({
              id: item.id,
              value: item.id,
              label: `[${item.code}] - ${item.name}`,
          }))
        : [];

    const listConvertDataCategoryRequest =
        !_.isEmpty(dataCategoryRequest) && dataCategoryRequest.DATA?.length > 0
            ? dataCategoryRequest.DATA.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : [];

    const listConvertDataType =
        !_.isEmpty(dataType) && dataType?.length > 0
            ? dataType.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : [];
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConvertConfig;
    const listConvertDataSearchCategoryRequest =
        !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
            ? dataSearch.map((item) => ({
                  id: item.id,
                  value: item.id,
                  label: `[${item.code}] - ${item.name}`,
              }))
            : listConvertDataCategoryRequest;

    const {
        formState: { errors },
        handleSubmit,
        control,
        reset,
        getValues,
        setValue,
        watch,
        setError,
        clearErrors,
        register,
    } = useForm({
        resolver: yupResolver(validate),
    });

    useEffect(() => {
        reset(dataItem);
    }, []);

    const { isCreateWork } = statusWork;
    useEffect(() => {
        if (!isLoading && isCreateWork) {
            reset(dataDefault);
        }
    }, [statusWork]);

    // useEffect(() => {
    //   setValue('attributes', listNewAttribute);
    // }, [listNewAttribute]);

    const handleChangeService = (data) => {
        setValue('type_id', '');
        setValue('category_id', '');
        selectFields.forEach((key, index) => {
            setValue(`optimize-${index}`, '');
            setValue(`value-attribute-${index}`, []);
        });
        setSelectFields([{ attribute_id: '', value_ids: [] }]);
        const stageFiledNew = stageFileds.map((item) => {
            const temp = {
                stage: item?.stage,
                steps: item?.steps.map((item) => ({
                    step: item?.step,
                    group: item?.group,
                    category_id: null,
                    department_id: item?.department_id,
                    atrributes:
                        item?.atrributes?.length > 0
                            ? [
                                  {
                                      attribute_id: '',
                                      value_ids: [],
                                  },
                              ]
                            : [],
                })),
            };
            return temp;
        });
        setStageFileds(stageFiledNew);
        setValue('stage', null);
        onChangeService(data);
    };
    const handleChangeTheme = (data) => {
        if (data?.value !== getValues('type_id')?.value) {
            if (_.isEmpty(data)) {
                setValue('category_id', '');
                setSelectFields([{ attribute_id: '', value_ids: [] }]);
            }
            selectFields.forEach((key, index) => {
                setValue(`optimize-${index}`, '');
                setValue(`value-attribute-${index}`, []);
            });
            setIsChangeTheme(true);
            onChangeTheme(data);
        }
    };

    useEffect(() => {
        setValue('attributes', listNewAttribute);
        if (listNewAttribute && listNewAttribute?.length > 0 && isChangeTheme) {
            const listCategory = listConvertDataSearchCategoryRequest.map((item) => item.value);
            const listAttribute = listNewAttribute.map((item) => item?.attribute_id);
            const newSelectFields = [];
            selectFields.map((item) => {
                listNewAttribute.map((itemAttribute) => {
                    if (item?.attribute_id?.id === itemAttribute.attribute_id) {
                        newSelectFields.push({
                            attribute_id: {
                                id: item?.attribute_id?.value,
                                value: item?.attribute_id?.value,
                                label: item?.attribute_id?.label,
                            },
                            value_ids: item?.value_ids,
                        });
                    }
                });
            });
            if (newSelectFields.length === 0) {
                newSelectFields.push({
                    attribute_id: '',
                    value_ids: [],
                });
            }
            const stageNew = stageFileds.map((item) => {
                const temp = {
                    stage: item?.stage,
                    steps: item.steps.map((itemSteps) => {
                        const atts = itemSteps?.atrributes.map((val) => {
                            if (listAttribute.includes(val?.attribute_id?.value)) return val;
                            else
                                return {
                                    attribute_id: '',
                                    value_ids: [],
                                };
                        });
                        const tmp = {
                            step: itemSteps?.step,
                            group: itemSteps?.group,
                            category_id: listCategory.includes(itemSteps?.category_id?.value)
                                ? itemSteps?.category_id
                                : null,
                            department_id: itemSteps?.department_id,
                            atrributes: itemSteps?.atrributes?.length > 0 ? atts : [],
                        };
                        return tmp;
                    }),
                };
                return temp;
            });
            setStageFileds(stageNew);
            setSelectFields(newSelectFields);
            setIsChangeTheme(false);
        }
    }, [listNewAttribute]);

    useEffect(() => {
        if (isChangeTheme) {
            const list = listConvertDataSearchCategoryRequest.map((item) => item.value);
            if (!list.includes(getValues('category_id')?.value)) {
                setValue('category_id', '');
            }
        }
    }, [listConvertDataSearchCategoryRequest]);

    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    let paramsSearchDefault = {
        login: userInfoAruze?.login,
        modelName: false,
        key_word: '',
        limit: 100,
        type_menu: 'cms',
    };
    const [searchKey, setSearchKey] = React.useState('');
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
            const timeOutId = setTimeout(() => {
                dispatch(searchActions.search({ ...paramsSearch }));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [searchKey]);

    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                dispatch(assginCodeAction.actionSearchListDepartment(dataSearchDepartment));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);

    React.useEffect(() => {
        if (paramSearchStage) {
            const timeOutId = setTimeout(() => {
                dispatch(workFlowAction.getListStageAction(paramSearchStage));
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramSearchStage]);

    React,
        useEffect(() => {
            if (statusWorkFlow.isLoadingGetListStage) {
                setIsSearching(false);
            }
        }, [statusWorkFlow]);

    React.useEffect(() => {
        if (statusAssginCode.isSearchDepartment) {
            setIsSearching(false);
        }
    }, [statusAssginCode]);

    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;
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
            if (fieldName === 'assign_department_id') {
                const payload = {
                    login: userInfoAruze?.login,
                    limit: 20,
                    page: 1,
                    filter_condition: {
                        keyword: inputValue,
                    },
                    // get_user_department: true,
                };
                return setDataSearchDepartment(payload);
            }
            if (fieldName.split('-')[0] === 'department') {
                delete filterDepartment.department_id;
                return setDataSearchDepartment({
                    ...filterDepartment,
                    filter_condition: {
                        keyword: inputValue,
                    },
                });
            }
            if (params.fieldName === 'type_id') {
                if (serviceId !== '') {
                    const payload = {
                        login: userInfoAruze?.login,
                        type_menu: 'cms',
                        limit: 100,
                        page: 1,
                        service_ids: [serviceId],
                        keyword: String(inputValue),
                        active: true,
                    };
                    return setDataSearchType(payload);
                } else {
                    return toastFail('Vui lòng chọn nhóm chức năng !');
                }
            }
            if (
                params.fieldName === 'category_id' ||
                params.fieldName.split('-')[0] === 'category'
            ) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_type: Number(getValues('type_id').value),
                });
            }
            setSearchKey(_.trim(String(params.inputValue)));
        }
        if (params.fieldName === 'stage') {
            setParamSearchStage({
                login: userInfoAruze?.login,
                data: {
                    keyword: params.inputValue ? String(params.inputValue) : '',
                },
            });
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            dispatch(searchActions.resetSearch());
            dispatch(assginCodeAction.actionResetSearchDepartment());
        }
    };
    useEffect(() => {
        if (dataSearchType) {
            const timeOutId = setTimeout(() => {
                getTypeWorkFlow(dataSearchType);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchType]);
    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);

    useEffect(() => {
        const isSearch = statusConfigTopic?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusConfigTopic]);

    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearchListDepartment) && statusAssginCode?.isSearchDepartment
            ? convertDataListDescription(dataSearchListDepartment.department_list)
            : listConvertDepartment;
    const listConvertSearchDepartmentInStage =
        !_.isEmpty(dataSearchListDepartment) && statusAssginCode?.isSearchDepartment
            ? convertDataList(dataSearchListDepartment.department_list)
            : listConvertDeparmentInStage;
    const handleClickAssignDepartment = (data) => {
        // khi chọn đv ở tt chung sẽ reset tất cả filed đơn vị trong stage
        const resetListDeparment =
            stageFileds?.length > 0
                ? stageFileds.map((item, index) => {
                      return {
                          stage: item.stage,
                          steps: item.steps.map((ele, key) => {
                              return {
                                  ...ele,
                                  department_id: null,
                              };
                          }),
                      };
                  })
                : [];
        setStageFileds(resetListDeparment);
        //

        handleChangeAssignDepartment(data);
        setValue('user_id', null);
        if (!data) {
            setIsPrivate(false);
        }
        // setFilterDepartment({...filterDepartment,department_id:data && data?.id ? data?.id : ''})
    };

    const handleAddFields = () => {
        setSelectFields([...selectFields, { attribute_id: '', value_ids: [] }]);
    };

    const handleRemoveFields = (index) => {
        const values = [...selectFields];
        values.splice(index, 1);
        setSelectFields(values);
        checkAttributeStage(values);
    };

    const listNewAttributeConvert =
        !_.isEmpty(listNewAttribute) && listNewAttribute?.length > 0
            ? listNewAttribute.map((item) => {
                  return {
                      id: item.attribute_id,
                      value: item.attribute_id,
                      label:
                          item.attribute && item.attribute_code
                              ? `[${item.attribute_code}] - ${item.attribute}`
                              : item.attribute,
                  };
              })
            : [];
    const convertAttribute =
        !_.isEmpty(listNewAttribute) &&
        listNewAttribute
            .map((ele) => {
                return ele.attribute_value;
            })[0]
            .map((item) => {
                return {
                    label: item?.attribute_value,
                    title:
                        item?.attribute_code && item?.attribute_value
                            ? `[${item?.attribute_code}] - ${item?.attribute_value}`
                            : item?.attribute_value,
                    id: item?.attribute_value_id,
                };
            });

    const handleChangeAttributeIDSelect = (index, value) => {
        const selected = [...selectFields];
        selected[index].attribute_id = value;
        selected[index].value_ids = [];
        setSelectFields(selected);
        checkAttributeStage(selected);
    };

    const checkAttributeStage = (selected) => {
        const newListStage = [...stageFileds];
        const isCheckListAttribute = selected.every((item) => !item.attribute_id);
        const currentStage =
            Array.isArray(newListStage) &&
            newListStage?.length > 0 &&
            newListStage?.map((item) => {
                return {
                    ...item,
                    steps: item.steps.map((ele) => {
                        return {
                            ...ele,
                            atrributes: ele?.atrributes.map((attribute) => {
                                const isExist = selected
                                    .map((i) => i.attribute_id?.id)
                                    .includes(attribute?.attribute_id?.id);
                                if (!isCheckListAttribute && isExist) {
                                    return { ...attribute };
                                }
                                return {
                                    attribute_id: '',
                                    value_ids: [],
                                };
                            }),
                        };
                    }),
                };
            });
        setStageFileds(() => currentStage);
    };
    const handleChangeAttributeSelect = (index, event) => {
        const {
            target: { value },
        } = event;

        const selected = [...selectFields];
        if (value[0] === 'all') {
            return;
        }
        selected[index].value_ids = value ? value.map((item) => item) : [];
        setSelectFields(selected);
    };
    const handleChangeAttributeSelectCustom = (index, option) => {
        const selected = [...selectFields];
        selected[index].value_ids =
            option.length > 0
                ? option.filter((item) => item.value !== 'all').map((item) => item.id)
                : [];
        setSelectFields(selected);
    };

    useEffect(() => {
        if (statusCreate == true) {
            history.push({
                pathname: PATH_ROUTE.workFlowDeclaration,
                state: !_.isEmpty(state) ? state?.filterListWorkFlow : null,
            });
            dispatch(workFlowAction.actionResetWorkflow());
        }
    }, [statusCreate]);

    const styleCustom = {
        button: {
            background: 'rgb(255, 194, 14)',
        },
        title: {
            color: '#ffffff',
        },
    };
    const styleCustomOutline = {
        button: {
            paddingRight: 4,
        },
    };
    const renderGroupButton = () => {
        return (
            <>
                <ButtonOutLine
                    title='Hủy bỏ'
                    styleCustom={styleCustomOutline}
                    onClick={() =>
                        history.push({
                            pathname: PATH_ROUTE.workFlowDeclaration,
                            state: !_.isEmpty(state) ? state.filterListWorkFlow : null,
                        })
                    }
                />
                <ButtonAccept title='Lưu' styleCustom={styleCustom} type='submit' />
            </>
        );
    };

    selectedAttributes =
        selectFields.length &&
        _.uniqBy(
            selectFields.map((att) => att.attribute_id),
            'id'
        );
    //api return init selectField.value_ids is [id, id]
    //=>expect: [{id, name, value}, {id, name, value}]
    //change [52, 53] to [{id: 52, name: ...}]
    const transferId = (initAttribute, listOptionAtttr) => {
        let result = [];

        if (initAttribute.length === listOptionAtttr.length) {
            //if init = listOptionAtttr => return listOptionAtttr. init: [1, 2],listOptionAtttr=[1,2]
            result = listOptionAtttr;
        } else {
            listOptionAtttr.map((item) => {
                if (initAttribute.includes(item.id)) {
                    result.push(item);
                }
            });
        }
        return result;
    };
    const wType = watch('type_id');
    const handleCheckEmptyAttributeValue = (data) => {
        if (data?.length <= 0) return false;
        return data?.some((item) => item?.attribute_id?.id && item?.value_ids?.length <= 0);
    };
    const onSubmit = (params) => {
        const isEmptyValueIds = handleCheckEmptyAttributeValue(selectFields);
        const IsErrorStage =
            stageFileds?.length === 1 &&
            stageFileds?.filter((item) => item?.stage?.id)?.length === 0;
        const isErrorInStages = stageFileds
            .filter((ele) => ele?.stage?.id)
            .some((i) => {
                const { steps = [] } = i;
                return steps.some((ele) => {
                    const { atrributes = [] } = ele;
                    const isEmptyValueIdsInStage = handleCheckEmptyAttributeValue(atrributes);
                    return (
                        !ele.category_id ||
                        !ele?.department_id ||
                        !ele?.step ||
                        isEmptyValueIdsInStage
                    );
                });
            });
        if (isEmptyValueIds) {
            setTab(0);
            toastFail('Vui lòng nhập đủ thông tin');
            return selectFields.forEach((item, index) => {
                if (item?.attribute_id?.id && item?.value_ids?.length <= 0) {
                    setError(`optimize-${index}`, { message: 'Vui lòng chọn giá trị thuộc tính' });
                }
            });
        }
        if (IsErrorStage) {
            setTab(1);
            return toastFail('Bạn phải khai báo ít nhất 1 giai đoạn');
        }
        if (isErrorInStages) {
            setTab(1);
            toastFail('Vui lòng nhập đủ thông tin');
            return stageFileds.forEach((item, position) => {
                const { steps = [], stage = {} } = item;
                const { id = false } = stage;
                if (id) {
                    steps.forEach((ele, index) => {
                        const { atrributes = [] } = ele;
                        const isEmptyValueIdsInStage = handleCheckEmptyAttributeValue(atrributes);
                        if (!ele.category_id) {
                            const name = `category-${position}-${index}-${id}`;
                            setError(name, { message: 'Vui lòng nhập đủ thông tin' });
                        }
                        if (!ele.department_id) {
                            const name = `department_id-${position}-${index}-${id}`;
                            setError(name, { message: 'Vui lòng nhập đủ thông tin' });
                        }
                        if (!ele.step) {
                            const name = `step-${position}-${index}-${id}`;
                            setError(name, { message: 'Vui lòng nhập đủ thông tin' });
                        }
                        if (isEmptyValueIdsInStage) {
                            atrributes.forEach((item, key) => {
                                if (item?.attribute_id?.id && item?.value_ids?.length <= 0) {
                                    const name = `optimize-${index}-${key}-${id}`;
                                    setError(name, { message: 'Vui lòng chọn giá trị thuộc tính' });
                                }
                            });
                        }
                    });
                }
            });
        }
        // Set isPrivate params
        onClickSave({ ...params, is_private: isPrivate, force_create: type === 'null' });
    };
    useEffect(() => {
        // clear error if choose attribute
        if (selectFields?.length > 0) {
            selectFields.forEach((_, index) => {
                clearErrors(`optimize-${index}`, { message: 'Vui lòng chọn giá trị thuộc tính' });
            });
        }
        if (stageFileds?.length > 0) {
            return stageFileds.forEach((item, position) => {
                const { steps = [], stage = {} } = item;
                const { id = false } = stage;
                if (id) {
                    steps.forEach((ele, index) => {
                        clearErrors(`category-${position}-${index}-${id}`);
                        clearErrors(`department_id-${position}-${index}-${id}`);
                        clearErrors(`step-${position}-${index}-${id}`);
                        ele?.atrributes.forEach((_, key) => {
                            clearErrors(`optimize-${index}-${key}-${id}`);
                        });
                    });
                }
            });
        }
    }, [selectFields, stageFileds]);
    return (
        <PageComponent showAll showFotter={false} onClickSave={onSubmit} handleSubmit={handleSubmit}>
            <Box
                style={{
                    backgroundColor: '#ffffff',
                    padding: '8px 16px',
                    borderRadius: '10px',
                    minHeight: '87vh',
                }}
            >
                <Typography className={classes.headerSearchTitle}>Khai báo luồng quy trình</Typography>
                <div style={{ marginBottom: 23 }}>
                    <div className={classes.tabStyles}>
                        <Tabs
                            value={tab}
                            onChange={handleChangeTab}
                            indicatorColor='primary'
                            textColor='primary'
                            variant='scrollable'
                            scrollButtons='auto'
                            aria-label='scrollable auto tabs example'
                            className={classes.TabsStyles}
                        >
                            <Tab
                                label='Thông tin chung'
                                keyTab={0}
                                className={classes.buttonTabStyles}
                            />
                            <Tab label='Giai đoạn' keyTab={1} className={classes.buttonTabStyles} />
                            {state?.type === 'edit' && (
                                <Tab
                                    label='Lịch sử'
                                    keyTab={2}
                                    className={classes.buttonTabStyles}
                                />
                            )}
                        </Tabs>
                    </div>
                    <Divider />
                </div>
                <LoadingHelper
                    onCloseDialog={handleClose}
                    openDialog={loadingCreateWorkFlow || loading}
                />
                {tab === 0 && (
                    <>
                        <Box className={classes.containerBox}>
                            <Box>
                                <Grid item container className={classes.listBoxFirst}>
                                    {type === 'edit' && (
                                        <Grid md={12} xs={12}>
                                            <Grid md={5} xs={12}>
                                                <Box className={classes.boxMargin}>
                                                    <TextFieldDefault
                                                        require
                                                        title='Mã luồng quy trình'
                                                        control={control}
                                                        name='code_workflow'
                                                        placeholder='Mã chức năng nhiệm vụ'
                                                        readOnly={true}
                                                        error={_.get(errors, 'code_workflow', '')}
                                                        disabled={true}
                                                        textDefault={defaultCodeWF}
                                                        requireSignal
                                                    />
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    )}
                                    <Grid md={5} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                isNoLabel={false}
                                                placeholder='Chọn nhóm chức năng'
                                                handleChange={handleChangeService}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                control={control}
                                                dataOption={listConvertDataSearchService}
                                                isSearching={isSearching}
                                                label='Nhóm chức năng'
                                                styleLabel={{
                                                    marginBottom: 12
                                                }}
                                                name='service_id'
                                                error={_.get(errors, 'service_id', '')}
                                                disabled={state?.type === 'edit' ? true : false}
                                                isDisable={state?.type === 'edit' ? true : false}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={5} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            {/* <SelectFieldDefault
                                                require
                                                isNoLabel={false}
                                                placeholder='Chọn chức năng nhiệm vụ'
                                                handleChange={handleChangeTheme}
                                                readOnly={serviceId === '' ? true : false}
                                                control={control}
                                                dataOption={listConvertDataType}
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                label='Chức năng nhiệm vụ'
                                                name='type_id'
                                                error={_.get(errors, 'type_id', '')}
                                                disabled={state?.type === 'edit' ? true : false}
                                                isDisable={state?.type === 'edit' ? true : false}
                                            /> */}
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
                                                    padding: '4px 26px 7px 15px',
                                                }}
                                                styleLabel={{
                                                    fontSize: 14,
                                                    fontWeight: 500,
                                                }}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={5} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                require
                                                isNoLabel={false}
                                                control={control}
                                                handleChange={onChangeCategory}
                                                isSearching={isSearching}
                                                readOnly={typeId === '' ? true : false}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                dataOption={
                                                    isSearching
                                                        ? []
                                                        : listConvertDataSearchCategoryRequest
                                                }
                                                label='Loại công việc'
                                                styleLabel={{
                                                    marginBottom: 12
                                                }}
                                                placeholder='Chọn loại công việc'
                                                name='category_id'
                                                error={_.get(errors, 'category_id', '')}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid md={5} xs={12}>
                                        <Box className={classes.boxMargin}>
                                            <SelectFieldDefault
                                                isNoLabel={false}
                                                handleChange={handleClickAssignDepartment}
                                                control={control}
                                                dataOption={
                                                    isSearching
                                                        ? []
                                                        : listConvertDataSearchDepartment
                                                }
                                                isSearching={isSearching}
                                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                                label='Đơn vị'
                                                styleLabel={{
                                                    marginBottom: 12
                                                }}
                                                placeholder='Đơn vị'
                                                name='assign_department_id'
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                                {/* mảng select dynamic */}
                                {Array.isArray(selectFields) && selectFields.map((selectField, index) => {
                                    return (
                                        <DynamicAttribute
                                            selectField={selectField}
                                            listNewAttribute={listNewAttribute}
                                            selectedAttributes={selectedAttributes}
                                            listNewAttributeConvert={listNewAttributeConvert}
                                            index={index}
                                            classes={classes}
                                            control={control}
                                            isSearching={isSearching}
                                            selectFields={selectFields}
                                            handleChangeAttributeSelectCustom={
                                                handleChangeAttributeSelectCustom
                                            }
                                            handleChangeAttributeIDSelect={
                                                handleChangeAttributeIDSelect
                                            }
                                            handleRemoveFields={handleRemoveFields}
                                            transferId={transferId}
                                            setSelectFields={setSelectFields}
                                            wType={wType}
                                            errors={errors}
                                            setValue={setValue}
                                        />
                                    );
                                })}
                                <Box style={{ paddingLeft: 5 }}>
                                    {getValues()?.assign_department_id?.id && (
                                        <CustomizedCheckedLabel
                                            label='Private'
                                            setChecked={setIsPrivate}
                                            checked={isPrivate}
                                        />
                                    )}
                                    {selectFields.length !== listNewAttributeConvert.length ? (
                                        <div className={classes.divIcon}>
                                            <Box>
                                                <IconButton
                                                    className={classes.boxIcon}
                                                    onClick={handleAddFields}
                                                    style={{ maxWidth: '150px' }}
                                                >
                                                    <AddIcon />
                                                </IconButton>
                                                Thêm mới thuộc tính
                                            </Box>
                                        </div>
                                    ) : null}
                                </Box>
                            </Box>
                        </Box>
                    </>
                )}
                {tab === 1 && (
                    <>
                        <StageComponent
                            handleChangeAttributeSelect={handleChangeAttributeSelect}
                            isSearching={isSearching}
                            onChangeSearch={onChangeSearch}
                            onChangeCategory={onChangeCategory}
                            listConvertDataSearchCategory={listConvertDataSearchCategoryRequest}
                            listConvertDataSearchDepartment={listConvertDataSearchDepartment}
                            listConvertDepartmentByServiceId={listConvertDepartmentByServiceId}
                            listConvertSearchDepartmentInStage={listConvertDataSearchDepartment}
                            handleClickAssignDepartment={handleClickAssignDepartment}
                            listNewAttributeConvert={listNewAttributeConvert}
                            listNewAttribute={listNewAttribute}
                            convertAttribute={convertAttribute}
                            defaultStage={defaultStage}
                            stageFileds={stageFileds}
                            setStageFileds={setStageFileds}
                            selectFields={selectFields}
                            setParamSearchStage={setParamSearchStage}
                            setSelectFields={setSelectFields}
                            transferId={transferId}
                            getValues={getValues}
                            setValue={setValue}
                            errors={errors}
                            control={control}
                            register={register}
                            type={type}
                            setType={setType}
                            setTab={setTab}
                        />
                    </>
                )}
                {tab === 2 && <TableHistory id={state?.item?.id} />}
                <Box
                    style={{
                        width: '83%',
                        marginTop: 32,
                        textAlign: 'center',
                        height: 40,
                        display: 'flex',
                        justifyContent: 'center',
                        gap: '12px',
                    }}
                >
                    {tab !== 2 && renderGroupButton()}
                </Box>
            </Box>
        </PageComponent>
    );
};

export default CreateWorkFlowComponent;
