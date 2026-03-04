import React, { useState, useRef, forwardRef, useImperativeHandle, useEffect } from "react";
import { Box, Button, Grid, Typography, Collapse } from "@material-ui/core";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import _ from "lodash";

import SelectFieldSearch from "@commons/SelectFieldSearch";
import SelectWithPagination from "@commons/Pagination/components/SelectWithPagination";
import { TextFieldDefault } from "@helpers/index";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { getUserInfoAruze } from "@commons/storage";
import { convertDataList } from "@constants/shared";
import * as Yup from "yup";
import { toastSuccess, toastFail } from "@commons/utils";
import AutoSelect from "./AutoSelect";
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';

// ======================= VALIDATE =======================
export const validateGeneralInformation = Yup.object().shape({
    unit: Yup.object().typeError("Vui lòng chọn đơn vị").required("Vui lòng chọn đơn vị"),
    functionTask: Yup.object().typeError("Vui lòng chọn chức năng/nhiệm vụ").required("Vui lòng chọn chức năng/nhiệm vụ"),
    workType: Yup.object().typeError("Vui lòng chọn loại công việc").required("Vui lòng chọn loại công việc"),
    counterUnitId: Yup.object().nullable(),
    codeTask: Yup.object().typeError("Vui lòng chọn mã giao việc").required("Vui lòng chọn mã giao việc"),
    attributes: Yup.array().of(
        Yup.object().shape({
            propertyName: Yup.mixed().nullable(),
            propertyValue: Yup.array()
                .nullable()
                .test("required-if-propertyName", "Vui lòng chọn giá trị cho thuộc tính đã chọn", function (value) {
                    const { propertyName } = this.parent;
                    // Nếu có propertyName mà chưa có propertyValue => invalid
                    if (propertyName && (!value || value.length === 0)) {
                        return this.createError({ message: "Vui lòng chọn giá trị cho thuộc tính đã chọn" });
                    }
                    return true;
                }),
        }),
    ),
});

