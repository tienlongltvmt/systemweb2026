import React, { useState, forwardRef, useImperativeHandle } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from "yup";

import { Box, Typography, Collapse } from "@material-ui/core";
import { TextFieldDefault } from "@helpers/index";

import AddIcon from "@material-ui/icons/Add";
import RemoveIcon from "@material-ui/icons/Remove";
import SelectFieldSearch from "@commons/SelectFieldSearch";

// ================== VALIDATION SCHEMA ==================
const validateAdditionalInfo = Yup.object().shape({
    performanceStandard: Yup.number()
        .nullable()
        .transform((value, originalValue) => {
            // Nếu rỗng, null, hoặc undefined thì trả về 0
            if (originalValue === "" || originalValue == null || originalValue === undefined) {
                return 0;
            }
            return isNaN(value) ? 0 : Number(value);
        })
        .test(
            "sla-gte-performance",
            "Timeline Định nghĩa phải >= Hiệu suất",
            function (value) {
                const { slaNormal } = this.parent;
                const perfValue = value || 0;
                const slaValue = slaNormal || 0;
                // Nếu cả hai đều là 0 thì không cần validate
                if (perfValue === 0 && slaValue === 0) return true;
                // Nếu một trong hai có giá trị thì phải validate
                return slaValue >= perfValue;
            }
        ),

    slaNormal: Yup.number()
        .nullable()
        .transform((value, originalValue) => {
            // Nếu rỗng, null, hoặc undefined thì trả về 0
            if (originalValue === "" || originalValue == null || originalValue === undefined) {
                return 0;
            }
            return isNaN(value) ? 0 : Number(value);
        })
        .test(
            "sla-gte-performance",
            "Timeline Định nghĩa phải >= Hiệu suất",
            function (value) {
                const { performanceStandard } = this.parent;
                const perfValue = performanceStandard || 0;
                const slaValue = value || 0;
                // Nếu cả hai đều là 0 thì không cần validate
                if (perfValue === 0 && slaValue === 0) return true;
                // Nếu một trong hai có giá trị thì phải validate
                return slaValue >= perfValue;
            }
        ),
});

function AdditionalInformation(props, ref) {
    const [isExpanded, setIsExpanded] = useState(true);

    const {
        control,
        formState: { errors },
        getValues,
        setValue,
        trigger,
    } = useForm({
        mode: "onChange",
        resolver: yupResolver(validateAdditionalInfo),
        defaultValues: {
            performanceStandard: 0,
            slaNormal: 0,
        },
    });

    // Logic thuộc tính động (giữ nguyên)
    const [listPropertys, setListPropertys] = useState([]);
    const [attributeOrigins, setAttributeOrigins] = useState([]);
    const [propertyNameOptions, setPropertyNameOptions] = useState([]);

    const handleAddProperty = () => {
        setListPropertys((prev) => [...prev, { propertyName: "", propertyValue: "", propertyValues: [] }]);
    };

    const handleRemoveProperty = (index) => {
        const lst = [...listPropertys];
        lst.splice(index, 1);
        const arr = attributeOrigins.filter((val) => lst.findIndex((property) => property?.propertyName?.id === val?.id) === -1);
        setPropertyNameOptions(arr);
        setListPropertys(lst);
    };

    const changePropertyName = (val, index) => {
        const property = {
            propertyName: val,
            propertyValue: "",
            propertyValues: val?.attValues,
        };
        listPropertys[index] = property;
        const arr = attributeOrigins.filter((val) => listPropertys.findIndex((property) => property?.propertyName?.id === val?.id) === -1);
        setPropertyNameOptions(arr);
        setListPropertys([...listPropertys]);
    };

    const changePropertyValue = (val, index) => {
        const property = { ...listPropertys[index], propertyValue: val };
        listPropertys[index] = property;
        setListPropertys([...listPropertys]);
    };

    // ✅ Export validate + data ra ngoài
    useImperativeHandle(ref, () => ({
        getValues: () => ({
            ...getValues(),
            listPropertys,
        }),
        trigger,
        setInitData: (data) => {
            setValue("performanceStandard", data.performanceStandard);
            setValue("slaNormal", data.slaNormal);
            setValue("slaUrgent", data.slaUrgent);
        },
    }));

    return (
        <Box className="additional-information">
            <Box className="wrapper-info">
                <Box
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "17px",
                    }}
                >
                    <Typography
                        component={"h3"}
                        style={{
                            color: "#151515",
                            fontWeight: 600,
                            fontSize: "20px",
                        }}
                    >
                        Thông tin bổ sung
                    </Typography>

                    <Box className="toggle-form" style={{ cursor: "pointer" }} onClick={() => setIsExpanded(!isExpanded)}>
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
                    <Box style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                        {/* Định mức hiệu suất */}
                        <Box flex={1}>
                            <TextFieldDefault
                                control={control}
                                name="performanceStandard"
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: "#151515",
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: "1px solid #E3E3E3",
                                    borderRadius: 8,
                                    padding: "1px 12px",
                                }}
                                error={errors.performanceStandard}
                                title="Định mức hiệu suất (Giờ)"
                                labelMarginBottom={12}
                                type="number"
                                placeholder="0"
                            />
                        </Box>

                        {/* Định mức thời hạn */}
                        <Box flex={1}>
                            <TextFieldDefault
                                control={control}
                                name="slaNormal"
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: "#151515",
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: "1px solid #E3E3E3",
                                    borderRadius: 8,
                                    padding: "1px 12px",
                                }}
                                error={errors.slaNormal}
                                title="Định mức thời hạn (Giờ)"
                                labelMarginBottom={12}
                                type="number"
                                placeholder="0"
                            />
                        </Box>

                        {/* Thuộc tính động */}
                        {listPropertys?.length > 0 &&
                            listPropertys.map((property, index) => (
                                <Box key={index} display="flex" style={{ gap: 16 }} alignItems="center" pt={1}>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            name={`propertyName${index}`}
                                            error=""
                                            control={control}
                                            label="Tên thuộc tính"
                                            placeholder="Chọn thuộc tính"
                                            value={property?.propertyName}
                                            setValue={(val) => changePropertyName(val, index)}
                                            dataOption={propertyNameOptions}
                                        />
                                    </Box>
                                    <Box width={350}>
                                        <SelectFieldSearch
                                            name={`propertyValue${index}`}
                                            error=""
                                            control={control}
                                            isMulti
                                            label="Giá trị thuộc tính"
                                            placeholder="Chọn giá trị thuộc tính"
                                            value={property?.propertyValue}
                                            setValue={(val) => changePropertyValue(val, index)}
                                            dataOption={property?.propertyValues}
                                        />
                                    </Box>
                                    <Box pt={3} style={{ cursor: "pointer" }} onClick={() => handleRemoveProperty(index)}>
                                        <RemoveIcon />
                                    </Box>
                                </Box>
                            ))}

                        {listPropertys?.length !== attributeOrigins?.length && (
                            <Box
                                pt={1}
                                display="flex"
                                justifyItems="center"
                                style={{ gap: 8, cursor: "pointer" }}
                                onClick={handleAddProperty}
                            >
                                <AddIcon />
                                <Typography>Thêm thuộc tính</Typography>
                            </Box>
                        )}
                    </Box>
                </Collapse>
            </Box>
        </Box>
    );
}

export default forwardRef(AdditionalInformation);
