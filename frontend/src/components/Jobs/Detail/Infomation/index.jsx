import * as userAction from '@actions/user';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import DepartmentSelectComponent from '@commons/share/DepartmentSelectComponent';
import ProjectTreeSelect from '@commons/share/ProjectTreeSelect';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import TextFieldDefault from '@commons/TextFieldDefault';
import { toastFail } from '@commons/utils';
import {
    convertDataListDescription,
    convertDataListDetail,
    convertDateStringLocalToISOUTC,
    convertDateStringToLocal,
    convertObjectValue,
} from '@constants/shared';
import { Box, Grid } from '@material-ui/core';
import { getDefaultAssignUser } from '@services/actions/personnel';
import { commonApi } from '@services/apis/common';
import { getListDepartmentApi } from '@services/apis/department';
import { searchApi } from '@services/apis/search';
import { getAssignUserApi } from '@services/apis/user';
import moment from 'moment';
import React, { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router';
import useStyles from './styles';

const InfomationForEdit = (props) => {
    const {
        dataSource,
        control,
        errors,
        isDisabled,
        getDeadLineRequest,
        setChangeDataCustom,
        setValue,
        dataReturnProfile,
        setDataForEdit,
        getValues,
    } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const statusConfig = useSelector((state) => state.config.status);
    const login = getUserInfoAruze()?.login;
    const [listDepartment, setListDepartment] = useState([]);
    const [departmentId, setDepartmentId] = useState();
    // params search user
    const [isSearchingUser, setIsSearchingUser] = useState(false);
    const [isGetSearchUser, setIsGetSearchUser] = useState(false);
    const [paramsSearchUser, setParamsSearchUser] = useState(null);
    const [dataListSearchUser, setDataListSearchUser] = useState();
    const [paramSearch, setParamSearch] = useState('');
    const [listProfileOption, setListProfileOption] = useState([]);
    //
    const dataDeadline = useSelector((state) => state.config.dataDeadline);
    const statusPerson = useSelector((state) => state.personnel.status);
    const dataDefaultAssignUser = useSelector((state) => state.personnel?.dataAssignUser);
    const [isSearching, setIsSearching] = useState(false);
    const [isSearchSuccess, setIsSearchSuccess] = useState([]);
    const [listDataSearchDepartment, setListDataSearchDepartment] = useState([]);
    useEffect(() => {
        if (dataSource) {
            setDepartmentId(dataSource?.department_id?.id);
            getDepartmentWithTypeId(dataSource?.request_type?.id);
        }
    }, [dataSource]);
    const getDepartmentList = async (request_type_id) => {
        try {
            const payload = {
                limit: 20,
                login,
                page: 1,
                request_type_id: request_type_id ? +request_type_id : false,
            };
            const response = await getListDepartmentApi(payload);
            const { data = {} } = response;
            const { result = {} } = data;
            const { RESULT = '', list_department = [], MESSAGE = '' } = result;
            if (RESULT === 'SUCCESS') {
                const newData =
                    list_department?.length > 0 ? convertDataListDescription(list_department) : [];
                setListDepartment(newData);
            } else {
                toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra');
            }
        } catch (error) {
            toastFail(error?.data?.message ? error?.data?.message : 'Đã có lỗi xảy ra');
            console.error(error);
        }
    };

    // useEffect(() => {
    //     getDepartmentList();
    // }, []);
    const listViewDepartments =
        !_.isEmpty(listDataSearchDepartment) && isSearchSuccess
            ? listDataSearchDepartment
            : listDepartment;
    const listUserAssign = useSelector((state) => state.user.dataAssignUser);
    const listConvertUserAssign = !_.isEmpty(listUserAssign)
        ? convertDataListDetail(listUserAssign, true)
        : [];

    const handleChangeDepartment = (event) => {
        if (event?.value) {
            setDepartmentId(event?.value);
            getAssignUserInfo(event?.value);
            getDeadLineRequest({ department_id: event?.value });
        } else {
            dispatch(userAction.resetAssignUser());
        }
        setValue('deadline_date', 'none');
        setValue('user_id', null);
        setChangeDataCustom('department_id', event);
    };
    const getAssignUserInfo = (department_id) => {
        dispatch(
            getDefaultAssignUser({
                login,
                category_id: dataSource?.category_id?.id,
                department_id: +department_id,
                type_id: dataSource?.request_type?.id,
                request_type: 'cms',
                attribute_ids: [],
                attribute_value_ids: [],
                unit_code_id: false,
            })
        );
    };
    const isEdit = id && isDisabled ? true : false;
    const handleChangeUser = (event) => {
        if (event?.detail) {
            const newDetail = {
                id: event?.detail?.department_id,
                name: event?.detail?.department_name,
                code: event?.detail?.barcode,
            };
            const departmentUser = newDetail;
            setValue('department_id', departmentUser);
        }
        setChangeDataCustom('user_id', event);
    };

    useEffect(() => {
        if (departmentId) {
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
        }
    }, [departmentId]);

    useEffect(() => {
        const { isGetDefaultAssign } = statusPerson;
        if (isGetDefaultAssign && dataDefaultAssignUser) {
            const { user_id = false } = dataDefaultAssignUser;
            if (user_id) {
                setValue('user_id', convertObjectValue(user_id, true));
                setChangeDataCustom('user_id', convertObjectValue(user_id, true));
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
                assign_department_id: Number(dataSource?.department_id?.id),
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

    const [dataSearchDepartment, setDataSearchDepartment] = useState();
    React.useEffect(() => {
        if (!_.isEmpty(paramSearch)) {
            const timeOutId = setTimeout(() => {
                const payload = {
                    data: {
                        login: login,
                        params: {
                            filter_conditions: {
                                keyword: paramSearch,
                            },
                        },
                        limit: 20,
                        page: 1,
                    },
                    key: 'request.request',
                    method: 'get_returned_requests',
                };
                commonApi(payload)
                    .then((res) => {
                        const { data = {} } = res;
                        const { result = {} } = data;
                        const { DATA } = result;
                        if (res.status === 200 && result.RESULT === 'SUCCESS') {
                            setListProfileOption(DATA?.records);
                        }
                    })
                    .finally(() => {
                        setIsSearching(false);
                    });
                return;
            }, 700);
            return () => clearTimeout(timeOutId);
        }
        return;
    }, [paramSearch]);
    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;

        if (!_.isEmpty(inputValue)) {
            setIsSearching(true);
            if (fieldName === 'department_id') {
                const payload = {
                    key_word: inputValue,
                    limit: 20,
                    login: login,
                    model: 'hr.department',
                    modelName: 'department',
                    type_menu: 'cms',
                    request_type_id: dataSource?.request_type?.id
                        ? dataSource?.request_type?.id
                        : false,
                };
                setDataSearchDepartment(payload);
            }
            if (fieldName === 'returned_request_ids') {
                setParamSearch(inputValue);
            }
        }

        if (_.isEmpty(inputValue)) {
            setDataSearchDepartment(null);
            setIsSearchSuccess(true);
            setIsSearching(false);
            setListDataSearchDepartment([]);
            setListProfileOption([]);
            setParamSearch('');
        }
    };

    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                searchApi(dataSearchDepartment)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', list_result = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataListDescription(list_result);
                            setListDataSearchDepartment(newArr);
                        }
                    })
                    .catch((err) => {
                        console.error(err);
                    })
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);

    useEffect(() => {
        const { isGetDeadline } = statusConfig;
        if (isGetDeadline && dataDeadline) {
            const newDate = convertDateStringToLocal(dataDeadline);
            setChangeDataCustom('deadline_date', newDate);
        }
    }, [statusConfig]);

    const convertData = (data) => {
        const result = data.map((item) => ({
            id: item?.id,
            value: item?.id,
            label: item?.name || item?.label,
        }));
        return result;
    };
    const listConvertOption =
        listProfileOption && listProfileOption?.length > 0 ? convertData(listProfileOption) : [];

    const handleProfile = (data) => {
        setDataForEdit({
            ...dataSource,
            returned_request_ids: data,
        });
        setChangeDataCustom('returned_request_ids', data);
    };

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

    const getUser = (type) => {
        if (type === 'task') return t('nguoi_giao');
        if (type === 'service_desk') return t('nguoi_gui');
        return t('nguoi_trinh');
    };
    const handleChangeProject = (event) => {
        setValue('project_id', event);
    };

    return (
        <Box className={classes.root}>
            {/* <Typography className={classes.heading}>Thông tin hồ sơ</Typography> */}
            <Grid container spacing={2}>
                <Grid item md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            name="function"
                            error=""
                            control={control}
                            title={t('nhom_chuc_nang')}
                            disabled
                            value={dataSource?.service_id?.name}
                        />
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            name="theme"
                            error=""
                            control={control}
                            title={t('chu_de')}
                            disabled
                            value={dataSource?.request_type?.name}
                        />
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            name="type"
                            error=""
                            control={control}
                            title={t('loai_cong_viec')}
                            disabled
                            value={dataSource?.category_id?.name}
                        />
                    </Box>
                </Grid>
                <Grid item md={4} xs={12} style={{ minHeight: 57 }}>
                    <Box className={classes.boxSelect}>
                        {/* <ProjectTreeSelect
                            control={control}
                            handleChange={handleChangeProject}
                            value={dataSource?.project_id}
                            is_check_cms={true}
                            active={true}
                        /> */}
                         <TextFieldDefault
                                name="project"
                                error=""
                                control={control}
                                placeholder={t('chon_du_an')}
                                title={t('du_an')}
                                disabled
                                value={`${dataSource?.project_id?.code}-${dataSource?.project_id?.name}`}
                        />
                    </Box>
                </Grid>
                {(isEdit ? dataSource?.request_type?.undefined : dataSource?.type_undefined) && (
                    <>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                {/* <SelectFieldSearch
                                    require
                                    handleChange={handleChangeDepartment}
                                    placeholder="Chọn đơn vị phê duyệt"
                                    label="Đơn vị phê duyệt"
                                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                                    control={control}
                                    dataOption={isSearching ?  []:listViewDepartments}
                                    name="department_id"
                                    isSearching={isSearching}
                                    error={_.get(errors, 'department_id', '')}
                                    isDisable={isEdit}
                                    id="department_id"
                                    value={dataSource?.department_id}
                                /> */}
                                <DepartmentSelectComponent
                                    require
                                    placeholder={t('chon_don_vi_phe_duyet')}
                                    label={t('don_vi_phe_duyet')}
                                    handleChange={handleChangeDepartment}
                                    control={control}
                                    name="department_id"
                                    error={_.get(errors, 'department_id', '')}
                                    id="department_id"
                                    isDisable={true}
                                    filter_conditions={{
                                        approval_permission: true,
                                    }}
                                    value={dataSource?.assign_department_id ? {
                                        id: dataSource?.assign_department_id?.id,
                                        value: dataSource?.assign_department_id?.id,
                                        label: `${dataSource?.assign_department_id?.code} - ${dataSource?.assign_department_id?.name}`,
                                    } : null}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldSearch
                                    require
                                    label={t('nguoi_phe_duyet')}
                                    control={control}
                                    handleChange={handleChangeUser}
                                    dataOption={[{
                                        id: dataSource?.user_id?.id,
                                        value: dataSource?.user_id?.id,
                                        label: dataSource?.user_id?.name
                                    }]}
                                    onChangeSearch={_.debounce(onChangeSearchUser, 100)}
                                    name="user_id"
                                    isSearching={isSearchingUser}
                                    error={_.get(errors, 'user_id', '')}
                                    isDisable={true}
                                    id="user_id"
                                    value={
                                        dataSource?.user_id
                                            ? {
                                                  id: dataSource?.user_id?.id,
                                                  value: dataSource?.user_id?.id,
                                                  label: dataSource?.user_id?.name,
                                              }
                                            : null
                                    }
                                />
                            </Box>
                        </Grid>
                        <Grid item md={4} xs={12}>
                            <Box className={classes.boxSelectDateLine}>
                                <TextFieldDatePicker
                                    id="deadline_date"
                                    require
                                    requireSignal
                                    isNoLabel={false}
                                    title={t('deadline_yeu_cau')}
                                    placeholder={t('chon_deadline_yeu_cau')}
                                    control={control}
                                    setValue={(e) => {
                                        setChangeDataCustom('deadline_date', e);
                                    }}
                                    name="deadline_date"
                                    error={_.get(errors, 'deadline_date', '')}
                                    selectTimeStamp
                                    value={dataSource?.deadline_date}
                                    minDate={new Date()}
                                />
                            </Box>
                        </Grid>
                    </>
                )}

                {dataSource?.milestone_id?.name && (
                    <Grid item md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <TextFieldDefault
                                name="project"
                                error=""
                                control={control}
                                title={t('cot_moc')}
                                disabled
                                value={dataSource?.milestone_id?.name}
                            />
                        </Box>
                    </Grid>
                )}
                {dataSource?.project_id?.name && dataSource?.user_id?.name && (
                    <Grid item md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <TextFieldDefault
                                name="user"
                                error=""
                                control={control}
                                title={t('nguoi_thuc_hien')}
                                disabled
                                value={dataSource?.user_id?.name}
                            />
                        </Box>
                    </Grid>
                )}
                {dataSource?.attribute_value_ids &&
                    dataSource?.attribute_value_ids.map((item, index) => {
                        return (
                            <Grid item md={4} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <TextFieldDefault
                                        name={`attribute-${item.id}`}
                                        error=""
                                        control={control}
                                        title={item.attribute?.name || item.name}
                                        disabled
                                        value={
                                            item?.code && item?.name
                                                ? `[${item?.code}] - ${item.name}`
                                                : item.name
                                        }
                                    />
                                </Box>
                            </Grid>
                        );
                    })}
                {dataSource &&
                    dataSource.related_fund_id &&
                    dataSource?.related_fund_id.id !== 0 && (
                        <Grid item md={4} xs={12} className={classes.GridFiled}>
                            <TextFieldDefault
                                name="related_fund_id"
                                error=""
                                control={control}
                                title={t('ho_so_ngan_sach_lien_quan')}
                                disabled
                                value={dataSource?.related_fund_id?.name}
                            />
                        </Grid>
                    )}
                {/* {dataReturnProfile && dataReturnProfile?.returned_request_ids && dataReturnProfile?.type?.code === 'cms' && (
                    <Grid item md={4} xs={12} className={classes.GridFiled}>
                        <SelectField
                            handleChange={handleProfile}
                            placeholder={dataReturnProfile?.returned_request_ids.length > 0 || !isEdit ? "Nhập mã hồ sơ trả lại" : ''}
                            label="Hồ sơ trả lại"
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            control={control}
                            dataOption={isSearching ?  [] : listConvertOption}
                            name="returned_request_ids"
                            isSearching={isSearching}
                            error={_.get(errors, 'returned_request_ids', '')}
                            id="returned_request_ids"
                            isDisable={isEdit}
                            isMulti
                            value={ dataSource?.returned_request_ids && convertData(dataSource?.returned_request_ids)}
                        />
                    </Grid>
                )} */}
                <Grid item md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            name="author_department_id"
                            error=""
                            control={control}
                            title={t('phong_ban_trinh')}
                            disabled
                            value={dataSource?.author_department_id?.name}
                        />
                    </Box>
                </Grid>
                <Grid item md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <TextFieldDefault
                            name="author"
                            error=""
                            control={control}
                            title={getUser(dataSource?.type?.code)}
                            disabled
                            value={dataSource?.create_uid?.name}
                        />
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};
export default memo(InfomationForEdit);
