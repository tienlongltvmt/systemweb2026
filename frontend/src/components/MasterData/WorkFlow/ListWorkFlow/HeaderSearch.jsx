import React, { useState, useEffect, memo, useRef } from 'react';
import { Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import { useForm } from 'react-hook-form';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { getConfigInfoApi } from '@services/apis/config';
import { searchApi } from '@services/apis/search';
import { getListDepartmentApi } from '@services/apis/assignCode';
import { getListCategoryV2 } from "@services/apis/workflow";
import ButtonSearch from '@components/MasterData/ButtonSearch';
import TextFieldDefault from "@commons/TextFieldDefault";
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';

const listOptionAction = [
    {
        id: 1,
        value: 'none',
        label: 'Tất cả',
    },
    {
        id: 2,
        value: true,
        label: 'Hiệu lực',
    },
    {
        id: 3,
        value: false,
        label: 'Hết hiệu lực',
    },
];

const listOptionMapping = [
    {
        id: 1,
        value: true,
        label: 'Đã khai báo đủ',
    },
    {
        id: 2,
        value: false,
        label: 'Chưa khai báo',
    },
]

const HeaderSearch = (props) => {
    const { handleChangeFilterWork, filterWork, actionSearchWorkFlow, contentSearch, setContentSearch } = props;
    const classes = useStyles();
    const { control, watch, setValue } = useForm();
    //contants
    const userInfo = getUserInfoAruze()?.login;
    // state
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    // type_id
    const [dataSearchType, setDataSearchType] = React.useState();
    const [dataListType, setDataListType] = useState([]);
    const [dataSearchListType, setDataSearchListType] = useState([]);
    //department
    const [dataSearchDepartment, setDataSearchDepartment] = useState(null);
    const [ListDepartment,setListDepartment] = useState([]);
    const [listSearchDepartment,setListSearchDepartment] = useState([]);
    //service
    const [dataListService, setDataListService] = useState([]);
    const [dataSearchListService, setDataSearchListService] = useState([]);
    const [dataSearchService, setDataSearchService] = useState(null);
    //category
    const [dataCategory, setDataCategory] = useState([]);
    const [dataSearchCategory, setDataSearchCategory] = useState([]);
    const [listSearchCategory, setListSearchCategory] = useState([]);
    //searching
    const [isSearching, setIsSearching] = useState(false);

    const prevFiltersRef = useRef(filterWork?.value || {});
    const shouldAutoSearchRef = useRef(false);

    // selector
    // department
    const listOptionDepartment =
        !_.isEmpty(listSearchDepartment) && isSearchSuccess
            ? listSearchDepartment
            : ListDepartment

    useEffect(()=>{
        getDepartment();
        getCategory({
            filter_condition: {},
            limit: 100,
            login: userInfo,
            type_menu: "cms",
        });
    },[])

    const getDepartment = () => {
        getListDepartmentApi(
        {filter_condition: {},
            limit: 20,
            login: userInfo,
            page: 1
        })
        .then(response =>{
            const { result = {} } = response?.data;
            const { RESULT = '', department_list = [] } = result;
            if (RESULT === 'SUCCESS') {
                const newArr = convertDataListDescription(department_list);
                setListDepartment(newArr);
            }
        })
        .catch(error => {console.error("error-->",error)})
    }
    
    const getCategory = (data) => {
        getListCategoryV2(data)
            .then(response =>{
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataCategory(newArr);
                }
            })
            .catch(error => {console.error("error-->",error)})
    }
    //choose
    const handleChooseOptions = (key, value) => {
        if (key == 'service_id') {
            setValue('request_type_id', '');
            getListRequestType({
                ...dataSearchType,
                service_ids: value?.value ? [value?.value] : [],
                limit: 20,
                page: 1,
            });
        }
        if (key === 'request_type_id') {
            getCategory({
                filter_condition: {
                    type_id: value?.value
                },
                limit: 100,
                login: userInfo,
                type_menu: 'cms',
            });
        }

        const AUTO_KEYS = ['service_id', 'request_type_id', 'department_id', 'active', 'has_assignment_rule', 'category_id'];
        if (AUTO_KEYS.includes(key)) shouldAutoSearchRef.current = true;

        return handleChangeFilterWork(key, value);
    };

    const renderFooterPopup = () => {
        return (
            <Box className={classes.footer}>
                <ButtonSearch onClick={actionSearchWorkFlow} style={{width: 'auto'}} styleTitle={{color: '#fff'}} title='Tìm kiếm'/>
            </Box>
        );
    };
    //list option convert

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                actionSearchWorkFlow();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filterWork]);
    // department
    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                getListDepartmentApi(dataSearchDepartment)
                    .then(response =>{
                        const { result = {} } = response?.data;
                        const { RESULT = '', department_list = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataListDescription(department_list);
                            setListSearchDepartment(newArr);
                        }
                    })
                    .catch(error => {console.error("error-->",error)})
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);

    useEffect(() => {
        const current = filterWork?.value || {};
        const prev = prevFiltersRef.current || {};

        const changed =
            prev.service_id?.value !== current.service_id?.value ||
            prev.request_type_id?.value !== current.request_type_id?.value ||
            prev.department_id?.value !== current.department_id?.value ||
            prev.active !== current.active ||
            prev.has_assignment_rule !== current.has_assignment_rule ||
            prev.category_id?.value !== current.category_id?.value;

        prevFiltersRef.current = current;

        if (changed && shouldAutoSearchRef.current) {
            shouldAutoSearchRef.current = false;
            setTimeout(() => {
                actionSearchWorkFlow();
            }, 0);
        }
    }, [filterWork, actionSearchWorkFlow]);

    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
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
            if (fieldName === 'department_id') {
                const payload = {
                    login: userInfo,
                    limit: 20,
                    page: 1,
                    filter_condition: {
                        keyword: inputValue,
                    },
                };
                return setDataSearchDepartment(payload);
            }
            if (fieldName === 'request_type_id') {
                const payload = {
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    type_menu: 'cms',
                    service_ids: filterWork?.filter_condition?.service_id
                        ? [filterWork?.filter_condition?.service_id]
                        : [],
                    keyword: String(inputValue),
                };
                return setDataSearchType(payload);
            }
            if (fieldName === 'category_id') {
                const payload = {
                    login: userInfo,
                    filter_domain_type: filterWork?.value['request_type_id']?.value,
                    key_word: inputValue,
                    limit: 100,
                    model: "request.category",
                    modelName: "typeWork",
                    type_menu: "cms",
                };
                setDataSearchCategory(payload)
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setDataSearchDepartment(null);
            setDataSearchService(null);
            setDataSearchType(null);
            setDataSearchCategory(null);
            setDataSearchListType([]);
            setListSearchCategory([]);
            setIsSearchSuccess(false);
            setListSearchDepartment([]);
            setDataSearchListService([]);
        }
    };
    // type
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

    useEffect(() => {
        getListRequestType({
            login: userInfo?.login,
            type_menu: 'cms',
            service_ids: [],
            limit: 20, // optional,
            page: 1, // optional
        });
    }, []);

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
    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess ? dataSearchListType : dataListType;
    //service
    useEffect(() => {
        if (dataSearchService) {
            const timeOutId = setTimeout(() => {
                searchApi({limit: 20, page: 1, ...dataSearchService})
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

    useEffect(() => {
        if (dataSearchCategory) {
            const timeOutId = setTimeout(() => {
                searchApi({limit: 20, page: 1, ...dataSearchCategory})
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', list_result = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(list_result);
                            setListSearchCategory(newArr);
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
    }, [dataSearchCategory]);

    useEffect(() => {
        getListService({
            config_type: 'service',
            limit: 100,
            page: 1,
        });
    }, []);

    const getListService = (data) => {
        getConfigInfoApi(data)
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
    const listOptionsService =
        !_.isEmpty(dataSearchListService) && isSearchSuccess
            ? dataSearchListService
            : dataListService;

    const listOptionsCategory = !_.isEmpty(dataSearchCategory) && isSearchSuccess ? listSearchCategory : dataCategory;

    // Reset search state khi clear giá trị từ dropdown (không phải từ input)
    // Khi clear giá trị, reset state search của field đó để hiển thị lại danh sách gốc
    useEffect(() => {
        const serviceId = filterWork?.value['service_id'];
        if (!serviceId) {
            // Reset state search cho service_id khi giá trị bị clear
            // Khi dataSearchListService = [], logic hiển thị sẽ tự động dùng dataListService (danh sách gốc)
            setDataSearchService(null);
            setDataSearchListService([]);
        }
    }, [filterWork?.value['service_id']]);

    useEffect(() => {
        const departmentId = filterWork?.value['department_id'];
        if (!departmentId) {
            // Reset state search cho department_id khi giá trị bị clear
            setDataSearchDepartment(null);
            setListSearchDepartment([]);
        }
    }, [filterWork?.value['department_id']]);

    useEffect(() => {
        const requestTypeId = filterWork?.value['request_type_id'];
        if (!requestTypeId) {
            // Reset state search cho request_type_id khi giá trị bị clear
            setDataSearchType(null);
            setDataSearchListType([]);
        }
    }, [filterWork?.value['request_type_id']]);

    useEffect(() => {
        const categoryId = filterWork?.value['category_id'];
        if (!categoryId) {
            // Reset state search cho category_id khi giá trị bị clear
            setDataSearchCategory(null);
            setListSearchCategory([]);
        }
    }, [filterWork?.value['category_id']]);
    return (
        <Box className={classes.headerContainer}>
            <Grid container className={classes.headerSelect}>
                <SelectFieldSearch
                    name={'service_id'}
                    placeholder="Chọn nhóm chức năng"
                    label="Nhóm chức năng"
                    control={control}
                    isSearching={isSearching}
                    dataOption={isSearching ? [] : _.uniqBy(listOptionsService, 'id')}
                    handleChange={(event) => handleChooseOptions('service_id', event)}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    value={filterWork?.value['service_id']}
                    labelMarginBottom={12}
                />
                {/* <SelectFieldSearch
                    name={'request_type_id'}
                    control={control}
                    placeholder="Chọn CNNV"
                    label="Chức năng nhiệm vụ"
                    dataOption={isSearching ? [] : _.uniqBy(listOptionsType, 'id')}
                    isSearching={isSearching}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    handleChange={(event) => handleChooseOptions('request_type_id', event)}
                    value={filterWork?.value['request_type_id']}
                    labelMarginBottom={12}
                /> */}
                <NewTopicTreeSelect
                    handleChange={(event) => handleChooseOptions('request_type_id', event)}
                    control={control}
                    serviceId={watch('service_id')}
                    name='request_type_id'
                    id='request_type_id'
                    typeMenu='task'
                    checkConfigRequestRule={false}
                    textFieldStyle={{
                        marginTop: 12,
                        minHeight: 42,
                        height: 42,
                        // padding: '4px 26px 7px 15px',
                    }}
                    styleLabel={{
                        fontSize: 14,
                        fontWeight: 500,
                    }}
                />
                <SelectFieldSearch
                    name={'department_id'}
                    placeholder="Tất cả đơn vị"
                    label="Đơn vị"
                    control={control}
                    dataOption={isSearching ? [] : _.uniqBy(listOptionDepartment, 'id')}
                    isSearching={isSearching}
                    handleChange={(event) => handleChooseOptions('department_id', event)}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    value={filterWork?.value['department_id']}
                    labelMarginBottom={12}
                />
                <SelectFieldSearch
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Chọn trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) => handleChooseOptions('active', event)}
                    value={filterWork?.value['active']}
                    labelMarginBottom={12}
                />
                <SelectFieldSearch
                    name={'has_assignment_rule'}
                    label="Quy tắc giao việc"
                    control={control}
                    placeholder="Chọn quy tắc giao việc"
                    dataOption={listOptionMapping || []}
                    handleChange={(event) => handleChooseOptions('has_assignment_rule', event)}
                    value={filterWork?.value['has_assignment_rule']}
                    labelMarginBottom={12}
                />
                <SelectFieldSearch
                    name={'category_id'}
                    label="Loại công việc"
                    control={control}
                    placeholder="Chọn loại công việc"
                    isSearching={isSearching}
                    dataOption={isSearching ? [] : _.uniqBy(listOptionsCategory, 'id')}
                    handleChange={(event) => handleChooseOptions('category_id', event)}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    value={filterWork?.value['category_id']}
                    labelMarginBottom={12}
                />
                <TextFieldDefault
                    name='name'
                    error=''
                    control={control}
                    title='Nhập nội dung tìm kiếm'
                    placeholder='Tìm kiếm theo mã Luồng quy trình'
                    value={contentSearch}
                    setValue={setContentSearch}
                    labelMarginBottom={12}
                />
                {renderFooterPopup()}
            </Grid>
        </Box>
    );
};

export default memo(HeaderSearch);
