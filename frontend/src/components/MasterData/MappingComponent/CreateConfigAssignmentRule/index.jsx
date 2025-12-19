import React, { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Box, Typography } from "@material-ui/core";
import { useParams } from "react-router-dom";
import { useHistory } from 'react-router';

import * as settingCommonAction from "@services/actions/settingCommon";
import { PATH_ROUTE } from "@constants/pathRoute";
import MainLayout from "@commons/MainLayout";
import GeneralInformation from "./GeneralInformation";
import AdditionalInformation from "./AdditionalInformation";
import Footer from "./Footer";
import useCreateAssignmentRule from "./useCreateAssignmentRule";
import { toastSuccess, toastFail } from "@commons/utils";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { getUserInfoAruze } from "@commons/storage";
import "./index.scss";

export default function CreateConfigAssignmentRule() {
    const dispatch = useDispatch();
    const { id } = useParams(); // ✅ Lấy id từ URL nếu có
    const [saving, setSaving] = useState(false);
    const [loadingDetail, setLoadingDetail] = useState(false);
    const history = useHistory();
    const generalRef = useRef(null);
    const additionalRef = useRef(null);
    const userInfo = getUserInfoAruze();

    // ===================== 🧭 BREADCRUMB =====================
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: "Định mức - Quy tắc giao việc", path: PATH_ROUTE.mapping },
                { label: id ? "Chỉnh sửa" : "Khai báo", path: PATH_ROUTE.createMapping },
            ]),
        );
        return () => dispatch(settingCommonAction.clearBreadcrumb());
    }, [dispatch, id]);

    // ===================== ⚙️ HANDLE SAVE =====================
    const createRule = useCreateAssignmentRule();

    const callHandleAction = async (param, onSuccess, onError, id) => {
        try {
            await createRule.handleAction(param, onSuccess, onError, id);
        } catch (err) {
            console.error("❌ Lỗi khi gọi handleAction:", err);
            onError && onError(err);
        }
    };

    // ===================== 🧩 FETCH DETAIL =====================
    const hasFetchedRef = useRef(false);
    useEffect(() => {
        if (!id || hasFetchedRef.current) return; // ⛔ Đã fetch rồi thì không gọi nữa
        hasFetchedRef.current = true;

        const fetchDetail = async () => {
            try {
                const param = { id: Number(id), login: userInfo.login };
                const res = await axiosBodyToAPI("POST", `${API_END_POINT}/v2/common/generic.assign.policy.rule/get_detail`, param);
                const data = res?.data?.result?.DATA;
                if (!data) return;

                // ✅ chỉ gọi setInitData một lần
                const convertedAttributes = (data.attributes || []).map((att) => ({
                    id: att.id,
                    attr_code: att.attr_code,
                    attr_name: att.attr_name,
                    attr_value_code: att.attr_value_code,
                    attr_value_name: att.attr_value_name,
                }));

                const waitForAttributes = async () => {
                    let retries = 0;
                    while (!generalRef.current?.getAttributeOrigins?.()?.length && retries < 10) {
                        await new Promise((r) => setTimeout(r, 100));
                        retries++;
                    }

                    generalRef.current?.setInitData({
                        unit: data.department
                            ? { id: data.department.id, label: `[${data.department.code}] - ${data.department.name}` }
                            : null,
                        functionTask: data.request_type
                            ? { id: data.request_type.id, label: `[${data.request_type.code}] - ${data.request_type.name}` }
                            : null,
                        workType: data.request_category
                            ? { id: data.request_category.id, label: `[${data.request_category.code}] - ${data.request_category.name}` }
                            : null,
                        counterUnitId:
                            data.counter_unit && data.counter_unit.code && data.counter_unit.name
                                ? {
                                      id: data.counter_unit.id,
                                      value: data.counter_unit.id,
                                      label: `[${data.counter_unit.code}] - ${data.counter_unit.name}`,
                                  }
                                : null,

                        codeTask: data.assignment_code
                            ? {
                                  id: data.assignment_code.id,
                                  label: `[${data.assignment_code.code}] - ${data.assignment_code.employee_name}`,
                              }
                            : null,
                        attributes: convertedAttributes,
                    });

                    additionalRef.current?.setInitData({
                        performanceStandard: data.performance_standard,
                        slaNormal: data.sla_normal,
                    });
                };
                waitForAttributes();
            } catch (e) {
                console.error("❌ Lỗi load detail:", e);
                toastFail("Không thể tải dữ liệu chi tiết");
            }
        };

        fetchDetail();
    }, [id, userInfo.login]);

    // ===================== 💾 SAVE FORM =====================
    const handleSaveForm = async () => {
        if (saving) return;
        setSaving(true);

        try {
            // ✅ Gọi trigger validate ở cả hai form
            const isValidGeneral = await generalRef.current?.trigger?.();
            const isValidAdditional = await additionalRef.current?.trigger?.();
            
            if (!isValidGeneral || !isValidAdditional) {
                toastFail("Vui lòng điền đầy đủ thông tin bắt buộc");
                // Scroll đến phần đầu tiên có lỗi (UX tốt hơn)
                document.querySelector(".Mui-error")?.scrollIntoView({ behavior: "smooth" });
                setSaving(false);
                return;
            }

            // ✅ Nếu validate pass, lấy dữ liệu
            const generalValues = generalRef.current?.getValues?.() || {};
            const additionalValues = additionalRef.current?.getValues?.() || {};
            // Nếu Đơn vị tính chưa chọn thì truyền false
            const counterUnitId = generalValues?.counterUnitId?.id || false;
            let param = {};
            if (id) {
                // CASE UPDATE: nếu chưa chọn thì truyền false
                param = {
                    login: userInfo?.login || "",
                    data: {
                        id: id,
                        assignment_code_id: generalValues?.codeTask,
                        department_id: generalValues?.unit?.id,
                        counter_unit_id: counterUnitId,
                        sla_normal: +additionalValues?.slaNormal || 0,
                        performance_standard: +additionalValues?.performanceStandard || 0,
                        sla_emergency: 0,
                        attribute_values: generalValues?.attribute_value_ids || [],
                        admin: false,
                    },
                };
            } else {
                // CASE CREATE: nếu chưa chọn thì truyền false
                param = {
                    login: userInfo?.login || "",
                    params: {
                        values: {
                            type_id: Number(generalValues?.functionTask?.id),
                            category_id: [generalValues?.workType?.id || []],
                            assignment_code_id: generalValues?.codeTask,
                            department_id: generalValues?.unit?.id,
                            counter_unit_id: counterUnitId,
                            sla_normal: +additionalValues?.slaNormal || 0,
                            performance_standard: +additionalValues?.performanceStandard || 0,
                            sla_emergency: 0,
                            attribute_ids: generalValues?.attribute_ids || [],
                            attribute_value_ids: generalValues?.attribute_value_ids || [],
                            admin: false,
                        },
                    },
                };
            }
            await callHandleAction(
                param,
                () => {
                  toastSuccess(id ? "Cập nhật thành công!" : "Tạo mới thành công!")
                  !id && history.push(PATH_ROUTE.mapping)
                },
                (error) => {
                    // Hiển thị lỗi từ API
                    const errorMessage = error?.data?.result?.MESSAGE || "Đã có lỗi xảy ra khi lưu quy tắc giao việc";
                    toastFail(errorMessage);
                },
                id
            );
        } catch (e) {
            // toastFail('Đã có lỗi xảy ra khi lưu quy tắc giao việc');
        } finally {
            setSaving(false);
        }
    };

    // ===================== 🧱 RENDER UI =====================
    return (
        <MainLayout>
            <Typography
                component="h1"
                style={{
                    color: "#151515",
                    fontWeight: 600,
                    fontSize: "24px",
                    marginBottom: 40,
                }}
            >
                {id ? "Khai báo Định mức - Quy tắc giao việc" : "Khai báo Định mức - Quy tắc giao việc"}
            </Typography>

            <Box className="layout-ctrl">
                <GeneralInformation ref={generalRef} id={id}/>
                <AdditionalInformation ref={additionalRef} />
            </Box>

            <Footer handleSave={handleSaveForm} saving={saving || loadingDetail} />
        </MainLayout>
    );
}
