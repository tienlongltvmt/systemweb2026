import React, { useState, useImperativeHandle, forwardRef, useEffect, useMemo } from 'react';
import { Box, Collapse, Grid } from '@material-ui/core';
import { useWatch } from 'react-hook-form';
import { MdUnfoldMore, MdUnfoldLess } from 'react-icons/md';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import _ from 'lodash';

import { icons } from '@assets/index';

import TypographySystem from '@newCommon/Typography';
import InputSearchOutline from '@commons/InputSearchOutline';
import NumberInputField from './NumberInputField';
import PopupGiaoKPIThang from './PopupGiaoKPIThang';
import { COMPONENT_TYPE } from '@constants/options';
import { convertDirection } from '@constants/shared';
import { toastFail } from '@commons/utils';

import {
    getObjectiveMonthItemDisplayLabel,
    getObjectiveMonthItemDisplayParts,
    objectiveMonthPeriodSuffixStyle,
} from './objectiveMonthItemDisplayLabel';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import { getUserInfoAruze } from '@commons/storage';

// Tạo validation schema động từ objectivesData
const createValidationSchema = (objectivesData) => {
    const requestsSchemaFields = {};
    objectivesData?.forEach((item) => {
        item?.obj_month_items?.forEach((child) => {
            child?.kpi_data?.forEach((kpi) => {
                const kpiId = kpi?.id ?? kpi?.kpi_id?.id;

                // Field số bắt buộc (dùng cho trọng số)
                const requiredNumberField = Yup.mixed()
                    .transform((value, originalValue) => {
                        if (
                            originalValue === '' ||
                            originalValue === null ||
                            originalValue === undefined
                        ) {
                            return null;
                        }
                        const num = Number(originalValue);
                        return Number.isNaN(num) ? null : num;
                    })
                    .test('is-required', '', function (value) {
                        if (value === null || value === undefined) {
                            return this.createError({ message: '', type: 'required' });
                        }
                        if (typeof value === 'number' && !Number.isNaN(value)) {
                            return true;
                        }
                        return this.createError({ message: '', type: 'required' });
                    })
                    .nullable();

                // Field số không bắt buộc (dùng cho "Giá trị")
                const optionalNumberField = Yup.mixed()
                    .transform((value, originalValue) => {
                        if (
                            originalValue === '' ||
                            originalValue === null ||
                            originalValue === undefined
                        ) {
                            return null;
                        }
                        const num = Number(originalValue);
                        return Number.isNaN(num) ? null : num;
                    })
                    .nullable();

                // Trọng số (%) 0–100, cho phép số thập phân, BẮT BUỘC
                const weightField = requiredNumberField.test(
                    'weight-range',
                    '',
                    function (value) {
                        if (value === null || value === undefined) return true;
                        if (value > 100) {
                            return this.createError({ message: 'Trọng số không được vượt quá 100%', type: 'max' });
                        }
                        if (value < 0) {
                            return this.createError({ message: '', type: 'min' });
                        }
                        return true;
                    }
                );

                // Giá trị: chỉ bắt buộc nếu KPI là định lượng (qualitative), phải >= 0
                const typeKpi = kpi?.type ?? kpi?.kpi_id?.type ?? '';
                const isQualitative = typeKpi === 'qualitative';
                const uniqueKey = `${child.id}_${kpiId}`; // Unique key cho validation

                // KPI định tính: bắt buộc phải có giá trị (cho phép bằng 0), giống KPI Thuận/Nghịch
                const valueField = (isQualitative ? requiredNumberField : requiredNumberField).test(
                    'value-non-negative',
                    '',
                    function (value) {
                        if (value === null || value === undefined) return true;
                        if (value < 0) {
                            return this.createError({ message: '', type: 'min' });
                        }
                        return true;
                    }
                );

                // Tạo schema cho kpi_data[uniqueKey] object
                if (!requestsSchemaFields[uniqueKey]) {
                    requestsSchemaFields[uniqueKey] = Yup.object().shape({
                        weight: weightField,
                        value: valueField,
                    });
                }
            });
        });
    });

    return Yup.object().shape({
        kpi_data: Yup.object().shape(requestsSchemaFields),
    });
};

const getCategoryId = (category) => category?.obj_year_item_id || category?.id;

