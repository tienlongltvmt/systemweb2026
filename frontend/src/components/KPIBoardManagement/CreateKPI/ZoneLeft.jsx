import React, { useState, useImperativeHandle, forwardRef, useEffect } from 'react';
import { Box, Collapse, Grid } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as Yup from 'yup';
import _ from 'lodash';

import { icons } from '@assets/index';

import TypographySystem from '@newCommon/Typography';
import InputSearchOutline from '@commons/InputSearchOutline';
import NumberInputField from './NumberInputField';

// Tạo validation schema động từ treeData
const createValidationSchema = (treeData) => {
    const requestsSchemaFields = {};
    treeData?.forEach((item) => {
        item?.month_items?.forEach((child) => {
            child?.requests?.forEach((kpi) => {
                const numberField = Yup.mixed()
                    .transform((value, originalValue) => {
                        // Transform empty string, null, undefined thành null
                        if (originalValue === '' || originalValue === null || originalValue === undefined) {
                            return null;
                        }
                        // Convert string number sang number
                        const num = Number(originalValue);
                        return isNaN(num) ? null : num;
                    })
                    .test('is-required', '', function (value) {
                        // Nếu là null, undefined thì fail (required)
                        if (value === null || value === undefined) {
                            return this.createError({ message: '', type: 'required' });
                        }
                        // Nếu là số hợp lệ thì pass
                        if (typeof value === 'number' && !isNaN(value)) {
                            return true;
                        }
                        // Nếu không phải số thì fail
                        return this.createError({ message: '', type: 'required' });
                    })
                    .nullable();

                // Tạo schema cho requests[kpi.id] object
                if (!requestsSchemaFields[kpi.id]) {
                    requestsSchemaFields[kpi.id] = Yup.object().shape({
                        weight: numberField,
                        target: numberField,
                        value: numberField,
                    });
                }
            });
        });
    });

    return Yup.object().shape({
        requests: Yup.object().shape(requestsSchemaFields),
    });
};

