import React, { useState, useEffect, forwardRef, useImperativeHandle } from "react";
import useStyles from "./styles";
import { Box, Grid } from "@material-ui/core";
import { useSelector } from "react-redux";
import * as _ from "lodash";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getListRequestTypesApi } from "@services/apis/configurationTopic";
import { getConfigInfoApi } from "@services/apis/config";
import { searchApi } from "@services/apis/search";
import { getListDepartmentApi } from "@services/apis/assignCode";
import { getUserInfoAruze } from "@commons/storage";
import { convertDataItem, convertDataList, convertDataListDescription } from "@constants/shared";
import { getListCategoryV2 } from "@services/apis/workflow";

const ItemForm = (props, ref) => {
    const {
        control,
        errors,
        setValue
    } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze()?.login;
    // state
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    // type_id
    const [dataSearchType, setDataSearchType] = React.useState();
    const [dataListType, setDataListType] = useState([]);
    const [dataSearchListType, setDataSearchListType] = useState([]);
    //department
    const [dataSearchDepartment, setDataSearchDepartment] = useState(null);
    const [ListDepartment, setListDepartment] = useState([]);
    const [listSearchDepartment, setListSearchDepartment] = useState([]);
    //service
    const [dataListService, setDataListService] = useState([]);
    const [dataSearchListService, setDataSearchListService] = useState([]);
    const [dataSearchService, setDataSearchService] = useState(null);
    //category
    const [dataCategory, setDataCategory] = useState([]);
    const [dataSearchCategory, setDataSearchCategory] = useState([]);
    const [listSearchCategory, setListSearchCategory] = useState([]);

    const [filterWork, setFilterWork] = useState({ value: {} });

    const listOptionDepartment =
        !_.isEmpty(listSearchDepartment) && isSearchSuccess
            ? listSearchDepartment
            : ListDepartment;

    useEffect(() => {
        getDepartment();
        getCategory({
            filter_condition: {},
            limit: 100,
            login: userInfo,
            type_menu: "cms",
        });
    }, []);
    const handleChangeFilterWork = (key, value) => {
        if (key === "service_id") {
            return setFilterWork({
                ...filterWork,
                page: 1,
                filter_condition: {
                    ...filterWork.filter_condition,
                    service_id: value?.value,
                    request_type_id: "",
                },
                value: {
                    ...filterWork.value,
                    service_id: value,
                    request_type_id: null,
                },
            });
        }
        if (key) {
            setFilterWork({
                ...filterWork,
                page: 1,
                filter_condition: {
                    ...filterWork.filter_condition,
                    [key]: value?.value,
                },
                value: {
                    ...filterWork.value,
                    [key]: value,
                },
            });
        }
    };

    const getDepartment = () => {
        getListDepartmentApi({
            filter_condition: {},
            limit: 20,
            login: userInfo,
            page: 1,
        })
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = "", department_list = [] } = result;
                if (RESULT === "SUCCESS") {
                    const newArr = convertDataListDescription(department_list);
                    setListDepartment(newArr);
                }
            })
            .catch((error) => {
                console.error("error-->", error);
            });
    };
    //choose
    const handleChooseOptions = (key, value) => {
        if (key == "service_id") {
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
                type_menu: "cms",
            });
        }
        return handleChangeFilterWork(key, value);
    };

    // department
    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                getListDepartmentApi(dataSearchDepartment)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = "", department_list = [] } = result;
                        if (RESULT === "SUCCESS") {
                            const newArr = convertDataListDescription(department_list);
                            setListSearchDepartment(newArr);
                        }
                    })
                    .catch((error) => {
                        console.error("error-->", error);
                    })
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);

    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            if (fieldName === "service_id") {
                const payload = {
                    key_word: inputValue,
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    model: "generic.service",
                    modelName: "service",
                    type_menu: "cms",
                };
                return setDataSearchService(payload);
            }
            if (fieldName === "department_id") {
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
            if (fieldName === "request_type_id") {
                const payload = {
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    type_menu: "cms",
                    service_ids: filterWork?.filter_condition?.service_id
                        ? [filterWork?.filter_condition?.service_id]
                        : [],
                    keyword: String(inputValue),
                };
                return setDataSearchType(payload);
            }
            if (fieldName === 'request_category_id') {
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
            setDataSearchListType([]);
            setIsSearchSuccess(false);
            setListSearchDepartment([]);
            setDataSearchListService([]);
            setDataSearchCategory(null);
            setListSearchCategory([]);
        }
    };
    // type
    useEffect(() => {
        if (dataSearchType) {
            const timeOutId = setTimeout(() => {
                getListRequestTypesApi(dataSearchType)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = "", DATA = [] } = result;
                        if (RESULT === "SUCCESS") {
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
            type_menu: "cms",
            service_ids: [],
            limit: 20, // optional,
            page: 1, // optional
        });
    }, []);

    const getListRequestType = (data) => {
        getListRequestTypesApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = "", DATA = [] } = result;
                if (RESULT === "SUCCESS") {
                    const newArr = convertDataList(DATA);
                    setDataListType(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };
    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess
            ? dataSearchListType
            : dataListType;
    //service
    useEffect(() => {
        if (dataSearchService) {
            const timeOutId = setTimeout(() => {
                searchApi(dataSearchService)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = "", list_result = [] } = result;
                        if (RESULT === "SUCCESS") {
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

    //loại công việc
    const getCategory = (data) => {
        getListCategoryV2(data)
            .then(response => {
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataCategory(newArr);
                }
            })
            .catch(error => { console.error("error-->", error) })
    }

    useEffect(() => {
        if (dataSearchCategory) {
            const timeOutId = setTimeout(() => {
                searchApi(dataSearchCategory)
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
            config_type: "service",
            limit: 100,
            page: 1,
        });
    }, []);

    const getListService = (data) => {
        getConfigInfoApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = "", info_request = {} } = result;
                const { list_service = [] } = info_request;
                if (RESULT === "SUCCESS") {
                    const newArr = convertDataList(list_service);
                    setDataListService(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };
    useImperativeHandle(ref, () => ({
        resetData,
        setFilter
    }), [])
    const resetData = () => {
        setFilterWork({
            value: {
                service_id: null,
                request_category_id: null,
                request_type_id: null,
                department_id: null
            }
        })
    }

    const setFilter = data => {
        setFilterWork({
            value: {
                service_id: convertDataItem(data?.service_id),
                request_category_id: convertDataItem(data?.request_category_id),
                request_type_id: convertDataItem(data?.request_type_id),
                department_id: convertDataItem(data?.department_id)
            }
        })
        setValue('service_id', convertDataItem(data?.service_id))
        setValue('request_category_id', convertDataItem(data?.request_category_id))
        setValue('request_type_id', convertDataItem(data?.request_type_id))
        setValue('department_id', convertDataItem(data?.department_id))
    }
    const listOptionsService =
        !_.isEmpty(dataSearchListService) && isSearchSuccess
            ? dataSearchListService
            : dataListService;
    const listOptionsCategory = !_.isEmpty(dataSearchCategory) && isSearchSuccess ? listSearchCategory : dataCategory;

    const dataOptionCategory = isSearching || !filterWork?.value?.request_type_id ? [] : _.uniqBy(listOptionsCategory, "id")
    const dataOptionType = isSearching || !filterWork?.value?.service_id ? [] : _.uniqBy(listOptionsType, "id")
    return (
        <>
            <Grid item container className={classes.reAssignment} spacing={2}>
                <Grid md={6} xs={12} item>
                    <Box className={classes.boxMargin}>
                        <SelectFieldSearch
                            name={"service_id"}
                            placeholder="Chọn nhóm chức năng"
                            label="Nhóm chức năng"
                            control={control}
                            isSearching={isSearching}
                            dataOption={
                                isSearching
                                    ? []
                                    : _.uniqBy(listOptionsService, "id")
                            }
                            handleChange={(event) =>
                                handleChooseOptions("service_id", event)
                            }
                            onChangeSearch={_.debounce(onChangeSearch, 20)}
                            value={filterWork?.value["service_id"]}
                            require={true}
                            error={_.get(errors, 'service_id', '')}
                        />
                    </Box>
                </Grid>
                <Grid md={6} xs={12} item>
                    <Box className={classes.boxMargin}>
                        <SelectFieldSearch
                            name={"request_type_id"}
                            control={control}
                            placeholder="Chọn chức năng nhiệm vụ"
                            label="Chức năng nhiệm vụ"
                            dataOption={dataOptionType}
                            isSearching={isSearching}
                            onChangeSearch={_.debounce(onChangeSearch, 20)}
                            handleChange={(event) =>
                                handleChooseOptions("request_type_id", event)
                            }
                            value={filterWork?.value["request_type_id"]}
                            require={true}
                            error={_.get(errors, 'request_type_id', '')}
                        />
                    </Box>
                </Grid>
            </Grid>
            <Grid item container className={classes.reAssignment} spacing={2}>
                <Grid md={6} xs={12} item>
                    <Box className={classes.boxMargin}>
                        <SelectFieldSearch
                            name={"request_category_id"}
                            label="Loại công việc"
                            control={control}
                            placeholder="Chọn loại công việc"
                            isSearching={isSearching}
                            dataOption={dataOptionCategory}
                            handleChange={(event) =>
                                handleChooseOptions("request_category_id", event)
                            }
                            onChangeSearch={_.debounce(onChangeSearch, 20)}
                            value={filterWork?.value["request_category_id"]}
                            require={true}
                            error={_.get(errors, 'request_category_id', '')}
                        />
                    </Box>
                </Grid>
                <Grid md={6} xs={12} item>
                    <Box className={classes.boxMargin}>
                        <SelectFieldSearch
                            name={"department_id"}
                            placeholder="Chọn đơn vị thẩm định"
                            label="Đơn vị thẩm định"
                            control={control}
                            dataOption={
                                isSearching
                                    ? []
                                    : _.uniqBy(listOptionDepartment, "id")
                            }
                            isSearching={isSearching}
                            handleChange={(event) =>
                                handleChooseOptions("department_id", event)
                            }
                            onChangeSearch={_.debounce(onChangeSearch, 20)}
                            value={filterWork?.value["department_id"]}
                            require={true}
                            error={_.get(errors, 'department_id', '')}
                        />
                    </Box>
                </Grid>
            </Grid>
        </>
    );
};

export default forwardRef(ItemForm);