const ZoneLeft = forwardRef((props, ref) => {
    const { objectivesData = [], onDropToMonthItem, componentType, containerStyle, stateAssign, departmentInfo, planningPeriod, yearly } = props;
    const isViewDetail = componentType === COMPONENT_TYPE.VIEW_DETAIL;
    const isDraftState = stateAssign === 'draft';
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);
    const [, forceUpdate] = useState({});
    const [searchKeyword, setSearchKeyword] = useState('');
    const [openGiaoKPIThang, setOpenGiaoKPIThang] = useState(false);
    const [selectedKPIForGiao, setSelectedKPIForGiao] = useState(null);
    const userInfo = getUserInfoAruze();

    // Tạo defaultValues từ objectivesData
    const getDefaultValues = () => {
        const defaultValues = {
            kpi_data: {}
        };
        objectivesData?.forEach((item) => {
            item?.obj_month_items?.forEach((child) => {
                child?.kpi_data?.forEach((kpi) => {
                    const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                    const uniqueKey = `${child.id}_${kpiId}`; // Unique key: monthItemId_kpiId
                    // Khởi tạo object cho mỗi kpi trong kpi_data
                    if (!defaultValues.kpi_data[uniqueKey]) {
                        defaultValues.kpi_data[uniqueKey] = {};
                    }
                    // Ưu tiên field từ API detail nếu khác tên
                    // Nếu không có, lấy từ ratio (từ KPI list khi drop) và convert từ 0-1 sang 0-100
                    let weight = kpi?.weight !== null && kpi?.weight !== undefined 
                        ? kpi.weight 
                        : (kpi?.assign_ratio !== null && kpi?.assign_ratio !== undefined 
                            ? kpi.assign_ratio 
                            : (kpi?.ratio !== null && kpi?.ratio !== undefined 
                                ? kpi.ratio 
                                : (kpi?.kpi_id?.ratio !== null && kpi?.kpi_id?.ratio !== undefined 
                                    ? kpi.kpi_id.ratio 
                                    : '')));
                    // Nếu weight là từ ratio (0-1), convert sang phần trăm (0-100)
                    // Kiểm tra nếu weight là số và < 1, thì nhân 100
                    if (weight !== '' && weight !== null && weight !== undefined) {
                        const weightNum = Number(weight);
                        if (!Number.isNaN(weightNum) && weightNum < 1 && weightNum >= 0) {
                            weight = weightNum * 100;
                        }
                    }
                    const target = kpi?.target !== null && kpi?.target !== undefined ? kpi.target : (kpi?.assign_amount !== null && kpi?.assign_amount !== undefined ? kpi.assign_amount : '');
                    const value = kpi?.value !== null && kpi?.value !== undefined ? kpi.value : (kpi?.amount !== null && kpi?.amount !== undefined ? kpi.amount : '');
                    const unitName = kpi?.unit_id?.name ?? kpi?.kpi_id?.unit_id?.name ?? '';
                    const typeKpi = kpi?.type ?? kpi?.kpi_id?.type ?? '';
                    defaultValues.kpi_data[uniqueKey].weight = weight;
                    defaultValues.kpi_data[uniqueKey].target = target;
                    defaultValues.kpi_data[uniqueKey].value = value;
                    defaultValues.kpi_data[uniqueKey].unit_name = unitName;
                    defaultValues.kpi_data[uniqueKey].type = convertDirection(typeKpi);
                });
            });
        });
        return defaultValues;
    };

    const {
        control,
        getValues,
        setValue,
        trigger,
        setError,
        clearErrors,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(createValidationSchema(objectivesData)),
        mode: 'onChange',
        reValidateMode: 'onChange',
        defaultValues: getDefaultValues(),
    });

    // Theo dõi thay đổi của kpi_data
    const kpiDataValues = useWatch({ control, name: 'kpi_data' });

    const [dynamicListHeight, setDynamicListHeight] = useState(520);

    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const headerAreaEl = document.querySelector('.header-area');
            const headerAreaHeight = headerAreaEl 
                ? headerAreaEl.getBoundingClientRect().height
                : 0;

            const wrapBottomEl = document.querySelector('.wrap-bottom');
            const wrapBottomHeight = wrapBottomEl
                ? wrapBottomEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerAreaHeight + wrapBottomHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 200;
            setDynamicListHeight(calculatedMaxHeight < 310 ? 510 : calculatedMaxHeight);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const headerAreaEl = document.querySelector('.header-area');
        const wrapBottomEl = document.querySelector('.wrap-bottom');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (headerAreaEl) resizeObserver.observe(headerAreaEl);
        if (wrapBottomEl) resizeObserver.observe(wrapBottomEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);


    // Cập nhật form values khi objectivesData thay đổi
    useEffect(() => {
        const defaultValues = getDefaultValues();
        const currentValues = getValues();

        // Xóa các KPI không còn tồn tại trong objectivesData
        const validKeys = new Set();
        objectivesData?.forEach((item) => {
            item?.obj_month_items?.forEach((child) => {
                child?.kpi_data?.forEach((kpi) => {
                    const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                    const uniqueKey = `${child.id}_${kpiId}`;
                    if (uniqueKey) validKeys.add(uniqueKey);
                });
            });
        });

        // Xóa các field không còn hợp lệ
        if (currentValues.kpi_data) {
            Object.keys(currentValues.kpi_data).forEach((key) => {
                if (!validKeys.has(key)) {
                    setValue(`kpi_data.${key}`, undefined);
                }
            });
        }

        if (defaultValues.kpi_data) {
            Object.keys(defaultValues.kpi_data).forEach((uniqueKey) => {
                const item = defaultValues.kpi_data[uniqueKey];
                if (item) {
                    ['weight', 'target', 'value', 'unit_name', 'type'].forEach((field) => {
                        const current = _.get(currentValues, `kpi_data.${uniqueKey}.${field}`);
                        // Chỉ set giá trị mặc định nếu hiện tại đang rỗng/undefined
                        // Không dùng || vì sẽ mất giá trị 0
                        if (current === undefined || current === null || current === '') {
                            const defVal = item[field];
                            if (defVal !== undefined && defVal !== null) {
                                setValue(`kpi_data.${uniqueKey}.${field}`, defVal);
                            } else if (defVal === null || defVal === undefined) {
                                setValue(`kpi_data.${uniqueKey}.${field}`, '');
                            }
                        }
                    });
                }
            });
        }
    }, [objectivesData, getValues, setValue]);

    // Expose validate function để Footer có thể gọi
    useImperativeHandle(ref, () => ({
        validate: async () => {
            // Trigger validation cho tất cả fields với shouldFocus để hiển thị errors
            const isValid = await trigger(undefined, { shouldFocus: true });

            // Force re-render để hiển thị errors
            forceUpdate({});

            // Kiểm tra và hiển thị toast cho lỗi trọng số > 100%
            // Đợi một chút để errors được update sau khi trigger
            if (!isValid) {
                setTimeout(() => {
                    const weightErrors = Object.keys(errors?.kpi_data || {}).filter(key => {
                        const weightError = _.get(errors, `kpi_data.${key}.weight`);
                        return weightError && (weightError.type === 'max' || weightError.type === 'min-max');
                    });
                    
                    if (weightErrors.length > 0) {
                        toastFail('Trọng số không được vượt quá 100%');
                    }
                }, 100);
            }

            // Validate thêm: giá trị KPI phải bằng tổng giá trị giao các tuần (period_ids.amount)
            let isPeriodValid = true;
            const values = getValues();

            objectivesData?.forEach((yearItem) => {
                yearItem?.obj_month_items?.forEach((monthItem) => {
                    monthItem?.kpi_data?.forEach((kpi) => {
                        const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                        const uniqueKey = `${monthItem.id}_${kpiId}`;
                        const fieldPath = `kpi_data.${uniqueKey}.value`;
                        const rawValue = _.get(values, fieldPath);

                        if (rawValue === '' || rawValue === null || rawValue === undefined) return;
                        const numericValue = Number(rawValue);
                        if (Number.isNaN(numericValue)) return;

                        const periods = Array.isArray(kpi?.period_ids) ? kpi.period_ids : [];
                        if (!periods.length) return;

                        const isQualitative = (kpi?.type === 'qualitative' || kpi?.kpi_id?.type === 'qualitative');

                        // KPI định tính: không validate so sánh value với tổng giao các tuần.
                        // Luồng "popup tuần" sẽ tự set period.amount = value để đảm bảo dữ liệu khi submit.
                        if (isQualitative) return;

                        const sumPeriods = periods.reduce((sum, p) => {
                            const amt = p && p.amount !== undefined && p.amount !== null ? Number(p.amount) : 0;
                            return sum + (Number.isNaN(amt) ? 0 : amt);
                        }, 0);

                        if (sumPeriods !== numericValue) {
                            isPeriodValid = false;
                            setError(fieldPath, {
                                type: 'period_mismatch',
                                message: 'Cần bổ sung giá trị cho từng kỳ báo cáo',
                            });
                        } else {
                            // Xóa lỗi mismatch cũ khi giá trị đã khớp lại sau khi chỉnh trong popup.
                            clearErrors(fieldPath);
                        }
                    });
                });
            });

            return isValid && isPeriodValid;
        },
        getFormValues: () => {
            const values = getValues();
            const result = [];

            // Tạo mapping từ uniqueKey -> { kpi_id, objective_month_item_id, obj_year_item_id }
            const kpiMapping = {};
            objectivesData?.forEach((item) => {
                const objYearItemId = item.obj_year_item_id || item.id;
                item?.obj_month_items?.forEach((child) => {
                    const objectiveMonthItemId = child.id;
                    child?.kpi_data?.forEach((kpi) => {
                        const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                        const uniqueKey = `${child.id}_${kpiId}`;
                        kpiMapping[uniqueKey] = {
                            kpi_id: kpiId,
                            objective_month_item_id: objectiveMonthItemId,
                            obj_year_item_id: objYearItemId,
                        };
                    });
                });
            });

            // Lấy giá trị từ kpi_data object và format theo yêu cầu
            if (values.kpi_data && typeof values.kpi_data === 'object' && !Array.isArray(values.kpi_data)) {
                Object.keys(values.kpi_data).forEach((uniqueKey) => {
                    const item = values.kpi_data[uniqueKey];
                    if (item && typeof item === 'object') {
                        const mapping = kpiMapping[uniqueKey];
                        if (mapping) {
                            const kpiData = {
                                kpi_id: Number(mapping.kpi_id),
                                objective_month_item_id: mapping.objective_month_item_id,
                                obj_year_item_id: mapping.obj_year_item_id,
                            };

                            // Chỉ thêm các field có giá trị (cho phép giá trị 0)
                            if (item.weight !== null && item.weight !== undefined && item.weight !== '') {
                                kpiData.weight = item.weight;
                            }
                            // Cho phép value = 0, chỉ loại trừ null, undefined, và empty string
                            // Kiểm tra riêng cho 0 vì 0 !== '' là true nhưng cần đảm bảo 0 được thêm vào
                            if (item.value === 0 || item.value === '0') {
                                kpiData.value = item.value === '0' ? 0 : item.value;
                            } else if (item.value !== null && item.value !== undefined && item.value !== '') {
                                kpiData.value = item.value;
                            }

                            // Chỉ thêm vào result nếu có ít nhất 1 giá trị (weight, target, hoặc value)
                            if (kpiData.weight !== undefined || kpiData.target !== undefined || kpiData.value !== undefined) {
                                result.push(kpiData);
                            }
                        }
                    }
                });
            }

            return result;
        },
    }));


    const getMonthIdsFromCategory = (category) =>
        (category?.obj_month_items || []).map((child) => child.id).filter(Boolean);

    const getAllCategoryIds = () =>
        objectivesData
            ?.filter(
                (item) =>
                    Array.isArray(item?.obj_month_items) && item.obj_month_items.length > 0
            )
            .map((item) => getCategoryId(item))
            .filter(Boolean) || [];

    const getAllMonthIds = () =>
        objectivesData
            ?.flatMap((item) => getMonthIdsFromCategory(item))
            .filter(Boolean) || [];

    const normalizeText = (text) => {
        if (text === null || text === undefined) return '';
        return String(text).toLowerCase();
    };

    const filterObjectivesData = useMemo(() => {
        const keyword = normalizeText(searchKeyword).trim();
        if (!keyword) return objectivesData;

        const filterKpis = (kpis = []) =>
            kpis.filter((kpi) => {
                const kpiName = normalizeText(kpi?.name || kpi?.kpi_id?.name);
                const unitName = normalizeText(kpi?.unit_id?.name || kpi?.kpi_id?.unit_id?.name);
                const typeName = normalizeText(kpi?.type || kpi?.kpi_id?.type);
                return (
                    kpiName.includes(keyword) ||
                    unitName.includes(keyword) ||
                    typeName.includes(keyword)
                );
            });

        const filterMonthItems = (monthItems = []) =>
            monthItems
                .map((monthItem) => {
                    const monthName = normalizeText(monthItem?.name);
                    const filteredKpis = filterKpis(monthItem?.kpi_data);

                    if (monthName.includes(keyword)) {
                        return {
                            ...monthItem,
                            kpi_data: monthItem?.kpi_data || [],
                        };
                    }

                    if (filteredKpis.length > 0) {
                        return {
                            ...monthItem,
                            kpi_data: filteredKpis,
                        };
                    }

                    return null;
                })
                .filter(Boolean);

        const filtered = objectivesData
            ?.map((category) => {
                const categoryName = normalizeText(category?.obj_year_item_name);
                const filteredMonthItems = filterMonthItems(category?.obj_month_items);

                if (categoryName.includes(keyword)) {
                    return { ...category };
                }

                if (filteredMonthItems.length > 0) {
                    return {
                        ...category,
                        obj_month_items: filteredMonthItems,
                    };
                }

                return null;
            })
            .filter(Boolean);

        return filtered && filtered.length > 0 ? filtered : [];
    }, [objectivesData, searchKeyword]);

    const hasCollapsibleItems = filterObjectivesData?.some(
        (item) =>
            Array.isArray(item?.obj_month_items) && item.obj_month_items.length > 0
    );

    const areAllExpanded =
        hasCollapsibleItems &&
        getAllCategoryIds().every((id) => expandedCategories.includes(id));

    useEffect(() => {
        if (!hasCollapsibleItems) {
            setExpandedCategories([]);
            setExpandedMonthItems([]);
            return;
        }
        const allCategoryIds = getAllCategoryIds();
        const allMonthIds = getAllMonthIds();
        setExpandedCategories(allCategoryIds);
        setExpandedMonthItems(allMonthIds);
    }, [hasCollapsibleItems, objectivesData]);

    useEffect(() => {
        if (searchKeyword) {
            setExpandedCategories(getAllCategoryIds());
            setExpandedMonthItems(getAllMonthIds());
        }
    }, [searchKeyword]);

    const handleToggleAll = () => {
        if (!hasCollapsibleItems) return;
        if (areAllExpanded) {
            setExpandedCategories([]);
            setExpandedMonthItems([]);
            return;
        }
        setExpandedCategories(getAllCategoryIds());
        setExpandedMonthItems(getAllMonthIds());
    };

    // Toggle mục tiêu năm
    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.obj_month_items) && category.obj_month_items.length > 0;
        if (!hasChildren) return;
        const id = getCategoryId(category);
        if (!id) return;
        setExpandedCategories((prev) => {
            const isExpanded = prev.includes(id);
            if (isExpanded) {
                // Đóng category: đóng toàn bộ month items con
                const childIds = getMonthIdsFromCategory(category);
                setExpandedMonthItems((prevMonths) =>
                    prevMonths.filter((monthId) => !childIds.includes(monthId))
                );
                return prev.filter((pid) => pid !== id);
            }
            return [...prev, id];
        });
    };

    // Toggle mục tiêu tháng
    const toggleMonthItem = (child) => {
        const id = child?.id;
        setExpandedMonthItems((prev) => {
            const isCurrentlyOpen = prev.includes(id);
            const next = isCurrentlyOpen ? prev.filter((itemId) => itemId !== id) : [...prev, id];
            if (!isCurrentlyOpen && typeof onToggleMonthItemDetail === 'function') {
                onToggleMonthItemDetail(child);
            }
            return next;
        });
    };

    // Hiển thị khi có ít nhất một kpi_data có dữ liệu và đang mở (toggleMonthItem mở)
    const shouldShowGridLabel = filterObjectivesData?.some(
        (item) =>
            Array.isArray(item?.obj_month_items) &&
            item.obj_month_items.some(
                (child) =>
                    expandedMonthItems.includes(child.id) &&
                    Array.isArray(child.kpi_data) &&
                    child.kpi_data.length > 0
            )
    );


        return (
            <Box
                className='zone-left rounded'
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    ...containerStyle,
                }}
            >
                <Box style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <Box className='zone-left-head'>
                    <InputSearchOutline
                        placeholder='Chi tiết bảng giao chỉ tiêu'
                        value={searchKeyword}
                        setValue={setSearchKeyword}
                        handleSearch={() => {}}
                        cursor='text'
                        isShowSearchIcon={true}
                    />

                    <Box
                        className={`collapse-list ${hasCollapsibleItems ? 'collapse-list--active' : 'collapse-list--disabled'}`}
                        role='button'
                        tabIndex={0}
                        onClick={hasCollapsibleItems ? handleToggleAll : undefined}
                        onKeyDown={
                            hasCollapsibleItems
                                ? (e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleToggleAll();
                                    }
                                }
                                : undefined
                        }
                        title={
                            hasCollapsibleItems
                                ? areAllExpanded
                                    ? 'Thu gọn tất cả'
                                    : 'Mở tất cả'
                                : ''
                        }
                    >
                        {areAllExpanded ? (
                            <MdUnfoldLess size={24} color='#005FAF' />
                        ) : (
                            <MdUnfoldMore size={24} color='#005FAF' />
                        )}
                    </Box>
                    </Box>

                    {shouldShowGridLabel && (
                        <Grid container className='grid-label' style={{ marginBottom: '5px' }} spacing={2}>
                            <Grid item xs={6}>
                                <TypographySystem variant='label' tag='p' align='left' style={{ fontSize: 12 }}>
                                    Mục tiêu
                                </TypographySystem>
                            </Grid>

                            <Grid item container xs={6} spacing={2}>
                                <Grid item xs={3}>
                                    <TypographySystem
                                        variant='label'
                                        tag='p'
                                        align='center'
                                        style={{ fontSize: 11 }}
                                    >
                                        Đơn vị tính
                                    </TypographySystem>
                                </Grid>

                                <Grid item xs={3}>
                                    <TypographySystem
                                        variant='label'
                                        tag='p'
                                        align='center'
                                        style={{ fontSize: 11 }}
                                    >
                                        Loại chỉ tiêu
                                    </TypographySystem>
                                </Grid>

                                <Grid item xs={3}>
                                    <TypographySystem
                                        variant='label'
                                        tag='p'
                                        align='center'
                                        required
                                        style={{ fontSize: 11 }}
                                    >
                                        Trọng số (%)
                                    </TypographySystem>
                                </Grid>

                                <Grid item xs={3}>
                                    <TypographySystem
                                        variant='label'
                                        tag='p'
                                        align='center'
                                        required
                                        style={{ fontSize: 11 }}
                                    >
                                        Giá trị
                                    </TypographySystem>
                                </Grid>
                            </Grid>
                        </Grid>
                    )}

                    <Box
                    className='list-item'
                    style={{
                        flex: 1,
                        overflow: 'auto',
                        maxHeight: `${dynamicListHeight}px`,
                        minHeight: 0,
                    }}
                >
                    {filterObjectivesData
                        ?.filter(
                            (item) => Array.isArray(item.obj_month_items) && item.obj_month_items.length > 0
                        )
                        .map((item, index) => {
                            const categoryId = getCategoryId(item);
                            const categoryKey = categoryId || `category-${index}`;
                            const isCategoryExpanded = categoryId ? expandedCategories.includes(categoryId) : false;
                            return (
                                <Box className='parent-item' key={categoryKey}>
                                    <Box className='parent-styl' style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        {/* Icon đóng/mở cho mục tiêu năm */}
                                        {Array.isArray(item?.obj_month_items) && item.obj_month_items.length > 0 && (
                                            isCategoryExpanded ? (
                                                <img
                                                    src={icons?.ArrowDownBlack}
                                                    className='arrow-icon'
                                                    alt='arrow down'
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => toggleCategory(item)}
                                                />
                                            ) : (
                                                <img
                                                    src={icons?.altArrowRight}
                                                    className='arrow-icon'
                                                    alt='arrow right'
                                                    style={{ cursor: 'pointer' }}
                                                    onClick={() => toggleCategory(item)}
                                                />
                                            )
                                        )}
                                        <TypographySystem
                                            variant='contentMedium'
                                            tag='p'
                                            style={{ fontWeight: 600, cursor: 'pointer', flex: 1 }}
                                            className='flex-title'
                                            onClick={() => toggleCategory(item)}
                                        >
                                            <span
                                                style={{
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 1,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    wordBreak: 'break-word',
                                                    width: '100%',
                                                }}
                                                title={item.obj_year_item_name}
                                            >
                                                {item.obj_year_item_name}
                                            </span>
                                        </TypographySystem>
                                    </Box>

                                    <Collapse
                                        in={isCategoryExpanded}
                                        className='child-list'
                                    >
                                        {item?.obj_month_items?.map((child) => {
                                            const kpis = Array.isArray(child?.kpi_data)
                                                ? child.kpi_data
                                                : [];
                                            const isOpen = expandedMonthItems.includes(child.id);
                                            const monthLabelParts =
                                                getObjectiveMonthItemDisplayParts(child);
                                            return (
                                                <Box key={child.id}>
                                                    <Box
                                                        display={'flex'}
                                                        alignItems={'center'}
                                                        style={{
                                                            gap: '8px',
                                                            padding: '8px 0 8px 40px',
                                                            cursor: 'pointer',
                                                        }}
                                                        onClick={() => toggleMonthItem(child)}
                                                        onDragOver={!isViewDetail ? (e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            e.dataTransfer.dropEffect = 'move';
                                                        } : undefined}
                                                        onDrop={!isViewDetail ? (e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            onDropToMonthItem && onDropToMonthItem(e, child.id);
                                                            // Tự động mở Collapse nếu chưa mở
                                                            if (!isOpen) {
                                                                toggleMonthItem(child);
                                                            }
                                                        } : undefined}
                                                    >
                                                        {kpis.length > 0 &&
                                                            (isOpen ? (
                                                                <img
                                                                    src={icons?.ArrowDownBlack}
                                                                    className='arrow-icon'
                                                                    alt='arrow down'
                                                                />
                                                            ) : (
                                                                <img
                                                                    src={icons?.altArrowRight}
                                                                    className='arrow-icon'
                                                                    alt='arrow right'
                                                                />
                                                            ))}

                                                        <TypographySystem
                                                            variant='contentMedium'
                                                            tag='p'
                                                            className='child-item flex-title'
                                                            style={{
                                                                display: '-webkit-box',
                                                                WebkitLineClamp: 1,
                                                                WebkitBoxOrient: 'vertical',
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                wordBreak: 'break-word',
                                                                width: '100%',
                                                            }}
                                                            title={getObjectiveMonthItemDisplayLabel(child)}
                                                        >
                                                            <>
                                                                {monthLabelParts.primary}
                                                                {monthLabelParts.suffix != null && (
                                                                    <span
                                                                        style={
                                                                            objectiveMonthPeriodSuffixStyle
                                                                        }
                                                                    >
                                                                        {` - ${monthLabelParts.suffix}`}
                                                                    </span>
                                                                )}
                                                            </>
                                                        </TypographySystem>
                                                    </Box>

                                                    <Collapse in={isOpen} className='grand-child-list'>
                                                        <Box
                                                            onDragOver={!isViewDetail ? (e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                e.dataTransfer.dropEffect = 'move';
                                                            } : undefined}
                                                            onDrop={!isViewDetail ? (e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                onDropToMonthItem && onDropToMonthItem(e, child.id);
                                                            } : undefined}
                                                            style={{ minHeight: kpis.length === 0 ? '50px' : 'auto' }}
                                                        >
                                                            {kpis.map((kpi) => {
                                                                const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                                                                const uniqueKey = `${child.id}_${kpiId}`;
                                                                // Kiểm tra quyền kéo thả: 
                                                                // - Nếu không có item_department_id (item mới drop từ ZoneRight): cho phép kéo
                                                                // - Nếu có item_department_id: chỉ cho phép nếu là owner
                                                                const isOwner = !kpi?.item_department_id || kpi?.item_department_id?.id === props?.departmentInfo?.id;
                                                                const canDrag = !isViewDetail && isDraftState && isOwner;
                                                                const showDragIcon = !isViewDetail && isDraftState;

                                                                return (
                                                                <Box
                                                                    className='grand-child-item flex-title'
                                                                    key={uniqueKey}
                                                                    draggable={canDrag}
                                                                    style={{ display: 'flex', flexDirection: 'column', gap: 0 }}
                                                                    onDragStart={canDrag ? (e) => {
                                                                        e.dataTransfer.effectAllowed = 'move';
                                                                        e.dataTransfer.setData(
                                                                            'application/json',
                                                                            JSON.stringify({
                                                                                source: 'month-item',
                                                                                kpi: kpi,
                                                                                monthItemId: child.id,
                                                                            })
                                                                        );
                                                                        e.currentTarget.style.opacity = '0.5';
                                                                    } : undefined}
                                                                    onDragEnd={canDrag ? (e) => {
                                                                        e.currentTarget.style.opacity = '1';
                                                                    } : undefined}
                                                                    onTouchStart={canDrag ? (e) => {
                                                                        e.preventDefault();
                                                                        const dragData = JSON.stringify({
                                                                            source: 'month-item',
                                                                            kpi: kpi,
                                                                            monthItemId: child.id,
                                                                        });
                                                                        e.target.setAttribute('data-drag', dragData);
                                                                        e.target.style.opacity = '0.5';
                                                                    } : undefined}
                                                                    onTouchMove={canDrag ? (e) => {
                                                                        e.preventDefault();
                                                                    } : undefined}
                                                                    onTouchEnd={canDrag ? (e) => {
                                                                        e.preventDefault();
                                                                        e.target.style.opacity = '1';
                                                                    } : undefined}
                                                                >
                                                                    <Grid
                                                                        container
                                                                        alignItems='center'
                                                                        className='grid-conent'
                                                                        justifyContent='space-between'
                                                                        spacing={2}
                                                                        style={{ margin: 0 }}
                                                                    >
                                                                        <Grid item xs={6}>
                                                                            <TypographySystem
                                                                                className='grand-child-title'
                                                                                variant='label'
                                                                                tag='div'
                                                                                style={{
                                                                                    display: '-webkit-box',
                                                                                    WebkitLineClamp: 1,
                                                                                    WebkitBoxOrient:
                                                                                        'vertical',
                                                                                    overflow: 'hidden',
                                                                                    textOverflow:
                                                                                        'ellipsis',
                                                                                    wordBreak: 'break-word',
                                                                                    width: '100%',
                                                                                    color: '#005FAF',
                                                                                    paddingLeft: '40px',
                                                                                }}
                                                                                title={kpi?.name || (kpi.kpi_id && kpi.kpi_id.name)}
                                                                            >
                                                                                <Box display={'flex'} alignItems={'center'} style={{ gap: '8px' }}>
                                                                                    {showDragIcon && (
                                                                                        <svg
                                                                                            width='15'
                                                                                            height='22'
                                                                                            viewBox='0 0 15 22'
                                                                                            fill='none'
                                                                                            xmlns='http://www.w3.org/2000/svg'
                                                                                            style={{ cursor: 'move', flexShrink: 0 }}
                                                                                        >
                                                                                            <path
                                                                                                d='M4.8383 0.521484H4.79762C4.21904 0.521484 3.75 0.990519 3.75 1.5691C3.75 2.14769 4.21904 2.61672 4.79762 2.61672H4.8383C5.41689 2.61672 5.88592 2.14769 5.88592 1.5691C5.88592 0.990519 5.41689 0.521484 4.8383 0.521484Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 0.521484H10.137C9.55839 0.521484 9.08936 0.990519 9.08936 1.5691C9.08936 2.14769 9.55839 2.61672 10.137 2.61672H10.1777C10.7562 2.61672 11.2253 2.14769 11.2253 1.5691C11.2253 0.990519 10.7562 0.521484 10.1777 0.521484Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 6.80664H4.79762C4.21904 6.80664 3.75 7.27568 3.75 7.85426C3.75 8.43284 4.21904 8.90188 4.79762 8.90188H4.8383C5.41689 8.90188 5.88592 8.43284 5.88592 7.85426C5.88592 7.27568 5.41689 6.80664 4.8383 6.80664Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 6.80664H10.137C9.55839 6.80664 9.08936 7.27568 9.08936 7.85426C9.08936 8.43284 9.55839 8.90188 10.137 8.90188H10.1777C10.7562 8.90188 11.2253 8.43284 11.2253 7.85426C11.2253 7.27568 10.7562 6.80664 10.1777 6.80664Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 13.0908H4.79762C4.21904 13.0908 3.75 13.5599 3.75 14.1384C3.75 14.717 4.21904 15.1861 4.79762 15.1861H4.8383C5.41689 15.1861 5.88592 14.717 5.88592 14.1384C5.88592 13.5599 5.41689 13.0908 4.8383 13.0908Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 13.0908H10.137C9.55839 13.0908 9.08936 13.5599 9.08936 14.1384C9.08936 14.717 9.55839 15.1861 10.137 15.1861H10.1777C10.7562 15.1861 11.2253 14.717 11.2253 14.1384C11.2253 13.5599 10.7562 13.0908 10.1777 13.0908Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M4.8383 19.376H4.79762C4.21904 19.376 3.75 19.845 3.75 20.4236C3.75 21.0022 4.21904 21.4712 4.79762 21.4712H4.8383C5.41689 21.4712 5.88592 21.0022 5.88592 20.4236C5.88592 19.845 5.41689 19.376 4.8383 19.376Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                            <path
                                                                                                d='M10.1777 19.376H10.137C9.55839 19.376 9.08936 19.845 9.08936 20.4236C9.08936 21.0022 9.55839 21.4712 10.137 21.4712H10.1777C10.7562 21.4712 11.2253 21.0022 11.2253 20.4236C11.2253 19.845 10.7562 19.376 10.1777 19.376Z'
                                                                                                fill='#87909C'
                                                                                            />
                                                                                        </svg>
                                                                                    )}

                                                                                    {kpi?.name || (kpi.kpi_id && kpi.kpi_id.name)}
                                                                                </Box>
                                                                            </TypographySystem>
                                                                        </Grid>

                                                                        <Grid item container xs={6} spacing={2}>
                                                                            <Grid item xs={3} style={{paddingTop: 0, paddingBottom: 0}}>
                                                                                <NumberInputField
                                                                                    control={control}
                                                                                    name={`kpi_data.${uniqueKey}.unit_name`}
                                                                                    type='text'
                                                                                    center
                                                                                    disabled={true}
                                                                                    placeholder=''
                                                                                />
                                                                            </Grid>

                                                                            <Grid item xs={3} style={{paddingTop: 0, paddingBottom: 0}}>
                                                                                <NumberInputField
                                                                                    control={control}
                                                                                    name={`kpi_data.${uniqueKey}.type`}
                                                                                    type='text'
                                                                                    center
                                                                                    disabled={true}
                                                                                    placeholder=''
                                                                                />
                                                                            </Grid>

                                                                            <Grid item xs={3} style={{paddingTop: 0, paddingBottom: 0}}>
                                                                            <NumberInputField
                                                                                control={control}
                                                                                name={`kpi_data.${uniqueKey}.weight`}
                                                                                type='number'
                                                                                center
                                                                                disabled={isViewDetail || !isDraftState}
                                                                                error={_.get(errors, `kpi_data.${uniqueKey}.weight`) ? ' ' : ''}
                                                                                placeholder=''
                                                                            />
                                                                            </Grid>
                                                                            
                                                                            <Grid
                                                                                item
                                                                                xs={3}
                                                                                style={{ paddingTop: 0, paddingBottom: 0 }}
                                                                                className="qualitative"
                                                                            >
                                                                                <Box display="flex" alignItems="center" gap={1} style={{ width: '100%' }}>
                                                                                    <NumberInputField
                                                                                        control={control}
                                                                                        name={`kpi_data.${uniqueKey}.value`}
                                                                                        type="number"
                                                                                        center
                                                                                        disabled={isViewDetail || !isDraftState}
                                                                                        error={_.get(errors, `kpi_data.${uniqueKey}.value`) ? ' ' : ''}
                                                                                        placeholder=""
                                                                                    />
                                                                                    {!isViewDetail && isDraftState && (
                                                                                        <img
                                                                                            src={icons?.pen2}
                                                                                            alt="Giao KPI tháng"
                                                                                            role="button"
                                                                                            tabIndex={0}
                                                                                            style={{ cursor: 'pointer', width: 18, height: 18, flexShrink: 0 }}
                                                                                            onClick={(e) => {
                                                                                                e.stopPropagation();
                                                                                                const isQualitative = (kpi?.type === 'qualitative' || kpi?.kpi_id?.type === 'qualitative');
                                                                                                setSelectedKPIForGiao({
                                                                                                    uniqueKey,
                                                                                                    child,
                                                                                                    kpi,
                                                                                                    periods: kpi?.period_ids || [],
                                                                                                    isQualitative,
                                                                                                });
                                                                                                setOpenGiaoKPIThang(true);
                                                                                            }}
                                                                                            onKeyDown={(e) => {
                                                                                                if (e.key === 'Enter' || e.key === ' ') {
                                                                                                    e.preventDefault();
                                                                                                    const isQualitative = (kpi?.type === 'qualitative' || kpi?.kpi_id?.type === 'qualitative');
                                                                                                    setSelectedKPIForGiao({
                                                                                                        uniqueKey,
                                                                                                        child,
                                                                                                        kpi,
                                                                                                        periods: kpi?.period_ids || [],
                                                                                                        isQualitative,
                                                                                                    });
                                                                                                    setOpenGiaoKPIThang(true);
                                                                                                }
                                                                                            }}
                                                                                        />
                                                                                    )}
                                                                                </Box>
                                                                            </Grid>

                                                                        </Grid>
                                                                    </Grid>

                                                                    {(() => {
                                                                        const errMsg = _.get(errors, `kpi_data.${uniqueKey}.value.message`);
                                                                        if (!errMsg) return null;
                                                                        return (
                                                                            <TypographySystem
                                                                                variant="label"
                                                                                tag="p"
                                                                                style={{
                                                                                    fontSize: 12,
                                                                                    color: '#f44336',
                                                                                    lineHeight: 1.4,
                                                                                    margin: '4px 0 0 0',
                                                                                    padding: 0,
                                                                                    textAlign: 'left',
                                                                                }}
                                                                            >
                                                                                {errMsg}
                                                                            </TypographySystem>
                                                                        );
                                                                    })()}
                                                                </Box>
                                                            );
                                                            })}
                                                        </Box>
                                                    </Collapse>
                                                </Box>
                                            );
                                        })}
                                    </Collapse>
                                </Box>
                            );
                        })}
                </Box>
            </Box>

            <Box
                className='zone-left-footer'
            >
                <Grid container alignItems='center' spacing={2}>
                    <Grid item xs={6}>
                        <span
                            style={{
                                fontSize: '14px',
                                fontWeight: 600,
                                color: '#000000',
                                marginLeft: '64px',
                            }}
                        >
                            Tổng
                        </span>
                    </Grid>
                    <Grid item container xs={6} spacing={2} alignItems='center'>
                        <Grid item xs={3}></Grid>
                        <Grid item xs={3}></Grid>
                        <Grid item xs={3} style={{ display: 'flex', justifyContent: 'center' }}>
                            <span
                                style={{
                                    fontSize: '14px',
                                    fontWeight: 600,
                                    color: '#000000',
                                    minWidth: 60,
                                }}
                            >
                                {(() => {
                                    let total = 0;
                                    // Tính tổng dựa trên objectivesData thực tế thay vì kpiDataValues
                                    objectivesData?.forEach((item) => {
                                        item?.obj_month_items?.forEach((child) => {
                                            child?.kpi_data?.forEach((kpi) => {
                                                const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                                                const uniqueKey = `${child.id}_${kpiId}`;
                                                if (uniqueKey && kpiDataValues?.[uniqueKey]) {
                                                    let w = Number(kpiDataValues[uniqueKey]?.weight);
                                                    if (!Number.isNaN(w)) {
                                                        if (w < 1 && w >= 0) w = w * 100;
                                                        total += w;
                                                    }
                                                }
                                            });
                                        });
                                    });
                                    const displayValue = total % 1 === 0 ? total : total.toFixed(2);
                                    return `${displayValue}%`;
                                })()}
                            </span>
                        </Grid>
                        <Grid item xs={3}></Grid>
                    </Grid>
                </Grid>
            </Box>

            <PopupGiaoKPIThang
                open={openGiaoKPIThang}
                onClose={() => {
                    setOpenGiaoKPIThang(false);
                    setSelectedKPIForGiao(null);
                }}
                onConfirm={(updatedPeriods) => {
                    if (selectedKPIForGiao && Array.isArray(updatedPeriods) && updatedPeriods.length > 0 && typeof props.onUpdateKpiPeriods === 'function') {
                        const kpiId = selectedKPIForGiao.kpi?.id ?? selectedKPIForGiao.kpi?.kpi_id?.id;
                        const monthItemId = selectedKPIForGiao.child?.id;
                        if (kpiId && monthItemId) {
                            props.onUpdateKpiPeriods(kpiId, monthItemId, updatedPeriods);
                        }

                        // Popup chỉ cho confirm khi tổng tuần = giá trị tháng,
                        // nên có thể xóa ngay lỗi mismatch đang hiển thị ở field ngoài.
                        const fieldPath = `kpi_data.${selectedKPIForGiao.uniqueKey}.value`;
                        clearErrors(fieldPath);
                    }
                    setOpenGiaoKPIThang(false);
                    setSelectedKPIForGiao(null);
                }}
                totalMonthlyValue={selectedKPIForGiao ? getValues(`kpi_data.${selectedKPIForGiao.uniqueKey}.value`) : 0}
                kpiName={selectedKPIForGiao?.kpi?.name || selectedKPIForGiao?.kpi?.kpi_id?.name}
                monthLabel={planningPeriod || ''}
                yearLabel={yearly || ''}
                periods={selectedKPIForGiao?.periods || []}
                isQualitative={!!selectedKPIForGiao?.isQualitative}
            />
            </Box>
    );
});

ZoneLeft.displayName = 'ZoneLeft';

export default ZoneLeft;