const ZoneLeft = forwardRef((props, ref) => {
    const { treeData = [], onDropToMonthItem } = props;
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);
    const [, forceUpdate] = useState({});

    // Tạo defaultValues từ treeData
    const getDefaultValues = () => {
        const defaultValues = {
            requests: {}
        };
        treeData?.forEach((item) => {
            item?.month_items?.forEach((child) => {
                child?.requests?.forEach((kpi) => {
                    // Khởi tạo object cho mỗi kpi.id trong requests
                    if (!defaultValues.requests[kpi.id]) {
                        defaultValues.requests[kpi.id] = {};
                    }
                    defaultValues.requests[kpi.id].weight = kpi.weight || '';
                    defaultValues.requests[kpi.id].target = kpi.target || '';
                    defaultValues.requests[kpi.id].value = kpi.value || '';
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
        formState: { errors },
    } = useForm({
        resolver: yupResolver(createValidationSchema(treeData)),
        mode: 'onChange',
        reValidateMode: 'onChange',
        defaultValues: getDefaultValues(),
    });

    // Cập nhật form values khi treeData thay đổi
    useEffect(() => {
        const defaultValues = getDefaultValues();
        if (defaultValues.requests) {
            Object.keys(defaultValues.requests).forEach((kpiId) => {
                const item = defaultValues.requests[kpiId];
                if (item) {
                    setValue(`requests.${kpiId}.weight`, item.weight || '');
                    setValue(`requests.${kpiId}.target`, item.target || '');
                    setValue(`requests.${kpiId}.value`, item.value || '');
                }
            });
        }
    }, [treeData, setValue]);

    // Expose validate function để Footer có thể gọi
    useImperativeHandle(ref, () => ({
        validate: async () => {
            // Trigger validation cho tất cả fields với shouldFocus để hiển thị errors
            const isValid = await trigger(undefined, { shouldFocus: true });

            // Force re-render để hiển thị errors
            forceUpdate({});
            return isValid;
        },
        getFormValues: () => {
            const values = getValues();
            const formattedValues = {};

            // Lấy giá trị từ requests object (chỉ lấy giá trị có giá trị thực sự)
            if (values.requests && typeof values.requests === 'object' && !Array.isArray(values.requests)) {
                Object.keys(values.requests).forEach((kpiId) => {
                    const item = values.requests[kpiId];
                    if (item && typeof item === 'object') {
                        if (item.weight) {
                            formattedValues[`requests.${kpiId}.weight`] = item.weight;
                        }
                        if (item.target) {
                            formattedValues[`requests.${kpiId}.target`] = item.target;
                        }
                        if (item.value) {
                            formattedValues[`requests.${kpiId}.value`] = item.value;
                        }
                    }
                });
            }

            return formattedValues;
        },
    }));


    // Toggle mục tiêu năm
    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.month_items) && category.month_items.length > 0;
        if (!hasChildren) return;
        const id = category.id;
        setExpandedCategories((prev) => {
            const isExpanded = prev.includes(id);
            if (isExpanded) {
                // Đóng category: đóng toàn bộ month items con
                const childIds = (category?.month_items || []).map((child) => child.id);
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

    // Hiển thị khi có ít nhất một requests có dữ liệu và đang mở (toggleMonthItem mở)
    const shouldShowGridLabel = treeData.some((item) =>
        item.month_items.some(
            (child) =>
                expandedMonthItems.includes(child.id) &&
                Array.isArray(child.requests) &&
                child.requests.length > 0
        )
    );


    return (
        <Box className='zone-left rounded'>
            <Box style={{ marginBottom: 12 }}>
                <InputSearchOutline placeholder='Chi tiết bảng giao KPI' readonly cursor='auto' isShowSearchIcon={false} />
            </Box>

            {shouldShowGridLabel && (
                <Grid container className='grid-label' style={{ marginBottom: '5px' }} spacing={2}>
                    <Grid item xs={7}>
                        <TypographySystem variant='label' tag='p' align='left' style={{ fontSize: 12 }}>
                            Mục tiêu
                        </TypographySystem>
                    </Grid>

                    <Grid item container xs={5} spacing={2}>
                        <Grid item xs={4}>
                            <TypographySystem
                                variant='label'
                                tag='p'
                                align='center'
                                style={{ fontSize: 12 }}
                            >
                                Trọng số (%)
                            </TypographySystem>
                        </Grid>

                        <Grid item xs={4}>
                            <TypographySystem
                                variant='label'
                                tag='p'
                                align='center'
                                style={{ fontSize: 12 }}
                            >
                                Mục tiêu giao (%)
                            </TypographySystem>
                        </Grid>

                        <Grid item xs={4}>
                            <TypographySystem
                                variant='label'
                                tag='p'
                                align='center'
                                style={{ fontSize: 12 }}
                            >
                                Giá trị
                            </TypographySystem>
                        </Grid>
                    </Grid>
                </Grid>
            )}

            <Box className='list-item'>
                {treeData
                    ?.filter(
                        (item) => Array.isArray(item.month_items) && item.month_items.length > 0
                    )
                    .map((item) => (
                        <Box className='parent-item' key={item.id}>
                            <Box className='parent-styl'>
                                <TypographySystem
                                    variant='contentMedium'
                                    tag='p'
                                    style={{ fontWeight: 600, cursor: 'pointer' }}
                                    className='flex-title'
                                    onClick={() => toggleCategory(item)}
                                >
                                    {expandedCategories.includes(item.id) ? (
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
                                    )}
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
                                        title={item.name}
                                    >
                                        {item.name}
                                    </span>
                                </TypographySystem>
                            </Box>

                            <Collapse
                                in={expandedCategories.includes(item.id)}
                                className='child-list'
                            >
                                {item?.month_items?.map((child) => {
                                    const requests = Array.isArray(child?.requests)
                                        ? child.requests
                                        : [];
                                    const isOpen = expandedMonthItems.includes(child.id);
                                    return (
                                        <Box key={child.id}>
                                            <Box
                                                display={'flex'}
                                                alignItems={'center'}
                                                style={{
                                                    gap: '8px',
                                                    padding: '11px 0 11px 40px',
                                                    cursor: 'pointer',
                                                }}
                                                onClick={() => toggleMonthItem(child)}
                                                onDragOver={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    e.dataTransfer.dropEffect = 'move';
                                                }}
                                                onDrop={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    onDropToMonthItem && onDropToMonthItem(e, child.id);
                                                    // Tự động mở Collapse nếu chưa mở
                                                    if (!isOpen) {
                                                        toggleMonthItem(child);
                                                    }
                                                }}
                                            >
                                                {requests.length > 0 &&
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
                                                    title={child.name}
                                                >
                                                    {child.name}
                                                </TypographySystem>
                                            </Box>

                                            <Collapse in={isOpen} className='grand-child-list'>
                                                <Box
                                                    onDragOver={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        e.dataTransfer.dropEffect = 'move';
                                                    }}
                                                    onDrop={(e) => {
                                                        e.preventDefault();
                                                        e.stopPropagation();
                                                        onDropToMonthItem && onDropToMonthItem(e, child.id);
                                                    }}
                                                    style={{ minHeight: requests.length === 0 ? '50px' : 'auto' }}
                                                >
                                                    {requests.map((kpi) => (
                                                        <Box
                                                            className='grand-child-item flex-title'
                                                            key={kpi.id}
                                                            draggable
                                                            onDragStart={(e) => {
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
                                                            }}
                                                            onDragEnd={(e) => {
                                                                e.currentTarget.style.opacity = '1';
                                                            }}
                                                            onTouchStart={(e) => {
                                                                e.preventDefault();
                                                                const dragData = JSON.stringify({
                                                                    source: 'month-item',
                                                                    kpi: kpi,
                                                                    monthItemId: child.id,
                                                                });
                                                                e.target.setAttribute('data-drag', dragData);
                                                                e.target.style.opacity = '0.5';
                                                            }}
                                                            onTouchMove={(e) => {
                                                                e.preventDefault();
                                                            }}
                                                            onTouchEnd={(e) => {
                                                                e.preventDefault();
                                                                e.target.style.opacity = '1';
                                                            }}
                                                        >
                                                            <Grid
                                                                container
                                                                alignItems='center'
                                                                className='grid-conent'
                                                                spacing={2}
                                                            >
                                                                <Grid item xs={7}>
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
                                                                        title={kpi?.kpi_request}
                                                                    >
                                                                        <Box display={'flex'} alignItems={'center'} style={{ gap: '8px' }}>
                                                                            <svg
                                                                                width='15'
                                                                                height='22'
                                                                                viewBox='0 0 15 22'
                                                                                fill='none'
                                                                                xmlns='http://www.w3.org/2000/svg'
                                                                                style={{ cursor: 'move' }}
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

                                                                            {kpi?.kpi_request}
                                                                        </Box>
                                                                    </TypographySystem>
                                                                </Grid>

                                                                <Grid item container xs={5} spacing={2}>
                                                                    <Grid item xs={4}>
                                                                        <NumberInputField
                                                                            control={control}
                                                                            name={`requests.${kpi.id}.weight`}
                                                                            type='number'
                                                                            center
                                                                            error={_.get(errors, `requests.${kpi.id}.weight`) ? ' ' : ''}
                                                                            placeholder=''
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={4}>
                                                                        <NumberInputField
                                                                            control={control}
                                                                            name={`requests.${kpi.id}.target`}
                                                                            type='number'
                                                                            center
                                                                            error={_.get(errors, `requests.${kpi.id}.target`) ? ' ' : ''}
                                                                            placeholder=''
                                                                        />
                                                                    </Grid>

                                                                    <Grid item xs={4}>
                                                                        <NumberInputField
                                                                            control={control}
                                                                            name={`requests.${kpi.id}.value`}
                                                                            type='number'
                                                                            center
                                                                            error={_.get(errors, `requests.${kpi.id}.value`) ? ' ' : ''}
                                                                            placeholder=''
                                                                        />
                                                                    </Grid>
                                                                </Grid>
                                                            </Grid>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Collapse>
                                        </Box>
                                    );
                                })}
                            </Collapse>
                        </Box>
                    ))}
            </Box>
        </Box>
    );
});

ZoneLeft.displayName = 'ZoneLeft';

export default ZoneLeft;

