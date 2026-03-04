import React, { memo, useEffect, useMemo, useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { Box,  Grid,  } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import {
    convertDataList,
    convertDataListDescription,
    convertDateStringLocalToISOUTC,
    convertDateStringToLocal,
    convertObjectValue,
} from '@constants/shared';
import { useParams, useLocation } from 'react-router';
import { toastFail } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import * as userAction from '@actions/user';
import moment from 'moment';
import { actionResetAssignUser, getDefaultAssignUser } from '@services/actions/personnel';
import { getAssignUserApi } from '@services/apis/user';
import { actionResetDeadline } from '@services/actions/config';
import { searchApi } from '@services/apis/search';
import { commonApi, getRequestTypeCodeApi } from '@services/apis/common';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import { useTranslation } from 'react-i18next';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import * as themeAction from '@actions/theme';
import Additional from '../Additional';
import TypographyCustom from '../TypographyCustom';
import Divider from '@newCommon/Divider';
import { colors } from '@constants/colors';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import AttributeValueSelect from '@commons/share/AttributeValueSelect';
import { useFieldArray } from 'react-hook-form';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getConfigInfoApi } from '@services/apis/config';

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
        setError,
        clearErrors,
        setErrorElementId,
        typePage,
        getDeadLineRequest,
        watch,
        setIsTrueWL,
        paramsSearchUser,
        setParamsSearchUser,
        setIsSearchingUser,
        setServiceId,
        setTypeId,
        setCategoryId,
        setCheckTypeNotWF,
        setIsLoadingBindingClone,
        typeId,
        categoryId,
        checkTypeNotWF,
        serviceId,
    } = props;
    const [listAttribute, setListAttribute] = useState([]);

    //
    const { fields } = useFieldArray({
            control,
            name: 'attributes',
        });

    const [checkDuplicateType, setCheckDuplicateType] = useState(null);
    // params search user
    //
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    const dataBasFromDate = useSelector((state) => state.config.dataBasFromDate);
    const performanceStandard = useSelector((state) => state.config.performance_standard);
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
    //loai ho so
    const listDocumentType = useSelector((state) => state.department.listDocumentType);
    const listDocumentTypeConfig =
        Array.isArray(listDocumentType) && convertDataList(listDocumentType, false);

    // nhóm chức năng options
    const listService = useSelector((state) => state.config.dataConfigInfo?.list_service);
    const listConvertConfig = Array.isArray(listService) && convertDataList(listService, false);
    const listConvertDataSearchService =
        !_.isEmpty(dataSearch) && statusSearch.iSearchService
            ? convertDataList(dataSearch, false)
            : listConvertConfig;
    // nhóm chức năng nhiệm vụ options
    const listTheme = useSelector((state) => state.theme.dataListTheme);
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
    const listSearch = useSelector((s) => s.work.dataSearchFundCode);
    const dataSearchListFundCode = listSearch?.DATA;

    // set value detail
    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = processWorkResponse?.DATA?.DATA;
    useEffect(() => {
        if (processWork && Object.keys(processWork).length > 0)
            return handleSetDetailValue(processWork);
    }, [processWork, listAttribute]);

    useEffect(() => {
        if (typePage === 'schedule' && dataDetail && !_.isEmpty(dataDetail)) {
            // Format service_id với code: [service_code] - service_name
            const serviceData = convertDataOptionTrueFormat(dataDetail.service);
            if (dataDetail.service?.code && dataDetail.service?.name) {
                serviceData.label = `[${dataDetail.service.code}] - ${dataDetail.service.name}`;
            }
            setValue('service_id', serviceData, {
                shouldDirty: false,
                shouldValidate: false,
                shouldTouch: false,
            }); // shouldDirty, shouldValidate, shouldTouch tránh trigger validate/dirtiness không cần thiết
            
            // Format type_id với code: type_code - type_name
            const typeData = convertDataOptionTrueFormat(dataDetail.request_type);
            if (dataDetail.request_type?.code && dataDetail.request_type?.name) {
                typeData.label = `${dataDetail.request_type.code} - ${dataDetail.request_type.name}`;
            }
            setValue('type_id', typeData, {
                shouldDirty: false,
                shouldValidate: false,
                shouldTouch: false,
            });
            
            // Format category_id với code: [category_code] - category_name
            const categoryData = convertDataOptionTrueFormat(dataDetail.category);
            if (dataDetail.category?.code && dataDetail.category?.name) {
                categoryData.label = `[${dataDetail.category.code}] - ${dataDetail.category.name}`;
            }
            setValue('category_id', categoryData, {
                shouldDirty: false,
                shouldValidate: false,
                shouldTouch: false,
            });
            setValue('partner_department_id1', convertDataOptionTrueFormat(dataDetail.department), {
                shouldDirty: false,
                shouldValidate: false,
                shouldTouch: false,
            });
            const attrs = Array.isArray(dataDetail.attributes)
                ? dataDetail.attributes.map((item) => {
                    const attrValue = item?.attribute_value ? item?.attribute_value : item;
                    const convertedAttr = convertDataOptionTrueFormat(attrValue);
                    // Format attribute value với code: [code] - name
                    if (attrValue?.code && attrValue?.name) {
                        convertedAttr.label = `[${attrValue.code}] - ${attrValue.name}`;
                    }
                    return {
                        attribute: convertedAttr,
                    };
                })
                : [];
            setValue('attributes', attrs, {
                shouldDirty: false,
                shouldValidate: false,
                shouldTouch: false,
            });

            setValue('frequency', dataDetail.type);
            setValue('start_date', dataDetail.start_date);
            setValue('end_date', dataDetail.end_date);
        }
    }, [dataDetail, typePage]);

    const handleSetDetailValue = (data) => {
        const {
            attribute_value_ids = [],
            fund_lines,
            service_id = {},
            request_type = {},
            category_id,
            user_id = {},
        } = data;
        
        // Format service_id với code: [service_code] - service_name
        const detailService = convertObjectValue(service_id, true);
        if (detailService && service_id?.code && service_id?.name) {
            detailService.label = `[${service_id.code}] - ${service_id.name}`;
        }
        
        // Format type_id với code: type_code - type_name
        const detailType = convertObjectValue(request_type, true);
        if (detailType && request_type?.code && request_type?.name) {
            detailType.label = `${request_type.code} - ${request_type.name}`;
        }
        // Set is_fund vào detailType nếu có từ request_type hoặc từ listTheme
        if (request_type?.is_fund !== undefined) {
            detailType.is_fund = request_type.is_fund;
            if (detailType.data) {
                detailType.data.is_fund = request_type.is_fund;
            } else {
                detailType.data = { ...detailType.data, is_fund: request_type.is_fund };
            }
        } else if (Array.isArray(listTheme) && listTheme?.length > 0 && request_type?.id) {
            const detailTheme = listTheme.find((i) => i.id === request_type.id);
            if (detailTheme?.is_fund !== undefined) {
                detailType.is_fund = detailTheme.is_fund;
                if (detailType.data) {
                    detailType.data.is_fund = detailTheme.is_fund;
                } else {
                    detailType.data = { ...detailType.data, is_fund: detailTheme.is_fund };
                }
            }
        }
        
        // Format category_id với code: [category_code] - category_name
        const detailCategory = convertObjectValue(category_id, true);
        if (detailCategory && category_id?.code && category_id?.name) {
            detailCategory.label = `[${category_id.code}] - ${category_id.name}`;
        }
        
        setValue('service_id', detailService);
        
        // Dispatch action để load listTheme vào Redux khi service_id được set (chỉnh sửa)
        // Điều này đảm bảo listTheme có sẵn để lấy is_fund sau này
        if (detailService?.id && (id || state?.id)) {
            const payload = {
                login,
                type_menu: 'cms',
                service_ids: [detailService.id],
                limit: 200,
                page: 1,
                check_config_request_rule: true,
            };
            dispatch(themeAction.getListThemeGroupBy(payload));
        }
        
        setValue('type_id', detailType);
        setValue('category_id', detailCategory);
        
        // Gọi handleChangeFilterProfile để trigger logic giống như khi select "Chức năng/nhiệm vụ"
        // Điều này đảm bảo is_fund được set đúng cách, giống như handleChangeType
        // handleChangeFilterProfile sẽ gọi setIsFund(value?.is_fund) trong container
        
        // Nếu detailType chưa có is_fund nhưng listTheme đã load, lấy từ listTheme trước
        if (detailType?.is_fund === undefined && Array.isArray(listTheme) && listTheme?.length > 0 && request_type?.id) {
            // Tìm trong listTheme (có thể có children, cần tìm recursive)
            const findThemeInList = (items, targetId) => {
                for (const item of items) {
                    if (item.id === targetId || item.id?.toString() === targetId?.toString()) {
                        return item;
                    }
                    if (item.children && item.children.length > 0) {
                        const found = findThemeInList(item.children, targetId);
                        if (found) return found;
                    }
                }
                return null;
            };
            
            const detailTheme = findThemeInList(listTheme, request_type.id);
            if (detailTheme?.is_fund !== undefined) {
                detailType.is_fund = detailTheme.is_fund;
                if (detailType.data) {
                    detailType.data.is_fund = detailTheme.is_fund;
                } else {
                    detailType.data = { ...detailType.data, is_fund: detailTheme.is_fund };
                }
                // Update lại type_id với is_fund
                setValue('type_id', detailType);
            }
        }
        
        handleChangeFilterProfile('type_id', detailType);
        
        // Set is_fund trực tiếp vào form nếu đã có trong detailType (fallback)
        if (detailType?.is_fund !== undefined) {
            setValue('is_fund', detailType.is_fund || false);
        }
        setValue('user_id', {
            id: user_id?.id,
            value: user_id?.id,
            label: user_id?.name,
            data: {
                id: user_id?.id,
                name: user_id?.name,
            },
        });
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
                const convertedDetail = convertObjectValue(detail, true);
                // Format attribute value với code: [code] - name
                if (convertedDetail && detail?.code && detail?.name) {
                    convertedDetail.label = `[${detail.code}] - ${detail.name}`;
                }
                setValue(`attributes.${index}.attribute`, convertedDetail);
            });
        }
    };

    // thay dôỉ logic để tránh bị cache
    useEffect(() => {
        if (processWork) {
            const {
                assign_department_id = {},
                document_type_id = {},
                user_id = {},
                request_type = {},
                deadline_date = '',
                //trinh ho
                created_by_id = {},
                author_department_id = {},
                personal_responsible_id = {},
                //ngan sach
                after_tax_value = '',
                pre_tax_value = '',
                //bo sung ngan sach
                fund_reason_id,
                short_name,
                fund_lines,
                number_of_artifacts
            } = processWork;
            const detailUser = convertObjectValue(user_id, true);
            const detailDepartment = convertObjectValue(assign_department_id, true);
            const documentType = convertObjectValue(document_type_id, true);

            setValue('department_id', detailDepartment);
            setValue('document_type_id', documentType);
            // Set number_of_artifacts từ API, hoặc mặc định là 1 nếu không có
            setValue('number_of_artifacts', number_of_artifacts || 1, { 
                shouldValidate: true,
                shouldDirty: true 
            });

            //trinh ho
            let isTrinhHo = false;
            // Kiểm tra cả created_by_id và personal_responsible_id có tồn tại và có id không
            const hasCreatedById = created_by_id && Object.keys(created_by_id)?.length > 0 && created_by_id.id;
            const hasPersonalResponsibleId = personal_responsible_id && Object.keys(personal_responsible_id)?.length > 0 && personal_responsible_id.id;
            
            if (hasCreatedById && hasPersonalResponsibleId) {
                // Chỉ set isTrinhHo = true nếu created_by_id.id !== personal_responsible_id.id
                isTrinhHo = created_by_id.id !== personal_responsible_id.id;
            }
            // Luôn set giá trị collapseTrinhHo (kể cả false) để đảm bảo giá trị được reset đúng
            setValue('collapseTrinhHo', isTrinhHo);

            // Set các giá trị liên quan đến "Trình hộ" nếu isTrinhHo = true
            if (isTrinhHo) {
                if (author_department_id && Object.keys(author_department_id)?.length > 0 && author_department_id.id !== 0) {
                    setValue('phong_ban_chu_tri', convertObjectValue(author_department_id, true));
                }
                if (personal_responsible_id && Object.keys(personal_responsible_id)?.length > 0 && personal_responsible_id.id !== 0) {
                    setValue('nguoi_chu_tri', convertObjectValue(personal_responsible_id, true));
                }
            } else {
                // Nếu không phải "Trình hộ", reset các giá trị liên quan
                setValue('phong_ban_chu_tri', null);
                setValue('nguoi_chu_tri', null);
            }
            if (after_tax_value || pre_tax_value) {
                setValue('collapseGiaTri', true);
                setValue('after_tax_value', after_tax_value);
                setValue('pre_tax_value', pre_tax_value);
            }

            //xu ly bo sung ngan sach
            if (fund_lines?.length > 0) {
                setValue('collapseNganSach', true);
                setValue('fund_reason_id1', convertObjectValue(fund_reason_id, true));
                setValue('short_name', short_name);
                //excluded = true => trong ngan sach

                const budget_lines = fund_lines.map((item, index) => {
                    const {
                        fund_center_id,
                        commitment_group_id,
                        excluded,
                        amount_fund,
                        amount_advance,
                        amount_related_fund,
                        amount_related_advance,
                    } = item;
                    
                    // "Nguồn" (Source) - cost_department_id: "Trong ngân sách" (id: 1) nếu excluded = false, "Ngoài ngân sách" (id: 2) nếu excluded = true
                    const listSourcePaid = [
                        { id: 1, value: 1, label: 'Trong ngân sách' },
                        { id: 2, value: 2, label: 'Ngoài ngân sách' },
                    ];
                    const sourceValue = listSourcePaid[excluded ? 1 : 0];
                    
                    // "Đơn vị chịu chi phí" (Cost-bearing unit) - department_pay_id: từ commitment_department_id (API trả về)
                    let departmentPayId = null;
                    if (item?.commitment_department_id) {
                        departmentPayId = convertObjectValue(item.commitment_department_id, true);
                        // Format label với code nếu có
                        if (departmentPayId && item.commitment_department_id?.code && item.commitment_department_id?.name) {
                            departmentPayId.label = item.commitment_department_id?.code 
                                ? `[${item.commitment_department_id.code}] - ${item.commitment_department_id.name}` 
                                : item.commitment_department_id.name;
                        }
                    }
                    
                    return {
                        fund_center_id: convertObjectValue(fund_center_id, true),
                        commitment_group_id: convertObjectValue(commitment_group_id, true),
                        cost_department_id: sourceValue, // "Nguồn" - Trong/Ngoài ngân sách
                        department_pay_id: departmentPayId, // "Đơn vị chịu chi phí" - từ commitment_department_id
                        amount_fund: amount_fund || 0, // "Giá trị ngân sách" - field name là amount_fund
                        advance_amount: String(amount_advance),
                        residual_amount: String(amount_related_fund),
                        sidual_amount: String(amount_related_advance),
                        isChecked: excluded || false,
                    };
                });

                setValue('budget_lines', budget_lines);
            }

            const deadline = convertDateStringToLocal(deadline_date);
            setValue('user_id', detailUser);
            // Chỉ set deadline từ processWork khi performance_standard === 0 hoặc undefined
            if (performanceStandard === 0 || performanceStandard === undefined) {
                setValue('deadline_date', deadline);
            }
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

            setIsLoadingBindingClone(false);
        }
    }, [processWork, listTheme]);

    // Set is_fund khi listTheme load xong và có type_id trong form
    // Logic này giống như khi select "Chức năng/nhiệm vụ" - gọi handleChangeFilterProfile để trigger logic trong container
    useEffect(() => {
        const currentTypeId = getValues('type_id');
        if (currentTypeId?.id && Array.isArray(listTheme) && listTheme?.length > 0) {
            // Nếu type_id chưa có is_fund, lấy từ listTheme
            if (currentTypeId?.is_fund === undefined && currentTypeId?.data?.is_fund === undefined) {
                // Tìm trong listTheme (có thể có children, cần tìm recursive)
                const findThemeInList = (items, targetId) => {
                    for (const item of items) {
                        if (item.id === targetId || item.id?.toString() === targetId?.toString()) {
                            return item;
                        }
                        if (item.children && item.children.length > 0) {
                            const found = findThemeInList(item.children, targetId);
                            if (found) return found;
                        }
                    }
                    return null;
                };
                
                const detailTheme = findThemeInList(listTheme, currentTypeId.id);
                if (detailTheme?.is_fund !== undefined) {
                    // Update type_id với is_fund
                    const updatedTypeId = {
                        ...currentTypeId,
                        is_fund: detailTheme.is_fund,
                        data: {
                            ...currentTypeId.data,
                            is_fund: detailTheme.is_fund
                        }
                    };
                    setValue('type_id', updatedTypeId);
                    // Gọi handleChangeFilterProfile để trigger logic giống như khi select "Chức năng/nhiệm vụ"
                    // Điều này sẽ gọi setIsFund(value?.is_fund) trong container
                    handleChangeFilterProfile('type_id', updatedTypeId);
                    // Set is_fund trực tiếp vào form
                    setValue('is_fund', detailTheme.is_fund || false);
                }
            }
        }
    }, [listTheme, getValues, setValue, handleChangeFilterProfile]);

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
    // Disable các field khi chỉnh sửa (có id từ URL hoặc từ state khi navigate từ detail về)
    const isReadOnly = id || state?.id ? true : false;
    const [valueSearch, setValueSearch] = React.useState('');
    // const handleOnBlur = (e, val) => {
    //     if (val) {
    //         setValueSearch(val);
    //         handleSearchListFundCode(val);
    //     } else {
    //         handleChangeFilterProfile('fund_info', '');
    //         clearErrors('fund_info');
    //     }
    // };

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
        // Chỉ reset deadline khi performance_standard === 0 hoặc undefined
        if (performanceStandard === 0 || performanceStandard === undefined) {
            setValue('deadline_date', 'none');
        }
    };
    const [topicsWithPOCode, setTopicsWithPOCode] = useState([]);
    const [isLoadingPOCode, setIsLoadingPOCode] = useState(false);
    const selectedTopic = watch('type_id');

    // Fetch topics with PO code when component mounts
    const fetchTopicsWithPOCode = async () => {
        setIsLoadingPOCode(true);
        try {
            const payload = {
                data: {},
            };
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
        return !isLoadingPOCode && Array.isArray(topicsWithPOCode) && topicsWithPOCode.includes(selectedTopic?.data?.code);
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
        searchApi(payload).then((response) => {
            const { result = {} } = response?.data;
            const { RESULT = '', list_result = [] } = result;
            if (RESULT === 'SUCCESS') {
                const newArr = convertDataListDescription(list_result);
                setListDepartment(newArr);
            }
        });
    };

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
            // getAssignUserInfo(event?.value);
        } else {
            dispatch(userAction.resetAssignUser());
        }
        // Fix bug #5984 Để trống dealine để user tự nhập
        // Chỉ reset deadline khi performance_standard === 0 hoặc undefined
        if (performanceStandard === 0 || performanceStandard === undefined) {
            setValue('deadline_date', '');
        }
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

    useEffect(() => {
        if (statusCategory.isGetListCategory) {
            if (listCategory?.length === 1) {
                const newData = convertObjectValue(listCategory[0]);
                setValue('category_id', newData);
                handleChangeFilterProfile('category_id', newData);
            }
        }
    }, [statusCategory]);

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
                } else {
                    toastFail(
                        MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien')
                    );
                }
            })
            .catch((errors) => {
                toastFail(t('da_co_loi_xay_ra_khi_lay_danh_sach_nhan_vien'));
            })
            .finally(() => {
                setIsSearchingUser(false);
            });
    };

    useEffect(() => {
        if (paramsSearchUser) {
            const timeOutId = setTimeout(() => {
                getSearchUser(paramsSearchUser);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchUser]);

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline) {
            // TH3: Reset deadline khi không có quy tắc giao việc + định mức (performance_standard === 0 hoặc undefined)
            if (performanceStandard === 0 || performanceStandard === undefined) {
                setValue('deadline_date', '');
            } else if (dataDeadline) {
                // TH2: Chỉ set deadline khi đã có department_id (Đơn vị phê duyệt) được chọn
                // Tránh auto-fill deadline khi chưa chọn đơn vị phê duyệt
                const departmentId = getValues()?.department_id?.id;
                if (departmentId) {
                    // Sử dụng deadline_date trực tiếp từ response thay vì tính toán
                    const formattedDeadline = convertDateStringToLocal(dataDeadline);
                    setValue('deadline_date', formattedDeadline);
                }
                // Nếu không có department_id, không set deadline (tránh auto-fill khi chưa chọn đơn vị phê duyệt)
            }
            dispatch(actionResetDeadline());
            clearErrors('deadline_date');
        }
    }, [statusConfig, performanceStandard, dataDeadline]);

    // TH3: Clear deadline ngay khi performance_standard === 0 hoặc undefined (không có quy tắc giao việc + định mức)
    useEffect(() => {
        if (performanceStandard === 0 || performanceStandard === undefined) {
            setValue('deadline_date', '');
        }
    }, [performanceStandard]);

    useEffect(() => {
        if (dataCreateProfile) {
            setTypeId && setTypeId(dataCreateProfile?.type_id);
            setCategoryId && setCategoryId(dataCreateProfile?.category_id);
            setServiceId && setServiceId(dataCreateProfile?.service_id);
        }
    }, [dataCreateProfile]);

    // TH2: Gọi API khi chọn category_id để lấy performance_standard (disabled deadline)
    // Nhưng không fill deadline (chỉ fill khi chọn Đơn vị phê duyệt)
    // KHÔNG gọi API khi chọn category_id/type_id nữa
    // CHỈ gọi API khi chọn "Đơn vị phê duyệt" và truyền id của "Đơn vị phê duyệt" vào assign_department
    // useEffect(() => {
    //     if (categoryId && typeId && !getValues()?.department_id?.id) {
    //         getDeadLineRequest({
    //             department_id: null,
    //             default_urgency: dataCreateProfile?.default_urgency || '1',
    //         });
    //     }
    // }, [categoryId, typeId]);

    useEffect(() => {
            checkHaveWL();
        }, [typeId, serviceId, categoryId, fields]);

    const handleChangeProject = (event) => {
        setValue('project_id', event);
    };

    // Xử lý khi chọn chức năng nhiệm vụ
    const handleChangeType = async (event) => {
        setIsTrueWL && setIsTrueWL(true);
        handleChangeFilterProfile('type_id', event);

        //ko hiển thị tab "Ngân sách"
        setValue('is_fund', event?.is_fund);

        //check chọn lại chức năng nhiệm vụ đã chọn trước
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
        // Chỉ reset deadline khi performance_standard === 0 hoặc undefined
        if (performanceStandard === 0 || performanceStandard === undefined) {
            setValue('deadline_date', '');
        }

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

    const handleChangeDocument = () => { };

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
                        department_id: getValues('partner_department_id1')?.id || null,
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
                    setIsTrueWL && setIsTrueWL(DATA);
                    setValue('isNotWorkflow', !DATA);
                    if (DATA) {
                        setValue('user_id', null);
                        setValue('department_id', null);
                        // Chỉ reset deadline khi performance_standard === 0 hoặc undefined
                        if (performanceStandard === 0 || performanceStandard === undefined) {
                            setValue('deadline_date', '');
                        }
                    }
                }
            });
        } else {
            setIsTrueWL && setIsTrueWL(true);
            !checkTypeNotWF && setValue('isNotWorkflow', false);

            setValue('isNotWorkflow', false);
            setValue('user_id', null);
            // load data department_id
            // setValue('department_id', null);
            // setValue('deadline_date', '');
        }
    };
    const handleChangeAttribute = async (index, event, item) => {
        handleChangeFilterProfile('attributes', {
            position: index,
            value_id: event,
            attribute: item,
        });
        const currentData = { ...dataCreateProfile };
        currentData.list_attribute_value_id[index] = event && event?.id ? +event?.id : null;

        // CHỈ gọi API khi đã chọn "Đơn vị phê duyệt"
        // KHÔNG gọi API khi chọn/thay đổi thuộc tính nếu chưa chọn "Đơn vị phê duyệt"
        const departmentId = getValues()?.department_id?.id;
        if (departmentId) {
            // Đã chọn "Đơn vị phê duyệt" → gọi API với id của "Đơn vị phê duyệt" để cập nhật deadline theo thuộc tính mới
            getDeadLineRequest({
                department_id: departmentId, // Id của "Đơn vị phê duyệt"
                default_urgency: dataCreateProfile.default_urgency || '1',
                attribute_value_ids: currentData.list_attribute_value_id,
            });
        }
        checkHaveWL();
    };

    return (
        <Box className={classes.root}>
            {/* <Typography className={classes.heading}>Thông tin hồ sơ</Typography> */}
            <Grid item container className={classes.listInfomation}>
                {typePage === 'schedule' ? (
                    <>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <TypographyCustom
                                    title={t('nhom_chuc_nang1')}
                                    content={getValues('service_id')?.label}
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <TypographyCustom
                                    title={t('chuc_nang_nhiem_vu1')}
                                    content={getValues('type_id')?.label}
                                />
                            </Box>
                        </Grid>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <TypographyCustom
                                    title={t('loai_cong_viec')}
                                    content={getValues('category_id')?.label}
                                />
                            </Box>
                        </Grid>
                    </>
                ) : (
                    <>
                        <Grid md={4} xs={12}>
                            <Box className={`nhom-chuc-nang ${classes.boxSelect}`}>
                                <SelectWithPagination
                                    require
                                    placeholder={t('chon_nhom_chuc_nang_nhiem_vu')}
                                    label='Nhóm chức năng'
                                    handleChange={handleChangeService}
                                    control={control}
                                    name='service_id'
                                    error={_.get(errors, 'service_id', '')}
                                    isDisable={isReadOnly}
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
                                            login,
                                            limit,
                                            page,
                                            type_menu: typePage ?? 'cms',
                                            config_type: 'service',
                                            check_config_request_rule: true,
                                            ...(search ? { key_word: search, keyword: search } : {}),
                                        }),
                                        errorMessage: 'Đã có lỗi khi lấy danh sách chức năng nhiệm vụ'
                                    }}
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
                                    textFieldStyle={{
                                        marginTop: 12,
                                        minHeight: 40,
                                        height: 40,
                                        padding: '4px 28x 7px 15px',
                                    }}
                                    styleLabel={{
                                        fontSize: 14,
                                        fontWeight: 500,
                                    }}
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
                                    // readOnly={getValues('type_id')?.value ? false : true}
                                    handleChange={(event) =>
                                        handleChangeFilterProfile('category_id', event)
                                    }
                                    // onChangeSearch={_.debounce(onChangeSearch, 200)}
                                    dataOption={listConvertDataSearchCategory}
                                    name='category_id'
                                    error={_.get(errors, 'category_id', '')}
                                    isDisable={isReadOnly}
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
                    </>
                )}
            </Grid>

            {(getValues()?.type_id || getValues()?.request_type?.id) &&
                        categoryId &&
                        fields?.length > 0 && (
                            <Grid item container className={`${classes.listInfomationAttributes} listInfomationAttributes`} style={{marginTop: 0}}>
                                {fields.map((item, index) => (
                                    <Grid
                                        md={4}
                                        xs={12}
                                        // style={{ marginTop: index === 0 ? '0px' : '25px' }}
                                        key={index}
                                        style={{
                                            margin: '0 0 16px 0'
                                        }}
                                    >
                                        <Box className={`${classes.boxSelect} AttributeValueSelect`}>
                                            <AttributeValueSelect
                                                require={!item?.isFund}
                                                label={item?.label}
                                                placeholder={`Chọn ${item?.label}`}
                                                handleChange={(event) =>
                                                    handleChangeAttribute(index, event, item)
                                                }
                                                control={control}
                                                dataOption={item?.value_ids ?? []}
                                                name={`attributes.${index}.attribute`}
                                                isDisable={isReadOnly}
                                                error={_.get(
                                                    errors,
                                                    `attributes.${index}.attribute`,
                                                    ''
                                                )}
                                                value={getValues(`attributes.${index}.attribute`)}
                                            />
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        )}

            {/* new field for cms has not workflow */}
            <Grid item container className={classes.listInfomationAttributes} style={{marginTop: 0}}>
                {typePage === 'schedule' ? (
                    <>
                        <Divider
                            style={{
                                borderTop: '1px dashed #e3e3e3',
                                borderBottom: 'none', // đảm bảo chỉ có top border
                                opacity: 1,
                                marginBottom: '20px',
                                marginTop: '10px',
                            }}
                        />

                        <Grid md={4} xs={12}>
                            <TypographyCustom
                                title={'Đơn vị yêu cầu'}
                                content={dataDetail?.author_department?.name}
                            />
                        </Grid>
                        <Grid md={4} xs={12}>
                            <TypographyCustom
                                title={'Người yêu cầu'}
                                content={dataDetail?.create_user?.name}
                            />
                        </Grid>
                        <Divider
                            style={{
                                borderTop: '1px dashed #e3e3e3',
                                borderBottom: 'none', // đảm bảo chỉ có top border
                                opacity: 1,
                                marginBottom: '20px',
                                marginTop: '10px',
                            }}
                        />
                        <Grid md={4} xs={12}>
                            <TypographyCustom
                                title={'Đơn vị thực hiện'}
                                content={getValues('partner_department_id1')?.label}
                            />
                        </Grid>
                        <Grid md={4} xs={12}>
                            <TypographyCustom
                                title={'Người thực hiện'}
                                content={dataDetail?.user?.name}
                            />
                        </Grid>
                        
                        { dataDetail?.number_of_artifacts && (
                            <Grid md={4} xs={12}>
                                <TypographyCustom
                                    title={'Số lượng'}
                                    content={dataDetail?.number_of_artifacts}
                                />
                            </Grid>
                        )}
                        
                    </>
                ) : (
                    <>
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldDefault
                                    require
                                    placeholder={t('loai_ho_so_place')}
                                    label={t('loai_ho_so')}
                                    control={control}
                                    readOnly={false}
                                    handleChange={handleChangeDocument}
                                    onChangeSearch={_.debounce(onChangeSearch, 500)}
                                    disableLocalFilter
                                    triggerSearchOnBlur={true}
                                    dataOption={listDocumentTypeConfig}
                                    name='document_type_id'
                                    error={_.get(errors, 'document_type_id', '')}
                                    id='document_type_id'
                                    styles={{
                                        control: (base, state) => {
                                            const hasError = Boolean(_.get(errors, 'document_type_id', ''));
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
                                    value={getValues('document_type_id')}
                                />
                            </Box>
                        </Grid>

                        <Grid md={4} xs={12}>
                            <Additional
                                fullWidth={true}
                                control={control}
                                handleChangeFilterProfile={handleChangeFilterProfile}
                                setValue={setValue}
                                state={state}
                                title='Phòng ban yêu cầu'
                                placeHolder={t('chon_phong_ban_yeu_cau')}
                            />
                        </Grid>
                                    {/* tạm ẩn đi. có thể sẽ dùng đến trong tương lai */}
                        {/* <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <ProjectTreeSelect
                                    control={control}
                                    // value={watch(`project_id`)}
                                    handleChange={handleChangeProject}
                                    is_check_cms={true}
                                    active={true}
                                    textFieldStyle={{
                                        marginTop: 12,
                                        minHeight: 40,
                                        height: 40,
                                        padding: '4px 0px 7px 15px',
                                    }}
                                    styleLabel={{
                                        fontSize: 14,
                                        fontWeight: 500,
                                    }}
                                />
                            </Box>
                        </Grid> */}
                        <Grid md={4} item xs={12}>
                            <Box className={classes.boxSelect}>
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
                                    styleInput={{
                                        marginTop: 12,
                                        minHeight: 40,
                                    }}
                                    styleTitle={{
                                        fontWeight: 600,
                                    }}
                                    defaultValue={1}
                                    error={_.get(errors, 'number_of_artifacts', '')}
                                    blockZero={true}
                                />
                            </Box>
                        </Grid>
                    </>
                )}
            </Grid>
        </Box>
    );
};

ProfileInfomation.propTypes = {
    handleChangeFilterProfile: PropTypes.func,
    onChangeSearch: PropTypes.func,
    isSearching: PropTypes.bool,
};

export default memo(ProfileInfomation);
