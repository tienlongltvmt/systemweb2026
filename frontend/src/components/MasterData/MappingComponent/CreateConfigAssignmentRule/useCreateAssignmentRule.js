import { useState, useEffect } from "react";
import _ from "lodash";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { toastSuccess, toastFail } from "@commons/utils";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { getUserInfoAruze, getTokenAzure } from "@commons/storage";
import { axiosBodyToAPI } from "@services/axiosServices";
import { convertDataList } from "@constants/shared";

// validate schema cần import từ file cũ hoặc truyền vào hook này
// import validate from '../validate';

export default function useCreateAssignmentRule(validate) {
    const {
        formState: { errors },
        handleSubmit,
        setValue,
        control,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [topic, setTopic] = useState("");
    const [valueTextSearchTopic, setValueTextSearchTopic] = useState("");
    const [topics, setTopics] = useState([]);
    const [topicOrigins, setTopicOrigins] = useState([]);
    const [typeWork, setTypeWork] = useState("");
    const [typeWorks, setTypeWorks] = useState([]);
    const [typeWorkOrigins, setTypeWorkOrigins] = useState([]);
    const [unit, setUnit] = useState("");
    const [valueTextSearchUnit, setValueTextSearchUnit] = useState("");
    const [units, setUnits] = useState([]);
    const [unitOrigins, setUnitOrigins] = useState([]);
    const [code, setCode] = useState("");
    const [codes, setCodes] = useState([]);
    const [codeOrigins, setCodeOrigins] = useState([]);
    const [slaNormal, setSLANormal] = useState("");
    const [slaUrgent, setSLAUrgent] = useState("");
    // attribute
    const [listPropertys, setListPropertys] = useState([]);
    const [attributeOrigins, setAttributeOrigins] = useState([]);
    const [propertyNameOptions, setPropertyNameOptions] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);

    // Lấy dữ liệu topic và department
    useEffect(() => {
        const fetData = () => {
            const topicParam = {
                login: userInfo.login,
                type_menu: "cms",
                active: true,
                page: 1,
                limit: 100,
            };
            const departmentParam = {
                login: userInfo.login,
                params: {
                    filter_conditions: {
                        keyword: valueTextSearchUnit,
                    },
                    page: 1,
                    limit: 100,
                },
            };
            setLoading(true);
            const topicRequest = axiosBodyToAPI("POST", `${API_END_POINT}/v2/request_types/list`, topicParam);
            const departmentRequest = axiosBodyToAPI(
                "POST",
                `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`,
                departmentParam,
            );
            Promise.all([topicRequest, departmentRequest])
                .then((res) => {
                    if (res[0]?.data?.result?.RESULT === "SUCCESS") {
                        const data = res[0]?.data?.result?.DATA || [];
                        const convertData = convertDataList(data);
                        setTopics(convertData);
                        setTopicOrigins(convertData);
                    }
                    if (res[1]?.data?.result?.RESULT === "SUCCESS") {
                        const data = res[1]?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setUnits(convertData);
                        setUnitOrigins(convertData);
                    }
                })
                .catch((err) => console.log(err))
                .finally(() => {
                    setLoading(false);
                });
        };
        fetData();
        // eslint-disable-next-line
    }, []);

    // Lấy code khi chọn department
    const getAssignRuleCode = (value) => {
        setLoading(true);
        const codeParam = {
            login: userInfo.login,
            filter_condition: {
                active: true,
                department_id: value ? value.id : undefined,
            },
            page: 1,
            limit: 100,
        };
        axiosBodyToAPI("POST", `${API_END_POINT}/v2/assignment_rule_codes/list`, codeParam)
            .then((res) => {
                if (res?.data?.result?.RESULT === "SUCCESS") {
                    const data = res?.data?.result?.DATA || [];
                    const convertData = data.map((val) => ({
                        id: val?.id,
                        value: val?.id,
                        label: `[${val?.code}] - ${val?.employee?.name}`,
                    }));
                    setCodes(convertData);
                    setCodeOrigins(convertData);
                }
            })
            .catch((err) => console.log(err))
            .finally(() => {
                setLoading(false);
            });
    };

    const handleChangeDepartment = (value) => {
        if (value) {
            getAssignRuleCode(value);
        } else {
            setCodeOrigins([]);
            setCodes([]);
            setCode("");
            setValue("code", "");
        }
    };

    // Lấy typeWork và attribute khi chọn topic
    useEffect(() => {
        if (topic) {
            const paramTypeWork = {
                login: userInfo.login,
                type_menu: "cms",
                filter_conditions: {
                    type_id: topic?.id,
                },
            };
            const paramAttribute = {
                login: userInfo.login,
                config_type: "attribute",
                request_type: "cms",
                type_id: topic?.id,
            };
            const typeWorkRequest = axiosBodyToAPI("POST", `${API_END_POINT}/v2/request_category/list`, paramTypeWork);
            const attributeRequest = axiosBodyToAPI("POST", `${API_END_POINT}/v2/get_attribute_by_request_type`, paramAttribute);
            Promise.all([typeWorkRequest, attributeRequest])
                .then((res) => {
                    if (res[0]?.data?.result?.RESULT === "SUCCESS") {
                        const data = res[0]?.data?.result?.DATA || [];
                        const convertData = convertDataList(data);
                        setTypeWorks(convertData);
                        setTypeWorkOrigins(convertData);
                    }
                    if (res[1]?.data?.result?.RESULT === "SUCCESS") {
                        const data = res[1]?.data?.result?.attribute || [];
                        if (data?.length > 0) {
                            const atts = data.map((val) => {
                                const attValues = val?.attribute_value;
                                let cvt = [];
                                if (attValues?.length > 0) {
                                    cvt = attValues.map((att) => ({
                                        id: att?.attribute_value_id,
                                        value: att?.attribute_value_id,
                                        label: `[${att?.attribute_code}] - ${att?.attribute_value}`,
                                    }));
                                }
                                return {
                                    id: val?.attribute_id,
                                    value: val?.attribute_id,
                                    label: `[${val?.attribute_code}] - ${val?.attribute}`,
                                    attValues: cvt,
                                };
                            });
                            setAttributeOrigins(atts);
                            setPropertyNameOptions(atts);
                        }
                    }
                })
                .catch((err) => console.log(err))
                .finally(() => {});
        }
        // eslint-disable-next-line
    }, [topic]);

    // Đổi propertyName
    const changePropertyName = (val, index) => {
        const property = { propertyName: val, propertyValue: "", propertyValues: val?.attValues };
        listPropertys[index] = property;
        // đặt lại options bỏ bớt đi cái nào đã chọn
        const arr = attributeOrigins.filter((val) => listPropertys.findIndex((property) => property?.propertyName?.id === val?.id) === -1);
        setPropertyNameOptions(arr);
        setListPropertys([...listPropertys]);
    };

    // Đổi propertyValue
    const changePropertyValue = (val, index) => {
        const property = { ...listPropertys[index], propertyValue: val };
        listPropertys[index] = property;
        setListPropertys([...listPropertys]);
    };

    // Search topic
    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (valueTextSearchTopic) setIsSearching(true);
            else setIsSearching(false);
            if (valueTextSearchTopic) {
                const topicParam = {
                    keyword: valueTextSearchTopic,
                    login: userInfo.login,
                    type_menu: "cms",
                    active: true,
                    page: 1,
                    limit: 100,
                };
                axiosBodyToAPI("POST", `${API_END_POINT}/v2/request_types/list`, topicParam)
                    .then((res) => {
                        if (res?.data?.result?.RESULT === "SUCCESS") {
                            const data = res?.data?.result?.DATA || [];
                            const convertData = convertDataList(data);
                            setTopics(convertData);
                        }
                    })
                    .catch((err) => console.log(err))
                    .finally(() => {});
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
        // eslint-disable-next-line
    }, [valueTextSearchTopic]);

    // Search unit
    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (valueTextSearchUnit) setIsSearching(true);
            else setIsSearching(false);
            if (valueTextSearchUnit) {
                const departmentParam = {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            keyword: valueTextSearchUnit,
                        },
                        page: 1,
                        limit: 100,
                    },
                };
                axiosBodyToAPI("POST", `${API_END_POINT}/v2/common/hr.department/get_contact_department_list`, departmentParam)
                    .then((res) => {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setUnits(convertData);
                    })
                    .catch((err) => console.log(err))
                    .finally(() => {});
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
        // eslint-disable-next-line
    }, [valueTextSearchUnit]);

    // Hàm submit tạo mới

    const handleAction = (paramObj, onSuccess, onError, id) => {
        
        if (!paramObj) {
            console.error("❌ Thiếu paramObj:", paramObj);
            return;
        }

        (id
            ? axiosBodyToAPI("POST", `${API_END_POINT}/v2/generic_assign_policy/update`, paramObj)
            : axiosBodyToAPI("POST", `${API_END_POINT}/v2/common/generic.assign.policy.rule/create_assignment_rule`, paramObj))
                  .then((res) => {
                      if (res?.data?.result?.RESULT === "SUCCESS") {
                          // toastSuccess('Tạo mới quy tắc giao việc thành công');
                          onSuccess?.(res);
                      } else {
                          // toastFail('Tạo mới quy tắc giao việc thất bại');
                          onError?.(res);
                      }
                  })
                  .catch((err) => {
                      toastFail("Gọi API lỗi");
                      onError?.(err);
                  });
    };

    return {
        errors,
        handleSubmit,
        setValue,
        control,
        loading,
        isSearching,
        topic,
        setTopic,
        valueTextSearchTopic,
        setValueTextSearchTopic,
        topics,
        topicOrigins,
        typeWork,
        setTypeWork,
        typeWorks,
        typeWorkOrigins,
        unit,
        setUnit,
        valueTextSearchUnit,
        setValueTextSearchUnit,
        units,
        unitOrigins,
        code,
        setCode,
        codes,
        codeOrigins,
        slaNormal,
        setSLANormal,
        slaUrgent,
        setSLAUrgent,
        listPropertys,
        setListPropertys,
        attributeOrigins,
        propertyNameOptions,
        setPropertyNameOptions,
        isAdmin,
        setIsAdmin,
        changePropertyName,
        changePropertyValue,
        handleChangeDepartment,
        handleAction,
    };
}
