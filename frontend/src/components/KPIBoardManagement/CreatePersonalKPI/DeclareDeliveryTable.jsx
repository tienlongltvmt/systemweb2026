import React, { forwardRef, useImperativeHandle, useState, useEffect, useMemo } from "react";
import { toastSuccess, toastFail } from "@commons/utils";
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography, Paper, TableFooter } from "@mui/material";
import TextFieldDefault from "@commons/TextFieldDefault";
import TextFieldDefaultV2 from "./TextFieldDefaultV2";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import useDynamicTaskListHeight from "@hook/useDynamicTaskListHeight";
import * as Yup from "yup";

// tạo schema động dựa trên dataList
const getSchema = (data) => {
    const shape = {};
    data.forEach((group) => {
        group.items.forEach((item) => {
            const weightKey = `weight_${group.id}_${item.id}`;
            const targetKey = `target_${group.id}_${item.id}`;

            // ✅ validate logic chỉ báo lỗi cho ô TRỐNG
            shape[weightKey] = Yup.number()
                .nullable()
                .transform((v, o) => (o === "" ? null : v))
                .test("pair", "Vui lòng nhập Trọng số", function (val) {
                    const target = this.parent[targetKey];
                    // Nếu có target mà chưa nhập weight => lỗi weight
                    if (!val && target) return false;
                    return true;
                });

            shape[targetKey] = Yup.number()
                .nullable()
                .transform((v, o) => (o === "" ? null : v))
                .test("pair", "Vui lòng nhập Chỉ tiêu giao", function (val) {
                    const weight = this.parent[weightKey];
                    // Nếu có weight mà chưa nhập target => lỗi target
                    if (weight && !val) return false;
                    return true;
                });
        });
    });
    return Yup.object().shape(shape);
};

