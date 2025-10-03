import { Box, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import useStyles from './styles';
import CheckboxLabelcustom from '@helpers/CheckboxLabel';
import * as _ from 'lodash';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import { getUserInfoAruze } from '@commons/storage';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DateObject } from 'react-multi-date-picker';
import moment from 'moment';
import { searchApi } from '@services/apis/search';
import { getConfigInfoApi, getServiceInfoApi } from '@services/apis/config';
import { commonApi } from '@services/apis/common';
import CustomizedCheckedLabel from '@commons/Checked/CustomizedCheckedLabel';
import AutoSelect from '@commons/AutoSelect';
import FilterReportRating from '@components/ReportRating/Common/FilterReportRating';
import { useTranslation } from 'react-i18next';

const Filter = (props) => {
    const {
        filterReport,
        setDepartment,
        department,
        setDepartmentDefault,
        departmentDefault,
        checkedType,
        setCheckedType,
        setIsReload,
    } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const { t } = useTranslation();
    var current = new Date();
    var weekstart = current.getDate() - current.getDay() + 1;
    var startOfWeek = new DateObject(new Date(current.setDate(weekstart)));
    var endOfWeek = new DateObject(new Date());
    const [createDate, setCreateDate] = useState([startOfWeek, endOfWeek]);
    const [isSearching, setIsSearching] = useState(false);
    const [departments, setDepartments] = useState([]);

    //service
    const [dataListService, setDataListService] = useState([]);
    const [dataSearchListService, setDataSearchListService] = useState([]);
    const [dataSearchService, setDataSearchService] = useState(null);
    const [dataDefaultService, setDataDeafultService] = useState(null);

    // type_id
    const [dataSearchType, setDataSearchType] = React.useState();
    const [type, setType] = useState([]);
    const [dataListType, setDataListType] = useState([]);
    const [dataSearchListType, setDataSearchListType] = useState([]);
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);

    //service
    const [service, setService] = useState([]);

    filterReport.service_id = service && service?.id ? service?.id : undefined;
    filterReport.request_type_id = type && type.length > 0 ? type.map((val) => val.id) : undefined;
    filterReport.filter_date =
        createDate && createDate.length > 0
            ? createDate.map((val) => val.format('YYYY-MM-DD'))
            : undefined;

    useEffect(() => {
        if (!_.isEmpty(dataDefaultService)) {
            setService(dataDefaultService);
            getListRequestType({
                login: userInfo?.login,
                type_menu: 'cms',
                service_ids: dataDefaultService?.id ? [dataDefaultService?.id] : [],
                limit: 20,
                page: 1,
                sort: 'code',
            });
        }
    }, [dataDefaultService]);

    const getListRequestType = (data) => {
        getListRequestTypesApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataListType(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };

    useEffect(() => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    filter_conditions: {},
                    limit: 20,
                    page: 1,
                },
            },
            key: 'hr.department',
            method: 'get_list_by_login_user',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    const departments = convertDataListDescription(DATA.records);
                    setDepartments(departments);
                    setDepartment(departments[0]);
                    setDepartmentDefault(departments[0]);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban'
                );
                console.log(error, '<<<------error');
            });
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        setIsSearching(true);
        if (!_.isEmpty(String(inputValue))) {
            if (fieldName === 'service_id') {
                const payload = {
                    key_word: inputValue,
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    model: 'generic.service',
                    modelName: 'service',
                    type_menu: 'cms',
                };
                return setDataSearchService(payload);
            }
        }
        if (fieldName === 'departmentApprove') {
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        filter_conditions: {
                            keyword: inputValue,
                        },
                        limit: 20,
                        page: 1,
                    },
                },
                key: 'hr.department',
                method: 'get_list_by_login_user',
            };
            commonApi(payload)
                .then((response) => {
                    const { data = {} } = response;
                    const { result = {} } = data;
                    const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                    if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                        const departments = convertDataListDescription(DATA.records);
                        setDepartments(departments);
                        setIsSearching(false);
                    } else {
                        toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
                    }
                })
                .catch((error) => {
                    toastFail(
                        error?.result?.MESSAGE
                            ? error.result.MESSAGE
                            : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban'
                    );
                    console.log(error, '<<<------error');
                });
        }
        if (_.isEmpty(String(inputValue))) {
            setIsSearching(false);
            setDataSearchService(null);
            setIsSearchSuccess(false);
            setDataSearchListService([]);
        }
    };

    const onChangeSearchType = (inputValue) => {
        setIsSearching(true);
        if (!_.isEmpty(inputValue)) {
            const payload = {
                limit: 20,
                page: 1,
                login: userInfo?.login,
                type_menu: 'cms',
                service_ids: service?.id ? [service?.id] : [],
                keyword: inputValue,
            };
            return setDataSearchType(payload);
        }
        if (_.isEmpty(inputValue)) {
            setIsSearching(false);
            setDataSearchType(null);
            setDataSearchListType([]);
            setIsSearchSuccess(false);
        }
    };

    const handleChooseOptions = (key, value) => {
        if (key == 'service_id') {
            getListRequestType({
                ...dataSearchType,
                service_ids: value?.value ? [value?.value] : [],
                limit: 20,
                page: 1,
                sort: 'code',
            });
        }
        if (key == 'departmentApprove') {
            if (_.isEmpty(value)) {
                setDepartment(departmentDefault);
            }
        }
    };

    useEffect(() => {
        if (createDate?.length <= 0 || !createDate) {
            setCreateDate([startOfWeek, endOfWeek]);
            setIsReload(true);
        }
    }, [createDate]);

    useEffect(() => {
        if (dataSearchType) {
            const timeOutId = setTimeout(() => {
                getListRequestTypesApi(dataSearchType)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', DATA = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(DATA);
                            setDataSearchListType(newArr);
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
    }, [dataSearchType]);

    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess ? dataSearchListType : dataListType;

    useEffect(() => {
        getListService();
        getDataDeafaultService();
    }, []);

    const getListService = () => {
        const payload = {
            config_type: 'service',
            limit: 20,
            page: 1,
        };
        getConfigInfoApi(payload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', info_request = {} } = result;
                const { list_service = [] } = info_request;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(list_service);
                    setDataListService(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };

    const getDataDeafaultService = () => {
        const payload = {
            login: userInfo?.login,
            department_id: Number(userInfo.department_id),
            limit: 20,
            page: 1,
        };
        getServiceInfoApi(payload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', list_service = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(list_service);
                    newArr?.length > 0 && setDataDeafultService(newArr[newArr?.length - 1]);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };

    useEffect(() => {
        if (dataSearchService) {
            const timeOutId = setTimeout(() => {
                searchApi(dataSearchService)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', list_result = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(list_result);
                            setDataSearchListService(newArr);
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
    }, [dataSearchService]);

    const listOptionsService =
        !_.isEmpty(dataSearchListService) && isSearchSuccess
            ? dataSearchListService
            : dataListService;
    return (
        <FilterReportRating>
            <Box style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: 16
            }}>
                <Box className={classes.itemFilter}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                            {t('phong_ban')}
                        </Typography>
                        <SelectFieldSearch
                            name="departmentApprove"
                            error=""
                            control={control}
                            placeholder={t('chon_phong_ban')}
                            value={department}
                            setValue={setDepartment}
                            dataOption={isSearching ? [] : departments}
                            isSearching={isSearching}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            handleChange={(event) => handleChooseOptions('departmentApprove', event)}
                        />
                    </div>
                </Box>

                <Box className={classes.itemFilter}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                            {t('thoi_gian')}
                        </Typography>
                        <RangeDateCustomize value={createDate} onChange={setCreateDate} />
                    </div>
                </Box>

                <Box className={classes.itemFilter}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                            {t('nhom_chuc_nang')}
                        </Typography>
                        <SelectFieldSearch
                            name={'service_id'}
                            placeholder={t('chon_nhom_chuc_nang')}
                            control={control}
                            isSearching={isSearching}
                            dataOption={isSearching ? [] : _.uniqBy(listOptionsService, 'id')}
                            handleChange={(event) => handleChooseOptions('service_id', event)}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            value={service}
                            setValue={setService}
                        />
                    </div>
                </Box>
                
                <Box className={classes.itemFilter}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                            {t('chu_de')}
                        </Typography>
                        <AutoSelect
                            dataOption={listOptionsType}
                            listSelected={type}
                            setListSelected={setType}
                            placeholder={t('chon_chu_de')}
                            handleChangeSearch={_.debounce(onChangeSearchType, 100)}
                            handleChange={(event) => handleChooseOptions('request_type_id', event)}
                        />
                    </div>
                </Box>

                <Box className={classes.itemFilter}>
                    <CustomizedCheckedLabel
                        label={t('chu_de_trong_tam')}
                        checked={checkedType}
                        setChecked={setCheckedType}
                    />
                </Box>
            </Box>
        </FilterReportRating>
    );
};

export default React.memo(Filter);
