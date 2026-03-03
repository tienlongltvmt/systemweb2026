import React, { memo, useEffect, useMemo, useState, useRef } from 'react';
import { Box, Grid, Typography, Button, FormControlLabel } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { convertProperty } from '@commons/utils';
import icons from '@assets/icon';
import { useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';
import TextFieldUrgencyReason from '../TextFieldUrgencyReason';
import { commonApi, getRequestTypeCodeApi } from '@services/apis/common';
import { useFieldArray, Controller } from 'react-hook-form';
import { getUserInfoAruze } from '@commons/storage';
import AttributeValueSelect from '@commons/share/AttributeValueSelect';
import Divider from '@newCommon/Divider';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import {
    convertDataListDescription,
    convertDataListDetail,
    convertDateStringLocalToISOUTC,
    convertObjectValue,
} from '@constants/shared';
import DepartmentSelectComponent from '@commons/share/DepartmentSelectComponent';
import { CollapseTaskComponent, DatePickerHelper } from '@helpers/index';
import { TextFieldDefault } from '@helpers/';
import moment from 'moment';
import * as userAction from '@actions/user';
import { actionResetAssignUser, getDefaultAssignUser } from '@services/actions/personnel';
import clsx from 'clsx';

const Submit = (props) => {
    const classes = useStyles();
    const {
        handleChangeFilterProfile,
        errors,
        clearErrors,
        control,
        getValues,
        watch,
        isTrueWL,
        setIsTrueWL,
        onChangeSearch,
        handleSearchListFundCode,
        isSearching,
        id,
        isDisabled,
        dataCreateProfile,
        setValue,
        typePage,
        getDeadLineRequest,
        setParamsSearchUser,
        isSearchingUser,
        setIsSearchingUser,
        typeId,
        setTypeId,
        serviceId,
        setServiceId,
        categoryId,
        setCategoryId,
        checkTypeNotWF,
        hiddenDeadLineApproved = false,
        hiddenVeryImportantImpact
    } = props;

    const { t } = useTranslation();
    // check typePage shwo edit list impact vs urgency
    const location = useLocation();
    const dispatch = useDispatch();

    const pathname = location?.pathname?.split('/')[1];
    const handleCheckTypePage = (type, pathname) => {
        if (type !== 'schedule') return !isDisabled && id;
        if (pathname === PATH_ROUTE.listScheduleRequest) return true;
        if (pathname === PATH_ROUTE.editSchedule) return true;
    };
    const isNotReadyEdit = handleCheckTypePage(typePage, pathname);

    const login = getUserInfoAruze()?.login;

    const [valueSearch, setValueSearch] = React.useState('');
    const isShowFieldNotWorkflow = watch('isNotWorkflow');
    const [dataListSearchUser, setDataListSearchUser] = useState();
    const [isGetSearchUser, setIsGetSearchUser] = useState(false);
    const listUserAssign = useSelector((state) => state.user.dataAssignUser);
    const listConvertUserAssign = !_.isEmpty(listUserAssign);
    const [topicsWithPOCode, setTopicsWithPOCode] = useState([]);
    const [isLoadingPOCode, setIsLoadingPOCode] = useState(false);
    const selectedTopic = watch('type_id');
    const statusPerson = useSelector((state) => state.personnel.status);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);

    const { fields } = useFieldArray({
        control,
        name: 'attributes',
    });
    const isGetListAttribute = useSelector(
        (state) => state?.configTopic?.status?.isGetListAttribute
    );

    const isFund = getValues()?.is_fund ? true : false;

    const defaultUrgency = ['1', '2'];
    const defaultImpact = ['1', '2', '3'];
    const defaultImpactHiddenVeryImportant = ['1', '2'];

    //x

    const [activeImpact, setActiveImpact] = useState('1');
    const [activeUrgency, setActiveUrgency] = useState('1');
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2);

    // const detailWorkStatus = useSelector((state) => state?.work.dataWorkDetail?.user_id_status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    // list phòng ban
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;
    // list chủ trì
    // const listUserDepartment = useSelector((state) => state.department.dataListUser);
    // const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
    //     ? convertDataListDetail(listUserDepartment, true)
    //     : [];
    // const listConvertDataSearchPersonnelSUser =
    //     !_.isEmpty(dataSearch) && statusSearch.isSearchUser
    //         ? convertDataListDetail(dataSearch, true)
    //         : listConvertUserDepartment;

    //list ưu tiên
    const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);
    const listUrgencyConvert = convertProperty(
        listUrgencyConfig?.length > 0 ? listUrgencyConfig : defaultUrgency,
        'urgency'
    );
    // list quan trọng
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    const listImpactCovert = convertProperty(
        hiddenVeryImportantImpact
            ? defaultImpactHiddenVeryImportant
            : listImpactConfig?.length > 0
                ? listImpactConfig
                : defaultImpact,
        'impact'
    );
    const isReadOnly = id ? true : false;

    // Track requestId và một hash của data để biết khi nào có data mới từ API
    // Hash này sẽ thay đổi khi data được update (ví dụ: default_impact thay đổi)
    const lastLoadedDataHash = useRef(null);
    
    // Track giá trị ban đầu của default_impact khi load từ detailWorkV2 (để check khi edit)
    // null = chưa load hoặc create mode, '1'/'2'/'3' = giá trị ban đầu khi edit
    const initialImpactIdRef = useRef(null);
    
    // Reset initialImpactIdRef khi không ở edit mode
    useEffect(() => {
        if (!id && !location?.state?.id) {
            initialImpactIdRef.current = null;
        }
    }, [id, location?.state?.id]);
    
    useEffect(() => {
        // Chỉ gọi handleSetValueDetail khi đã có cả detailWorkV2 và listImpactCovert
        // Để đảm bảo có thể tìm được impactItem đúng
        // Gọi lại mỗi khi có data mới (khi quay lại edit sau khi update)
        if (detailWorkV2?.DATA?.DATA && listImpactCovert?.length > 0) {
            const currentRequestId = detailWorkV2?.DATA?.DATA?.id || detailWorkV2?.id;
            // Tạo hash từ requestId và default_impact để detect khi data thay đổi
            const currentImpact = detailWorkV2?.DATA?.DATA?.default_impact?.find((val) => val.active === true)?.code || '1';
            const dataHash = `${currentRequestId}_${currentImpact}`;
            
            // Nếu hash thay đổi (có data mới hoặc default_impact thay đổi), load lại
            if (lastLoadedDataHash.current !== dataHash) {
                handleSetValueDetail(detailWorkV2?.DATA?.DATA);
                lastLoadedDataHash.current = dataHash;
            }
        }
    }, [detailWorkV2, listImpactCovert]);

    useEffect(() => {
        if (listUserAssign?.length > 0) {
            const adminUserInfo = listUserAssign.find((item) => item.is_admin);
            if (!_.isEmpty(adminUserInfo)) {
                setValue('user_id', convertObjectValue(adminUserInfo, true));
            }
        }
    }, [listUserAssign]);

    useEffect(() => {
        if (dataCreateProfile) {
            setTypeId && setTypeId(dataCreateProfile?.type_id);
            setCategoryId && setCategoryId(dataCreateProfile?.category_id);
            setServiceId && setServiceId(dataCreateProfile?.service_id);
        }
    }, [dataCreateProfile]);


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

    // Theo dõi sự thay đổi của checkTypeNotWF và isTrueWL để set shouldHideDeadline
    useEffect(() => {
        // Set shouldHideDeadline khi checkTypeNotWF && !isTrueWL
        setValue('shouldHideDeadline', checkTypeNotWF && !isTrueWL);
    }, [checkTypeNotWF, isTrueWL]);

    const handleSetValueDetail = (dataSource) => {
        const impactId = dataSource?.default_impact.find((val) => val.active === true).code;
        const urgencyId = dataSource?.default_urgency.find((val) => val.active === true).code;

        // "Đơn vị phê duyệt" là assign_department_id, không phải author_department_id
        const assign_department_id = dataSource?.assign_department_id?.id || dataSource?.assign_department_id;

        setActiveImpact(impactId ? impactId : '1');
        setActiveUrgency(urgencyId ? urgencyId : '1');
        if (Number(urgencyId) === 2) {
            setValue('isShowReasonUrgency', true);
            setValue('urgency_reason', dataSource?.urgency_reason);
        }
        // Set department_id từ assign_department_id (Đơn vị phê duyệt)
        if (assign_department_id) {
            setValue('department_id', convertObjectValue(dataSource?.assign_department_id, true));
        }
        
        // Lưu giá trị ban đầu của impactId để check khi edit
        initialImpactIdRef.current = impactId || '1';
        
        // Set default_impact vào form để khi submit có thể lấy được giá trị đúng
        if (impactId) {
            // Tìm item trong listImpactCovert tương ứng với impactId
            if (listImpactCovert?.length > 0) {
                const impactItem = listImpactCovert.find((item) => 
                    item.value === impactId || 
                    item.id === Number(impactId) ||
                    item.code === impactId
                );
                if (impactItem) {
                    if (hiddenVeryImportantImpact) {
                        setValue('default_impact', impactItem.value);
                    } else {
                        setValue('default_impact', impactItem);
                    }
                } else {
                    // Fallback: set trực tiếp giá trị code nếu không tìm thấy item
                    if (hiddenVeryImportantImpact) {
                        setValue('default_impact', impactId);
                    } else {
                        // Tạo object tạm với code và value
                        setValue('default_impact', { code: impactId, value: impactId, id: Number(impactId) });
                    }
                }
            } else {
                // Nếu listImpactCovert chưa load, set giá trị trực tiếp
                if (hiddenVeryImportantImpact) {
                    setValue('default_impact', impactId);
                } else {
                    // Tạo object tạm với code và value
                    setValue('default_impact', { code: impactId, value: impactId, id: Number(impactId) });
                }
            }
        }
        
        // Set isShowPasswordDocument:
        // - Khi edit và ban đầu đã là "Rất quan trọng" → KHÔNG hiển thị field
        // - Khi edit và ban đầu KHÔNG phải "Rất quan trọng" → sẽ hiển thị khi user đổi thành "Rất quan trọng"
        // - Khi create → sẽ hiển thị khi user chọn "Rất quan trọng"
        const isEditMode = id || location?.state?.id;
        if (impactId === '3') {
            // Nếu là edit mode và ban đầu đã là "Rất quan trọng", không hiển thị field
            if (isEditMode && initialImpactIdRef.current === '3') {
                setValue('isShowPasswordDocument', false);
            } else {
                // Create mode hoặc edit mode nhưng ban đầu không phải "Rất quan trọng"
                setValue('isShowPasswordDocument', true);
            }
        } else {
            setValue('isShowPasswordDocument', false);
        }
    };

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

    const isRequirePOCode = useMemo(() => {
        return (
            !isLoadingPOCode &&
            Array.isArray(topicsWithPOCode) &&
            topicsWithPOCode.includes(selectedTopic?.data?.code)
        );
    }, [selectedTopic, topicsWithPOCode, isLoadingPOCode]);

    const handleUrgency = (index, item) => {
        if (isNotReadyEdit) return;
        setActiveUrgency(item?.value);
        handleChangeFilterProfile('default_urgency', item);
        setValue('isShowReasonUrgency', false);
        setValue('urgency_reason', '');
        if (item?.id === 2) {
            setValue('isShowReasonUrgency', true);
        }
        getDeadLineRequest({
            default_urgency: item?.value,
            department_id: getValues()?.department_id?.id,
        });
    };

    // Track requestId để biết khi nào có data mới từ dataCreateProfile
    const lastDataCreateProfileRequestId = useRef(null);
    
    useEffect(() => {
        // Chỉ set từ dataCreateProfile khi chưa có giá trị trong form (initial load)
        // Không reset khi user đã chọn giá trị mới hoặc đã load từ detail
        const currentFormValue = getValues()?.default_impact;
        const isEditMode = id || location?.state?.id;
        const currentRequestId = detailWorkV2?.DATA?.DATA?.id || detailWorkV2?.id;
        
        // Nếu đang edit và đã có detailWorkV2, không set từ dataCreateProfile (để tránh override giá trị từ detail)
        // handleSetValueDetail đã xử lý việc set giá trị từ detail
        if (isEditMode && detailWorkV2?.DATA?.DATA) {
            // Đã có handleSetValueDetail xử lý, không cần set lại từ dataCreateProfile
            return;
        }
        
        // Reset khi có requestId mới (quay lại edit với request khác)
        if (currentRequestId && lastDataCreateProfileRequestId.current !== currentRequestId) {
            lastDataCreateProfileRequestId.current = currentRequestId;
        }
        
        // Chỉ set từ dataCreateProfile khi chưa có giá trị trong form
        if (!currentFormValue && dataCreateProfile?.default_impact) {
            setActiveImpact(dataCreateProfile?.default_impact);
            if (hiddenVeryImportantImpact) {
                setValue('default_impact', dataCreateProfile?.default_impact);
            } else {
                // Tìm item trong listImpactCovert để set object đầy đủ
                if (listImpactCovert?.length > 0) {
                    const impactItem = listImpactCovert.find((item) => 
                        item.value === dataCreateProfile?.default_impact || 
                        item.id === Number(dataCreateProfile?.default_impact) ||
                        item.code === dataCreateProfile?.default_impact
                    );
                    if (impactItem) {
                        setValue('default_impact', impactItem);
                    } else {
                        setValue('default_impact', dataCreateProfile?.default_impact);
                    }
                } else {
                    setValue('default_impact', dataCreateProfile?.default_impact);
                }
            }
        } else if (currentFormValue) {
            // Nếu đã có giá trị trong form, chỉ update activeImpact nếu cần
            const formImpactValue = typeof currentFormValue === 'object' 
                ? (currentFormValue?.value || currentFormValue?.code || currentFormValue?.id)
                : currentFormValue;
            setActiveImpact(formImpactValue || dataCreateProfile?.default_impact);
        }
    }, [dataCreateProfile, id, location?.state?.id, detailWorkV2, listImpactCovert]);
    
    // Removed duplicate useEffect - handleSetValueDetail already handles setting default_impact from detailWorkV2

    // Lấy deadlineData để kiểm tra performance_standard cho việc disable DatePicker
    const deadlineData = useSelector((state) => state.config);

    const handleImpact = (index, item) => {
        if (isNotReadyEdit) return;
        setActiveImpact(item?.value);
        
        // Set vào form trước để đảm bảo giá trị mới nhất được lưu
        if (hiddenVeryImportantImpact) {
            setValue('default_impact', item.value);
        } else {
            setValue('default_impact', item);
        }
        
        // Sau đó mới update vào dataCreateProfile
        handleChangeFilterProfile('default_impact', item);

        // Logic hiển thị password field:
        // - Create mode: hiển thị nếu chọn "Rất quan trọng" (id === 3)
        // - Edit mode: chỉ hiển thị nếu ban đầu KHÔNG phải "Rất quan trọng" nhưng đổi thành "Rất quan trọng"
        const isEditMode = id || location?.state?.id;
        if (item?.id === 3) {
            if (!isEditMode) {
                // Create mode: luôn hiển thị khi chọn "Rất quan trọng"
                setValue('isShowPasswordDocument', true);
            } else {
                // Edit mode: chỉ hiển thị nếu ban đầu KHÔNG phải "Rất quan trọng"
                if (initialImpactIdRef.current !== '3') {
                    setValue('isShowPasswordDocument', true);
                } else {
                    // Ban đầu đã là "Rất quan trọng", không hiển thị field
                    setValue('isShowPasswordDocument', false);
                    setValue('password_document', '');
                }
            }
        } else {
            // Không phải "Rất quan trọng", ẩn field và xóa password
            setValue('isShowPasswordDocument', false);
            setValue('password_document', '');
        }
    };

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
                    setIsTrueWL && setIsTrueWL(DATA);
                    setValue('isNotWorkflow', !DATA);
                    // Set shouldHideDeadline khi checkTypeNotWF && !isTrueWL (tức là checkTypeNotWF && !DATA)
                    setValue('shouldHideDeadline', checkTypeNotWF && !DATA);
                    if (DATA) {
                        setValue('user_id', null);
                        setValue('department_id', null);
                        // Chỉ reset deadline khi performance_standard === 0 hoặc undefined
                        if (deadlineData?.performance_standard === 0 || deadlineData?.performance_standard === undefined) {
                            setValue('deadline_date', '');
                        }
                    }
                }
            });
        } else {
            setIsTrueWL && setIsTrueWL(true);
            !checkTypeNotWF && setValue('isNotWorkflow', false);

            setValue('isNotWorkflow', false);
            // Set shouldHideDeadline khi checkTypeNotWF && !isTrueWL (tức là checkTypeNotWF && false)
            setValue('shouldHideDeadline', checkTypeNotWF && false);
            setValue('user_id', null);
            // load data department_id
            // setValue('department_id', null);
            // setValue('deadline_date', '');
        }
    };

    // const handleChangeAttribute = async (index, event, item) => {
    //     handleChangeFilterProfile('attributes', {
    //         position: index,
    //         value_id: event,
    //         attribute: item,
    //     });
    //     const currentData = { ...dataCreateProfile };
    //     currentData.list_attribute_value_id[index] = event && event?.id ? +event?.id : null;

    //     getDeadLineRequest({
    //         department_id: getValues()?.department_id?.id,
    //         default_urgency: dataCreateProfile.default_urgency || '1',
    //         attribute_value_ids: currentData.list_attribute_value_id,
    //     });
    //     checkHaveWL();
    // };

    const handleOnBlur = (e, val) => {
        if (val) {
            setValueSearch(val);
            handleSearchListFundCode(val);
        } else {
            handleChangeFilterProfile('fund_info', '');
            clearErrors('fund_info');
        }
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

    const handleChangeDepartment = (event) => {
        if (event?.value) {
            // Lấy id của "Đơn vị phê duyệt"
            const departmentId = typeof event?.value === 'object' && event?.value?.id 
                ? event?.value?.id 
                : event?.value;
            
            const payload = {
                login: login,
                assign_department_id: Number(departmentId),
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
            getAssignUserInfo(departmentId);
            
            // CHỈ gọi API khi chọn "Đơn vị phê duyệt"
            // Truyền id của "Đơn vị phê duyệt" vào assign_department
            getDeadLineRequest({
                department_id: departmentId, // Id của "Đơn vị phê duyệt"
                default_urgency: dataCreateProfile?.default_urgency || '1',
            });
        } else {
            dispatch(userAction.resetAssignUser());
            // Clear deadline khi clear Đơn vị phê duyệt
            setValue('deadline_date', '');
        }
        // TH3: Reset deadline khi không có quy tắc giao việc + định mức (performance_standard === 0 hoặc undefined)
        if (deadlineData?.performance_standard === 0 || deadlineData?.performance_standard === undefined) {
            setValue('deadline_date', '');
        }
        setValue('user_id', null);
    };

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

    const listOptionsUserAssign =
        !_.isEmpty(dataListSearchUser) && isGetSearchUser
            ? dataListSearchUser
            : listConvertUserAssign;

    const onChangePassword = (name, val) => {
        setValue(name, val);
    };

    return (
        <Box className={classes.root}>
            <CollapseTaskComponent
                title={t('thong_tin_bo_sung_cms')}
                defaultShow={true}
                newCmsFunc={true}
            >
                <Grid className={classes.listGroup}>
                    {/* <Typography className={classes.title}>{t('muc_do_uu_tien')}</Typography>
                <Grid xs={12} className={classes.gridGroup}>
                    <Box className={classes.group}>
                        {listUrgencyConvert?.length > 0 &&
                            listUrgencyConvert.map((item, index) => {
                                const active = item?.value === activeUrgency;
                                const styleActive = {
                                    background: '#ffffff',
                                    color: '#005FAF',
                                    border: '1px solid #005FAF',
                                };

                                return (
                                    <Button
                                        disabled={isNotReadyEdit}
                                        key={`urgency-${index}`}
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
                                        onClick={() => handleUrgency(index, item)}
                                    >
                                        {active && <img src={icons.iconAccept} alt='' />}
                                        {item?.label && item?.label.split('-')?.length > 1
                                            ? item.label.split('-')[1]
                                            : ''}
                                    </Button>
                                );
                            })}
                    </Box>
                    {getValues().isShowReasonUrgency && (
                        <TextFieldUrgencyReason
                            style={{ marginTop: '12px' }}
                            control={control}
                            handleOnChange={() => {}}
                            textDefault={getValues().urgency_reason}
                            error={errors}
                            title={t('ly_do_uu_tien_rat_cao')}
                            placeholder={t('nhap_ly_do_uu_tien_rat_cao')}
                        />
                    )}
                </Grid> */}
                    <Grid xs={12} className={classes.gridGroup}>
                        <Typography className={classes.title}>
                            {t('phan_loai_thong_tin')}
                        </Typography>
                        <Box className={classes.group}>
                            {listImpactCovert?.length > 0 &&
                                listImpactCovert.map((item, index) => {
                                    const active = item?.value === activeImpact;

                                    return (
                                        <Button
                                            disabled={isNotReadyEdit}
                                            key={`impact-${index}`}
                                        variant='contained'
                                        className={clsx(
                                            classes.Button,
                                            active ? classes.ButtonActive : classes.ButtonInactive
                                        )}
                                            onClick={() => handleImpact(index, item)}
                                        >
                                            {active && <img src={icons.iconAccept} alt='' />}
                                            {item?.label && item.label.split('-')?.length > 1
                                                ? item.label.split('-')[1]
                                                : ''}
                                        </Button>
                                    );
                                })}
                        </Box>

                        {/* Hiển thị "Mật khẩu mở tài liệu":
                            - Khi create: hiển thị nếu chọn "Rất quan trọng"
                            - Khi edit:
                              + Nếu ban đầu đã là "Rất quan trọng" → KHÔNG hiển thị (logic cũ)
                              + Nếu ban đầu KHÔNG phải "Rất quan trọng" nhưng đổi thành "Rất quan trọng" → HIỂN THỊ (logic mới)
                        */}
                        {(() => {
                            const isEditMode = id || location?.state?.id;
                            const currentImpact = getValues()?.default_impact;
                            const currentImpactCode = typeof currentImpact === 'object' && currentImpact !== null
                                ? (currentImpact?.value || currentImpact?.code || currentImpact?.id)
                                : currentImpact;
                            const isCurrentlyVeryImportant = currentImpactCode === '3' || currentImpactCode === 3;
                            const wasInitiallyVeryImportant = initialImpactIdRef.current === '3';
                            
                            // Create mode: hiển thị nếu chọn "Rất quan trọng"
                            // Edit mode: 
                            //   - Nếu ban đầu đã là "Rất quan trọng" → KHÔNG hiển thị
                            //   - Nếu ban đầu KHÔNG phải "Rất quan trọng" nhưng hiện tại là "Rất quan trọng" → HIỂN THỊ
                            const shouldShowPasswordField = !isEditMode
                                ? getValues('isShowPasswordDocument') && isCurrentlyVeryImportant
                                : isCurrentlyVeryImportant && !wasInitiallyVeryImportant;
                            
                            return shouldShowPasswordField ? (
                                <TextFieldUrgencyReason
                                    style={{ marginTop: '12px' }}
                                    control={control}
                                    handleOnChange={onChangePassword}
                                    textDefault={getValues().password_document}
                                    error={errors}
                                    maxLength={24}
                                    title={t('mat_khau_mo_tai_lieu')}
                                    isRequire={true}
                                    isShowMaxLength={false}
                                    name='password_document'
                                    placeholder={t('nhap_mat_khau_mo_tai_lieu')}
                                    type='password'
                                />
                            ) : null;
                        })()}
                    </Grid>

                    {/* {(getValues()?.type_id || getValues()?.request_type?.id) &&
                        categoryId &&
                        fields?.length > 0 && (
                            <>
                                <Divider style={{ marginTop: '40px', marginBottom: '40px' }} />
                                {fields.map((item, index) => (
                                    <Grid
                                        md={12}
                                        xs={12}
                                        style={{ marginTop: index === 0 ? '0px' : '25px' }}
                                        key={index}
                                    >
                                        <Box className={classes.boxSelect}>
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
                            </>
                        )} */}

                    {isFund && (
                        <>
                            <Divider style={{ marginTop: '40px', marginBottom: '40px' }} />
                            <Grid md={12} xs={12} className={classes.GridFiled}>
                                <TextFieldDefault
                                    isNoLabel={false}
                                    title={t('ho_so_ngan_sach_lien_quan')}
                                    placeholder={t('nhap_ma_ho_so_ngan_sach_lien_quan')}
                                    control={control}
                                    name='fund_info'
                                    disabled={id || location?.state?.id ? true : isReadOnly}
                                    handleOnBlur={handleOnBlur}
                                    requireSignal
                                    error={_.get(errors, 'fund_info', '')}
                                    isSuggest={!id && !location?.state?.id ? true : false}
                                    titleSuggest={!id && !location?.state?.id ? t(
                                        'chi_ap_dung_khi_trinh_ho_so_thay_doi_noi_dung_so_voi_ho_so_da_duoc_phe_duyet'
                                    ) : ''}
                                    textFieldStyle={{
                                        minHeight: 40,
                                    }}
                                    customTitleStyle={{
                                        fontWeight: 500,
                                        color: '#151515',
                                        fontSize: 14,
                                    }}
                                />
                            </Grid>
                        </>
                    )}

                    {(isShowFieldNotWorkflow || !isTrueWL) && !hiddenDeadLineApproved && (
                        <>
                            <Divider style={{ marginTop: '40px', marginBottom: '40px' }} />
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <DepartmentSelectComponent
                                        require
                                        placeholder={t('chon_don_vi_phe_duyet')}
                                        label={t('don_vi_phe_duyet')}
                                        labelMarginBottom={12}
                                        handleChange={handleChangeDepartment}
                                        control={control}
                                        name='department_id'
                                        error={_.get(errors, 'department_id', '')}
                                        isDisable={isReadOnly}
                                        id='department_id'
                                        readOnly={
                                            getValues('type_id')?.value &&
                                                getValues('category_id')?.value
                                                ? false
                                                : true
                                        }
                                        filter_conditions={{
                                            approval_permission: true,
                                        }}
                                        value={getValues('department_id')}
                                    />
                                </Box>
                            </Grid>
                            <Grid md={12} style={{ marginTop: '25px' }} xs={12}>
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
                                        name='user_id'
                                        error={_.get(errors, 'user_id', '')}
                                        isDisable={true}
                                        id='user_id'
                                        styles={{
                                            control: (base, state) => ({
                                                ...base,
                                                marginTop: 12,
                                                borderRadius: 8,
                                                minHeight: 40,
                                            }),
                                        }}
                                    />
                                </Box>
                            </Grid>
                                <Grid md={12} style={{ marginTop: '25px' }} xs={12}>
                                    <Box className={classes.boxSelectDateLine}>
                                        <DatePickerHelper
                                            id='deadline_date'
                                            require
                                            requireSignal
                                            isNoLabel={false}
                                            placeholder={t('chon_dead_line_yeu_cau')}
                                            isTitleNotMarginBot={true}
                                            title={t('dead_line_yeu_cau')}
                                            control={control}
                                            name='deadline_date'
                                            error={_.get(errors, 'deadline_date', '')}
                                            selectTimeStamp={true}
                                            defaultValue={getValues().deadline_date}
                                            minDate={new Date()}
                                            isShowIcon={true}
                                            styleTitle={{ marginBottom: 12 }}
                                            textFieldStyle={{
                                                minHeight: 40,
                                                padding: '7px 0 7px 15px',
                                            }}
                                            // Mặc định: disabled khi chưa chọn "Đơn vị phê duyệt"
                                            // Sau khi chọn "Đơn vị phê duyệt":
                                            // TH2: Disabled khi có quy tắc giao việc + định mức (performance_standard !== 0)
                                            // TH3: Enabled khi không có quy tắc giao việc + định mức (performance_standard === 0 hoặc undefined)
                                            // Không cần check workflow vì deadline field chỉ hiển thị khi không có workflow
                                            disabled={
                                                !getValues()?.department_id?.id || // Disabled nếu chưa chọn "Đơn vị phê duyệt"
                                                (deadlineData?.performance_standard !== undefined && 
                                                 deadlineData?.performance_standard !== 0) // Hoặc disabled nếu có quy tắc giao việc + định mức
                                            }
                                        />
                                    </Box>
                                </Grid>
                        </>
                    )}
                    {isRequirePOCode && (
                        <>
                            <Divider style={{ marginTop: '40px', marginBottom: '40px' }} />
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <TextFieldDefault
                                        isNoLabel={false}
                                        title={t('PO Code')}
                                        placeholder={t('Nhập mã PO')}
                                        control={control}
                                        name='po_code'
                                        require={isRequirePOCode}
                                        error={isRequirePOCode ? _.get(errors, 'po_code', '') : ''}
                                        isDisable={isLoadingPOCode || isReadOnly}
                                        inputProps={{
                                            pattern: '[a-zA-Z0-9]*',
                                            maxLength: 150,
                                        }}
                                        textFieldStyle={{
                                            minHeight: 40,
                                        }}
                                    />
                                </Box>
                            </Grid>
                        </>
                    )}
                </Grid>
            </CollapseTaskComponent>
        </Box>
    );
};

export default memo(Submit);