export default forwardRef(function DeclareDeliveryTable(props, ref) {
    const { dataParent, dataList, id, isDetail } = props;

    const [openGroups, setOpenGroups] = useState({});
    const [data, setData] = useState([]);
    const [compensatedHeight, setCompensatedHeight] = useState(0);
    const validationSchema = useMemo(() => {
        if (!data || !Array.isArray(data)) return Yup.object();
        return getSchema(data);
    }, [data]);
    const {
        control,
        getValues,
        watch,
        trigger,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(validationSchema),
        mode: "onBlur",
    });

    const toggleGroup = (group) => {
        setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
    };

    const convertKpiList = (data) => {
        if (!data?.lines) return [];
        return data.lines.map((line) => ({
            id: line.objective_month_item_id,
            group: `${line.objective_month_item_code} - ${line.objective_month_item_name}`,
            items: (line.kpi_data || []).map((kpi) => ({
                id: kpi.id,
                kpi: kpi.name,
                weight: 0,
                target: 0,
                note: "",
            })),
        }));
    };

    const convertAssignDataToDeclareData = (data) => {
        if (!Array.isArray(data)) return [];

        return data.map((group) => ({
            id: group.objective_month_item_id,
            group: `${group.objective_month_item_code} - ${group.objective_month_item_name}`,
            items: (group.items_data || []).map((item) => ({
                id: item.item_id,
                kpi: item.kpi_id?.name || "",
                weight: item.assign_ratio || 0,
                target: item.assign_amount || 0,
                note: item.note || "",
            })),
        }));
    };

    useEffect(() => {
        let result = [];
        if(!id) {
            result = convertKpiList(dataList);
        } else {
            result = convertAssignDataToDeclareData(dataList);
        }

        setData(result);
        
        // Tự động mở tất cả các group
        const allGroupsOpen = {};
        result.forEach((group) => {
            allGroupsOpen[group.group] = true;
        });
        setOpenGroups(allGroupsOpen);
        
        // Sau khi setData, gọi reset để set giá trị mặc định cho form
        const defaultValues = {};
        result.forEach((group) => {
            group.items.forEach((item) => {
                defaultValues[`weight_${group.id}_${item.id}`] = item.weight ?? 0;
                defaultValues[`target_${group.id}_${item.id}`] = item.target ?? 0;
                defaultValues[`note_${group.id}_${item.id}`] = item.note ?? "";
            });
        });
        reset(defaultValues);
    }, [dataList, id]);

    


    // ======== expose getData() to parent =========
    useImperativeHandle(ref, () => ({
        getData: async () => {
            // ✅ 1. Validate bằng Yup
            const isValid = await trigger();
            if (!isValid) {
                const firstErrorField = Object.keys(errors)[0];
                const errorFieldElement = document.querySelector(`[name="${firstErrorField}"]`);
                if (errorFieldElement) errorFieldElement.focus();

                toastFail("Vui lòng nhập đủ Trọng số và Chỉ tiêu giao cho các KPI bị thiếu");
                return null;
            }

            // ✅ 2. Lấy dữ liệu form
            const values = getValues();
            const rows = [];
            let totalWeight = 0;
            let totalTarget = 0;

            data.forEach((group) => {
                group.items.forEach((item) => {
                    const weightKey = `weight_${group.id}_${item.id}`;
                    const targetKey = `target_${group.id}_${item.id}`;
                    const noteKey = `note_${group.id}_${item.id}`;

                    const weight = parseFloat(values[weightKey]) || 0;
                    const target = parseFloat(values[targetKey]) || 0;
                    const note = values[noteKey] || "";


                    // Cộng tổng trọng số và chỉ tiêu giao
                    totalWeight += weight;
                    totalTarget += target;

                    // Thêm dòng hợp lệ vào kết quả
                    rows.push({
                        groupId: group.id,
                        groupName: group.group,
                        itemId: item.id,
                        kpi: item.kpi,
                        weight,
                        target,
                        note,
                    });
                });
            });

            // Kiểm tra tổng trọng số
            if (totalWeight > 100) {
                toastFail("Tổng trọng số không được vượt quá 100%");
                return null;
            }

            if (totalWeight < 100) {
                toastFail("Tổng trọng số chưa đạt 100%");
                return null;
            }

            // ✅ 7. Trả kết quả hợp lệ
            return { rows, totals: { totalWeight, totalTarget } };
        },
    }));

    // ======== dynamic totals from current form values =========
    const formValues = watch();
    let totalWeight = 0;
    let totalTarget = 0;
    data.forEach((group) => {
    group.items.forEach((item) => {
        const w = parseFloat(formValues[`weight_${group.id}_${item.id}`] ?? item.weight ?? 0);
        const t = parseFloat(formValues[`target_${group.id}_${item.id}`] ?? item.target ?? 0);

        // Bỏ qua giá trị không hợp lệ
        if (!isNaN(w) && w > 0 && w <= 100) totalWeight += w;
        if (!isNaN(t) && t > 0) totalTarget += t;
    });
});

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100,
        pageTitleHeight: 144,
        searchHeight: 24,
        footerHeight: 101,
        padding: 10, // Giảm padding xuống thấp hơn để tăng chiều cao
        minHeight: 200,
    });

    // Tính toán chiều cao với zoom compensation
    const getZoomCompensatedHeight = () => {
        const baseWidth = 1920;
        const currentWidth = window.innerWidth;
        const scale = Math.min(currentWidth / baseWidth, 1);
        
        // Tăng chiều cao để bù trừ cho hiệu ứng zoom
        const compensationFactor = 1 / scale;
        return Math.round(dynamicListHeight * compensationFactor);
    };

    // Cập nhật chiều cao khi dynamicListHeight thay đổi hoặc window resize
    useEffect(() => {
        const updateHeight = () => {
            setCompensatedHeight(getZoomCompensatedHeight());
        };

        updateHeight();
        window.addEventListener('resize', updateHeight);
        
        return () => window.removeEventListener('resize', updateHeight);
    }, [dynamicListHeight]);

    return (
        <Box 
            className="declare-delivery-table"
            style={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
            }}
        >
            <Box 
                className="wrap-table"
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    flex: 1,
                    minHeight: 0,
                }}
            >
                <TableContainer
                    component={Paper}
                    style={{
                        boxShadow: "none",
                        display: 'flex',
                        flexDirection: 'column',
                        flex: 1,
                        minHeight: 0,
                    }}
                    sx={{
                        maxHeight: `${compensatedHeight}px`,
                        overflow: "auto",
                    }}
                >
                    <Table
                        size="small"
                        sx={{
                            borderCollapse: "separate",
                            borderSpacing: "0 6px",
                            tableLayout: "fixed",
                            width: "100%",
                        }}
                        stickyHeader
                    >
                        <TableHead className="table-head" sx={{ position: "sticky", top: 0, zIndex: 2, background: "#fff" }}>
                            <TableRow>
                                <TableCell
                                    sx={{
                                        paddingTop: "26px",
                                        borderBottom: "none",
                                        paddingBottom: "17px",
                                        fontSize: 14,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        fontWeight: 500,
                                        width: "45%",
                                    }}
                                >
                                    KPI theo mục tiêu
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: "26px",
                                        borderBottom: "none",
                                        paddingBottom: "17px",
                                        fontSize: 14,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        fontWeight: 500,
                                        width: 220,
                                        textAlign: "center",
                                    }}
                                >
                                    Trọng số (%)
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: "26px",
                                        borderBottom: "none",
                                        paddingBottom: "17px",
                                        fontSize: 14,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        fontWeight: 500,
                                        width: 220,
                                        textAlign: "center",
                                    }}
                                >
                                    Chỉ tiêu giao
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: "26px",
                                        borderBottom: "none",
                                        paddingBottom: "17px",
                                        fontSize: 14,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        fontWeight: 500,
                                        width: "auto",
                                    }}
                                >
                                    Thông tin tham chiếu / Ghi chú
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {data.map((group) => (
                                <React.Fragment key={group.id}>
                                    <TableRow
                                        sx={{
                                            backgroundColor: "#F2F6FA",
                                        }}
                                        className="parent-item"
                                    >
                                        <TableCell
                                            colSpan={4}
                                            sx={{
                                                borderBottom: "none",
                                                padding: "9.5px 12px",
                                                borderRadius: "12px 0 0 12px",
                                            }}
                                        >
                                            <Box display="flex" alignItems="center" style={{ gap: "16px" }}>
                                                <Box
                                                    size="small"
                                                    onClick={() => toggleGroup(group.group)}
                                                    style={{
                                                        cursor: "pointer",
                                                        transform: "translateY(3px)",
                                                    }}
                                                >
                                                    {openGroups[group.group] ? (
                                                        <svg
                                                            width="20"
                                                            height="21"
                                                            viewBox="0 0 20 21"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <path
                                                                d="M14.6666 8.5L9.99992 12.5L5.33325 8.5"
                                                                stroke="#151515"
                                                                strokeWidth="1.5"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            />
                                                        </svg>
                                                    ) : (
                                                        <svg
                                                            width="20"
                                                            height="21"
                                                            viewBox="0 0 20 21"
                                                            fill="none"
                                                            xmlns="http://www.w3.org/2000/svg"
                                                        >
                                                            <path
                                                                d="M8 5.83301L12 10.4997L8 15.1663"
                                                                stroke="#151515"
                                                                strokeWidth="1.5"
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                            />
                                                        </svg>
                                                    )}
                                                </Box>
                                                <Typography
                                                    sx={{
                                                        fontFamily: "Inter",
                                                        fontSize: "14px",
                                                        fontWeight: "600",
                                                        color: "#151515",
                                                    }}
                                                >
                                                    {group.group}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                    </TableRow>

                                    {openGroups[group.group] &&
                                        group.items.map((item) => (
                                            <TableRow key={item.id}>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: "1px dashed #B3CFE7",
                                                        paddingTop: "12px",
                                                        paddingBottom: "12px",
                                                        paddingLeft: "16px",
                                                        paddingRight: "16px",
                                                        width: "45%",
                                                    }}
                                                >
                                                    <Box
                                                        title={item.kpi}
                                                        sx={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: "8px",
                                                            wordBreak: "break-word",
                                                            paddingLeft: "33px",
                                                            minWidth: 0,
                                                        }}
                                                    >
                                                        <Typography
                                                            style={{
                                                                flexShrink: 0,
                                                                width: "32px",
                                                                height: "22px",
                                                                borderRadius: "6px",
                                                                backgroundColor: "#99BFDF",
                                                                display: "flex",
                                                                alignItems: "center",
                                                                justifyContent: "center",
                                                                color: "#fff",
                                                                fontSize: "12px",
                                                                fontWeight: "500",
                                                                fontFamily: "Inter",
                                                                marginRight: "8px",
                                                            }}
                                                        >
                                                            KPI
                                                        </Typography>
                                                        <Typography
                                                            sx={{
                                                                display: "-webkit-box",
                                                                WebkitLineClamp: 3,
                                                                WebkitBoxOrient: "vertical",
                                                                overflow: "hidden",
                                                                textOverflow: "ellipsis",
                                                                wordBreak: "break-word",
                                                                minWidth: 0,
                                                                fontSize: 14,
                                                            }}
                                                        >
                                                            {item.kpi}
                                                        </Typography>
                                                    </Box>
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: "1px dashed #B3CFE7",
                                                        width: 220,
                                                        paddingTop: "12px",
                                                        paddingBottom: "12px",
                                                    }}
                                                >
                                                    <TextFieldDefaultV2
                                                        isNoLabel
                                                        control={control}
                                                        name={`weight_${group.id}_${item.id}`}
                                                        placeholder="Nhập trọng số"
                                                        type="number"
                                                        center
                                                        maxLength={3}
                                                        blockZeroNegative
                                                        limitNumber
                                                        disabled={isDetail}
                                                        error={!!errors[`weight_${group.id}_${item.id}`]}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: "1px dashed #B3CFE7",
                                                        width: 220,
                                                        paddingTop: "12px",
                                                        paddingBottom: "12px",
                                                    }}
                                                >
                                                    <TextFieldDefaultV2
                                                        isNoLabel
                                                        control={control}
                                                        name={`target_${group.id}_${item.id}`}
                                                        placeholder="Nhập chỉ tiêu giao"
                                                        type="number"
                                                        disabled={isDetail}
                                                        center
                                                        error={!!errors[`target_${group.id}_${item.id}`]}
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: "1px dashed #B3CFE7",
                                                        paddingTop: "12px",
                                                        paddingBottom: "12px",
                                                        paddingLeft: "16px",
                                                        paddingRight: "16px",
                                                        width: "auto",
                                                    }}
                                                >
                                                    <TextFieldDefault
                                                        isNoLabel
                                                        control={control}
                                                        name={`note_${group.id}_${item.id}`}
                                                        textDefault={item.note}
                                                        disabled={isDetail}
                                                        placeholder="Nhập thông tin tham chiếu/Ghi chú"
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </React.Fragment>
                            ))}
                        </TableBody>

                        <TableFooter>
                            <TableRow>
                                <TableCell
                                    sx={{
                                        position: "sticky",
                                        bottom: 0,
                                        zIndex: 1,
                                        background: "#fff",
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        borderBottom: "none",
                                    }}
                                >
                                    Tổng
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: "sticky",
                                        bottom: 0,
                                        zIndex: 1,
                                        background: "#fff",
                                        fontWeight: 600,
                                        fontSize: 16,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        borderBottom: "none",
                                        textAlign: "center",
                                    }}
                                >
                                    {`${totalWeight}%`}
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: "sticky",
                                        bottom: 0,
                                        zIndex: 1,
                                        background: "#fff",
                                        fontWeight: 600,
                                        fontSize: 16,
                                        color: "#151515",
                                        fontFamily: "Inter",
                                        borderBottom: "none",
                                        textAlign: "center",
                                    }}
                                >
                                    {totalTarget}
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: "sticky",
                                        bottom: 0,
                                        zIndex: 1,
                                        background: "#fff",
                                        borderBottom: "none",
                                    }}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
});