// ======================= COMPONENT =======================
function GeneralInformation(props, ref) {
    const { id } = props;
    const {
        formState: { errors },
        control,
        getValues,
        setValue,
        trigger,
        watch
    } = useForm({
        mode: "onChange",
        resolver: yupResolver(validateGeneralInformation),
        defaultValues: {
            unit: "",
            functionTask: "",
            workType: "",
            position: "",
            level: "",
            unitOfCalculation: "",
            codeTask: "",
            counterUnitId: "",
            attributes: [],
        },
    });
    useEffect(() => {
        setValue("attributes", listPropertys);
    }, [listPropertys]);

    const userInfo = getUserInfoAruze();
    const pendingAttributesRef = useRef(null);

    // ------------------ STATE ------------------
    const [unit, setUnit] = useState("");

    const [functionTask, setFunctionTask] = useState("");
    const [functionTasks, setFunctionTasks] = useState([]);
    const [functionTaskOrigins, setFunctionTaskOrigins] = useState([]);

    const [workType, setWorkType] = useState("");
    const [workTypes, setWorkTypes] = useState([]);
    const [workTypeOrigins, setWorkTypeOrigins] = useState([]);

    const [valueCounterUnitIds, setValueCounterUnitIds] = useState("");
    const [valueCounterUnitId, setValueCounterUnitId] = useState([]);
    const [valueCounterUnitIdOrigins, setValueCounterUnitIdOrigins] = useState("");

    // 🟩 --- MÃ GIAO VIỆC ---
    const [codeTask, setCodeTask] = useState("");
    const [codeTaskOptions, setCodeTaskOptions] = useState([]);
    const [codeTaskOrigins, setCodeTaskOrigins] = useState([]);

    const [attributeOrigins, setAttributeOrigins] = useState([]);
    const [propertyNameOptions, setPropertyNameOptions] = useState([]);
    const [propertyRows, setPropertyRows] = useState([0]);
    const [listPropertys, setListPropertys] = useState([]);
    const nextRowIdRef = useRef(1);

    const [isExpanded, setIsExpanded] = useState(true);

    // ------------------ FETCH INIT ------------------
    const fetchInitData = () => {
        const topicParam = {
            login: userInfo.login,
            type_menu: "cms",
            active: true,
            page: 1,
            limit: 100,
        };
        const counterUnitIdParam = {
            login: userInfo.login,
            params: {
                filter_conditions: { keyword: "" },
                page: 1,
                limit: 100,
            },
        };

        const topicRequest = axiosBodyToAPI("POST", `${API_END_POINT}/v2/request_types/list`, topicParam);
        const counterUnitRequest = axiosBodyToAPI(
            "POST",
            `${API_END_POINT}/v2/common/request.artifact.counter.unit/get_list`,
            counterUnitIdParam,
        );

        Promise.all([topicRequest, counterUnitRequest])
            .then((res) => {
                if (res[0]?.data?.result?.RESULT === "SUCCESS") {
                    const data = convertDataList(res[0]?.data?.result?.DATA || []);
                    setFunctionTasks(data);
                    setFunctionTaskOrigins(data);
                }
                if (res[1]?.data?.result?.RESULT === "SUCCESS") {
                    const data = convertDataList(res[1]?.data?.result?.DATA?.records || []);
                    setValueCounterUnitId(data);
                    setValueCounterUnitIdOrigins(data);
                }
            })
            .catch(console.error);
    };

    useEffect(fetchInitData, []);

    // ------------------ 🟩 FETCH MÃ GIAO VIỆC KHI CHỌN ĐƠN VỊ ------------------
    const getAssignRuleCode = (unitValue) => {
        if (!unitValue?.id) {
            setCodeTaskOptions([]);
            setCodeTaskOrigins([]);
            setCodeTask("");
            return;
        }

        const codeParam = {
            login: userInfo.login,
            filter_condition: {
                active: true,
                department_id: unitValue.id,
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
                    setCodeTaskOptions(convertData);
                    setCodeTaskOrigins(convertData);
                } else {
                    setCodeTaskOptions([]);
                    setCodeTaskOrigins([]);
                }
            })
            .catch(() => {
                setCodeTaskOptions([]);
                setCodeTaskOrigins([]);
            });
    };

    useEffect(() => {
        if (unit) {
            getAssignRuleCode(unit);
        } else {
            setCodeTaskOptions([]);
            setCodeTaskOrigins([]);
            setCodeTask("");
        }
    }, [unit]);


    // ------------------ FETCH ATTRIBUTES WHEN SELECT FUNCTION TASK ------------------
    useEffect(() => {
        if (!functionTask?.id) return;

        const paramTypeWork = {
            login: userInfo.login,
            type_menu: "cms",
            filter_conditions: { type_id: functionTask.id },
        };
        const paramAttribute = {
            login: userInfo.login,
            config_type: "attribute",
            request_type: "cms",
            type_id: functionTask.id,
        };

        Promise.all([
            axiosBodyToAPI("POST", `${API_END_POINT}/v2/request_category/list`, paramTypeWork),
            axiosBodyToAPI("POST", `${API_END_POINT}/v2/get_attribute_by_request_type`, paramAttribute),
        ])
            .then(([workTypeRes, attrRes]) => {
                if (workTypeRes?.data?.result?.RESULT === "SUCCESS") {
                    const data = convertDataList(workTypeRes.data.result.DATA || []);
                    setWorkTypes(data);
                    setWorkTypeOrigins(data);
                }
                if (attrRes?.data?.result?.RESULT === "SUCCESS") {
                    const data = attrRes.data.result.attribute || [];
                    const atts = data.map((val) => {
                        const attValues =
                            val?.attribute_value?.map((att) => ({
                                id: att?.attribute_value_id,
                                value: att?.attribute_value_id,
                                label: `[${att?.attribute_code}] - ${att?.attribute_value}`,
                            })) || [];
                        return {
                            id: val?.attribute_id,
                            value: val?.attribute_id,
                            label: `[${val?.attribute_code}] - ${val?.attribute}`,
                            attValues,
                        };
                    });
                    setAttributeOrigins(atts);
                    setPropertyNameOptions(atts);
                }
            })
            .catch(console.error);
    }, [functionTask?.id]);

    // ------------------ EXPOSE TO PARENT ------------------
    useImperativeHandle(ref, () => ({
        getValues: () => {
            // 🟠 Validate: nếu có propertyName mà không có propertyValue
            const invalidProps = listPropertys.filter((p) => p.propertyName && (!p.propertyValue || p.propertyValue.length === 0));
            console.log(invalidProps.length, "invalidProps.length");

            if (invalidProps.length > 0) {
                toastFail("Vui lòng chọn giá trị cho tất cả thuộc tính đã chọn");
                throw new Error("Vui lòng chọn giá trị cho tất cả thuộc tính đã chọn");
            }
            const attribute_ids = listPropertys.map((p) => p?.propertyName?.id).filter(Boolean);
            const attribute_value_ids = listPropertys.flatMap((p) =>
                Array.isArray(p.propertyValue) ? p.propertyValue.map((v) => v.id) : [],
            );

            return {
                ...getValues(),
                unit,
                functionTask,
                workType,
                codeTask: codeTask?.id || codeTask,
                attribute_ids,
                attribute_value_ids,
            };
        },
        trigger,
        setInitData: (data) => {
            setValue("unit", data.unit);
            setUnit(data.unit);
            setValue("functionTask", data.functionTask);
            setFunctionTask(data.functionTask);
            setValue("workType", data.workType);
            setWorkType(data.workType);
            setValue("counterUnitId", data.counterUnitId || null);
            setValueCounterUnitIds(data.counterUnitId || null);
            setValue("codeTask", data.codeTask);
            setCodeTask(data.codeTask);

            if (Array.isArray(data.attributes)) {
                pendingAttributesRef.current = data.attributes;
            }
        },
    }));

    // ------------------ APPLY PENDING ATTRIBUTES WHEN attributeOrigins READY ------------------
    useEffect(() => {
        if (!attributeOrigins.length || !pendingAttributesRef.current) return;

        const data = pendingAttributesRef.current;
        pendingAttributesRef.current = null;

        // 🧩 Gộp các attribute có cùng attr_code
        const grouped = data.reduce((acc, curr) => {
            const key = curr.attr_code;
            if (!acc[key]) acc[key] = [];
            acc[key].push(curr);
            return acc;
        }, {});

        const converted = Object.values(grouped).map((group, index) => {
            const first = group[0];
            const attDef = attributeOrigins.find((a) => {
                const match = a.label?.match(/^\[(.*?)\]/);
                return match && match[1] === first.attr_code;
            });

            // ✅ Map tất cả các attr_value trong cùng attr_code
            const selectedValues = group.map((att) => {
                const matchedValue = attDef?.attValues?.find(
                    (v) => v.label.includes(att.attr_value_name) || String(v.value) === String(att.attr_value_code),
                ) || {
                    id: att.attr_value_code,
                    value: att.attr_value_code,
                    label: `[${att.attr_value_code}] - ${att.attr_value_name}`,
                };
                return matchedValue;
            });

            return {
                rowId: index,
                propertyName: attDef
                    ? { ...attDef, attValues: attDef.attValues }
                    : {
                          id: first.id,
                          value: first.id,
                          label: `[${first.attr_code}] - ${first.attr_name}`,
                          attValues: selectedValues,
                      },
                propertyValue: selectedValues,
                propertyValues: attDef?.attValues?.length ? attDef.attValues : selectedValues,
            };
        });

        setListPropertys(converted);
        setPropertyRows(converted.map((_, i) => i));
        nextRowIdRef.current = converted.length;
    }, [attributeOrigins]);

    // ------------------ RENDER ------------------
    return (
        <Box className="general-information">
            <Box className="wrapper-info">
                <Box style={{ display: "flex", justifyContent: "space-between", marginBottom: 17 }}>
                    <Typography style={{ color: "#151515", fontWeight: 600, fontSize: 20 }}>Thông tin chung</Typography>
                    <Box style={{ cursor: "pointer" }} onClick={() => setIsExpanded(!isExpanded)}>
                        <svg
                            width="30"
                            height="30"
                            viewBox="0 0 30 30"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            style={{
                                transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                                transition: "transform 0.3s ease",
                            }}
                        >
                            <path d="M22 12L15 18L8 12" stroke="#151515" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </Box>
                </Box>

                <Collapse in={isExpanded}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={4}>
                            <SelectWithPagination
                                name="unit"
                                require
                                error={_.get(errors, "unit", "")}
                                control={control}
                                label="Đơn vị"
                                placeholder="Chọn đơn vị"
                                value={unit}
                                handleChange={(val) => {
                                    setUnit(val);
                                    setValue("unit", val);
                                }}
                                labelMarginBottom={12}
                                filter_conditions={{
                                    hierarchy: true,
                                }}
                                apiConfig={{
                                    key: 'hr.department',
                                    method: 'get_contact_department_list',
                                    transformData: (response) => {
                                        const { data = {} } = response;
                                        const dataDepartment = data?.result?.DATA?.records || [];
                                        return convertDataList(dataDepartment);
                                    },
                                    buildParams: (page, limit, search) => ({
                                        limit,
                                        page,
                                        filter_conditions: {
                                            keyword: search ? search : '',
                                        },
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                                }}
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            {/* <SelectFieldSearch
                                name="functionTask"
                                isDisable={id ? true : false}
                                error={_.get(errors, "functionTask", "")}
                                control={control}
                                label="Chức năng/nhiệm vụ"
                                placeholder="Chọn chức năng nhiệm vụ"
                                value={functionTask}
                                setValue={(val) => {
                                    setFunctionTask(val);

                                    // 🧹 reset thuộc tính mỗi khi đổi functionTask
                                    setAttributeOrigins([]);
                                    setPropertyNameOptions([]);
                                    setListPropertys([]);
                                    setPropertyRows([0]);
                                }}
                                dataOption={functionTaskOrigins}
                                require
                                labelMarginBottom={12}
                            /> */}
                            <NewTopicTreeSelect
                                require
                                handleChange={(val) => {
                                    setFunctionTask(val);
                                    // 🧹 reset thuộc tính mỗi khi đổi functionTask
                                    setAttributeOrigins([]);
                                    setPropertyNameOptions([]);
                                    setListPropertys([]);
                                    setPropertyRows([0]);
                                }}
                                error={_.get(errors, "functionTask", "")}
                                control={control}
                                // serviceId={watch('service_id')}
                                typeProps={true}
                                name='functionTask'
                                id='functionTask'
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
                                countByChildren
                                isDisable={id ? true : false}
                                checkConfigRequestRule={false}
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name="workType"
                                isDisable={id ? true : false}
                                error={_.get(errors, "workType", "")}
                                control={control}
                                label="Loại công việc"
                                placeholder="Chọn loại công việc"
                                value={workType}
                                setValue={setWorkType}
                                dataOption={workTypeOrigins}
                                require
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name="counterUnitId"
                                error={_.get(errors, "counterUnitId", "")}
                                control={control}
                                label="Đơn vị tính"
                                placeholder="Chọn đơn vị tính"
                                value={valueCounterUnitIds}
                                setValue={setValueCounterUnitIds}
                                dataOption={valueCounterUnitIdOrigins}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} md={4}>
                            <SelectFieldSearch
                                name="codeTask"
                                error={_.get(errors, "codeTask", "")}
                                control={control}
                                label="Mã giao việc"
                                placeholder="Chọn mã giao việc"
                                value={codeTask}
                                setValue={setCodeTask}
                                dataOption={codeTaskOptions.length ? codeTaskOptions : codeTaskOrigins}
                                require
                                labelMarginBottom={12}
                            />
                        </Grid>
                    </Grid>
                </Collapse>
            </Box>

            {/* ===== Thuộc tính ===== */}
            {attributeOrigins.length > 0 && (
                <Box className="wrapper-info">
                    <Typography style={{ color: "#151515", fontWeight: 600, fontSize: 20, marginBottom: 17 }}>Thuộc tính</Typography>

                    {propertyRows.map((rowId, idx) => {
                        const current = listPropertys.find((p) => p.rowId === rowId) || {
                            propertyName: "",
                            propertyValue: [],
                            propertyValues: [],
                        };
                        return (
                            <Grid key={rowId} container spacing={3} style={{ marginBottom: 18 }}>
                                <Grid item xs={12} md={4}>
                                    <SelectFieldSearch
                                        name={`propertyName_${rowId}`}
                                        control={control}
                                        placeholder="Chọn thuộc tính"
                                        value={current.propertyName}
                                        setValue={(val) => {
                                            const idx = listPropertys.findIndex((p) => p.rowId === rowId);
                                            const newEntry = {
                                                rowId,
                                                propertyName: val,
                                                propertyValue: [],
                                                propertyValues: val?.attValues || [],
                                            };
                                            const newList = [...listPropertys];
                                            if (idx === -1) newList.push(newEntry);
                                            else newList[idx] = newEntry;
                                            setListPropertys(newList);
                                        }}
                                        dataOption={propertyNameOptions.filter(
                                            (opt) =>
                                                // chỉ hiển thị các option chưa chọn ở dòng khác hoặc là chính option đang chọn
                                                !listPropertys.some((p) => p.rowId !== rowId && p.propertyName?.id === opt.id),
                                        )}
                                    />
                                </Grid>

                                <Grid item xs={12} md={8}>
                                    <Box style={{ display: "flex", justifyContent: "space-between" }}>
                                        <AutoSelect
                                            dataOption={current.propertyValues}
                                            listSelected={current.propertyValue}
                                            setListSelected={(data) => {
                                                const i = listPropertys.findIndex((p) => p.rowId === rowId);
                                                if (i === -1) return;
                                                const newList = [...listPropertys];
                                                newList[i] = {
                                                    ...newList[i],
                                                    propertyValue: Array.isArray(data) ? data : [],
                                                };
                                                setListPropertys(newList);
                                            }}
                                            placeholder="Chọn giá trị"
                                            handleChangeSearch={() => {}}
                                        />
                                        {idx > 0 && (
                                            <Button
                                                onClick={() => {
                                                    setListPropertys((prev) => prev.filter((p) => p.rowId !== rowId));
                                                    setPropertyRows((prev) => prev.filter((id) => id !== rowId));
                                                }}
                                                className="btn-del-property"
                                            >
                                                <svg
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M18.8 7.19995H5.19995"
                                                        stroke="#005FAF"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                    />
                                                    <path
                                                        d="M17.4668 9.19995L17.0988 14.7192C16.9572 16.8432 16.8864 17.9051 16.1944 18.5525C15.5024 19.2 14.4381 19.2 12.3095 19.2H11.6908C9.56213 19.2 8.49781 19.2 7.8058 18.5525C7.11379 17.9051 7.043 16.8432 6.9014 14.7192L6.53345 9.19995"
                                                        stroke="#005FAF"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                    />
                                                    <path d="M10 11.2L10.4 15.2" stroke="#005FAF" strokeWidth="1.5" strokeLinecap="round" />
                                                    <path
                                                        d="M14.0001 11.2L13.6001 15.2"
                                                        stroke="#005FAF"
                                                        strokeWidth="1.5"
                                                        strokeLinecap="round"
                                                    />
                                                    <path
                                                        d="M7.6001 7.20005C7.6448 7.20005 7.66715 7.20005 7.68742 7.19954C8.34617 7.18284 8.92732 6.76398 9.15147 6.1443C9.15837 6.12524 9.16543 6.10404 9.17957 6.06163L9.25724 5.82862C9.32354 5.62971 9.3567 5.53025 9.40067 5.44581C9.57611 5.10891 9.90069 4.87496 10.2758 4.81506C10.3698 4.80005 10.4746 4.80005 10.6843 4.80005H13.3159C13.5256 4.80005 13.6304 4.80005 13.7244 4.81506C14.0995 4.87496 14.4241 5.10891 14.5995 5.44581C14.6435 5.53025 14.6767 5.62971 14.743 5.82862L14.8206 6.06163C14.8347 6.10398 14.8418 6.12526 14.8487 6.1443C15.0729 6.76398 15.654 7.18284 16.3128 7.19954C16.333 7.20005 16.3554 7.20005 16.4001 7.20005"
                                                        stroke="#005FAF"
                                                        strokeWidth="1.5"
                                                    />
                                                </svg>
                                            </Button>
                                        )}
                                    </Box>
                                </Grid>
                            </Grid>
                        );
                    })}

                    <Button
                        className="button-add"
                        onClick={() => {
                            const newRowId = nextRowIdRef.current++;
                            setPropertyRows((prev) => [...prev, newRowId]);
                            setListPropertys((prev) => [
                                ...prev,
                                { rowId: newRowId, propertyName: "", propertyValue: [], propertyValues: [] },
                            ]);
                        }}
                    >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M18.4001 12.0001L12.0001 12.0002M12.0001 12.0002H5.6001M12.0001 12.0002L12.0001 5.6001M12.0001 12.0002V18.4001"
                                stroke="#005FAF"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                            />
                        </svg>{" "}
                        Thêm
                    </Button>
                </Box>
            )}
        </Box>
    );
}

export default forwardRef(GeneralInformation);
