import React, { useState } from 'react';
import { Box, Typography, Collapse, useMediaQuery } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import getIconByType from '@helpers/DisplayIconByType';
import { icons } from '@assets/index';
import BoxStatusWork from '@helpers/BoxStatusWork';

import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import InputSearchOutline from '@commons/InputSearchOutline';
import { TextFieldDefault } from '@helpers/index';

import { UrgencyBadge } from '@commons/utils';


export default function Pagecontent(props) {
    const { handleGetDataTreeList } = props;

    const {
        formState: {},
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            textContent: '',
        },
    });

    const isSmallScreen = useMediaQuery('(max-width: 1366px)');

    const [searchText, setSearchText] = useState('');
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // chiều cao header chung toàn website
        pageTitleHeight: 150, // phần Header page
        searchHeight: 60, // thanh search trong Mainleft
        footerHeight: 101, // khu vực footer (zone-bottom)
        showFooter: true,
        padding: 58, // tổng padding/margin dọc
        minHeight: 200,
    });

    const concatKpiNames = (kpiData) => {
        // Support both array and single object structures
        if (!kpiData) return '';
        const raw = kpiData?.kpi_criteria_id;
        if (Array.isArray(raw)) {
            const names = raw.map((it) => it?.name).filter(Boolean);
            if (names.length <= 1) return names[0] || '';
            return names.join('; ');
        }
        return raw?.name || '';
    };

    const treeData = [
        {
            id: 1,
            name: 'Golive hệ sinh thái SUPPER APP EWG',
            children: [
                {
                    id: 1,
                    name: 'Triển khai giai đoạn 1 của dự án',
                    code: 'HS.25.10.20.005',
                    type: 'task',
                    // mức độ ưu tiên
                    default_urgency: {
                        code: '4',
                        icon: ''
                    },
                    execution_start_date: '2020-10-25',
                    execution_end_date: '2020-10-25',
                    kpi_data: {
                        kpi_id: {
                            id: 1,
                            name: 'KPI 1'
                        },
                        kpi_criteria_id: {
                            id: 1,
                            name: 'Tiền đề 1'
                        }
                    }
                },
                {
                    id: 2,
                    name: 'Triển khai giai đoạn 1 của dự án',
                    code: 'HS.25.10.20.005',
                    type: 'task',
                    // mức độ ưu tiên
                    default_urgency: {
                        code: '2',
                        icon: ''
                    },
                    execution_start_date: '2020-10-25',
                    execution_end_date: '2020-10-25',
                    kpi_data: {
                        kpi_id: {
                            id: 1,
                            name: 'KPI 1'
                        },
                        kpi_criteria_id: {
                            id: 1,
                            name: 'Tiền đề 1'
                        }
                    }
                },
                {
                    id: 3,
                    name: 'Triển khai giai đoạn 1 của dự án',
                    code: 'HS.25.10.20.005',
                    type: 'task',
                    // mức độ ưu tiên
                    default_urgency: {
                        code: '1',
                        icon: ''
                    },
                    execution_start_date: '2020-10-25',
                    execution_end_date: '2020-10-25',
                    kpi_data: {
                        kpi_id: {
                            id: 1,
                            name: 'KPI 1'
                        },
                        kpi_criteria_id: {
                            id: 1,
                            name: 'Tiền đề 1'
                        }
                    }
                },
                {
                    id: 4,
                    name: 'Triển khai giai đoạn 1 của dự án',
                    code: 'HS.25.10.20.005',
                    type: 'task',
                    // mức độ ưu tiên
                    default_urgency: {
                        code: '3',
                        icon: ''
                    },
                    execution_start_date: '2020-10-25',
                    execution_end_date: '2020-10-25',
                    kpi_data: {
                        kpi_id: {
                            id: 1,
                            name: 'KPI 1'
                        },
                        kpi_criteria_id: {
                            id: 1,
                            name: 'Tiền đề 1'
                        }
                    }
                }
            ],
        },
        {
            id: 2,
            name: 'Đảm bảo vận hành hệ thống CNNT',
            children: [],
        },
    ];

    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.children) && category.children.length > 0;
        if (!hasChildren) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

    const handleSelectChild = (child) => {
        setSelectedItem(child);
    };

    return (
        <Box className='page-content' style={{ display: 'flex', gap: 16 }}>
            <Box
                className='page-content-left'
                style={{
                    width: isSmallScreen ? '100%' : (selectedItem ? `calc(100% - 603px - 12px)` : '100%'),
                    transition: 'width 200ms ease',
                }}
            >
                <Box style={{ marginBottom: '12px' }}>
                    <InputSearchOutline
                        value={searchText}
                        setValue={setSearchText}
                        handleSearch={handleGetDataTreeList}
                        placeholder='Mục tiêu/Công việc'
                    />
                </Box>

                <Box
                    className='list-item'
                    style={{
                        maxHeight: `${dynamicListHeight}px`,
                        height: `${dynamicListHeight}px`,
                        overflowY: 'auto',
                    }}
                >
                    {treeData?.map((item) => (
                        <Box className='parent-item' key={item.id}>
                            <Typography className='flex-title' onClick={() => toggleCategory(item)}>
                                {expandedCategories.includes(item.id) ? (
                                    <img
                                        src={icons?.ArrowDownBlack}
                                        className='arrow-icon'
                                        alt='arrow down'
                                        style={{ width: 20, height: 20 }}
                                    />
                                ) : (
                                    <img
                                        src={icons?.altArrowRight}
                                        className='arrow-icon'
                                        alt='arrow right'
                                        style={{ width: 20, height: 20 }}
                                    />
                                )}
                                {item.name}
                            </Typography>

                            <Collapse
                                in={expandedCategories.includes(item.id)}
                                className='child-list'
                            >
                                {item?.children?.map((child) => {
                                    return (
                                        <Box
                                            key={child.id}
                                            className='child-item'
                                            onClick={() => handleSelectChild(child)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <img
                                                src={getIconByType(child?.type)}
                                                alt={child?.type || '#'}
                                            />
                                            <Typography className='child-txt'>
                                                <span
                                                    className='txt-code'
                                                    style={{ color: '#005FAF' }}
                                                >
                                                    {child?.code}
                                                </span>
                                                <span className='dot'></span>
                                                <span>{child?.name}</span>
                                            </Typography>
                                        </Box>
                                    );
                                })}
                            </Collapse>
                        </Box>
                    ))}
                </Box>
            </Box>

            {selectedItem && (
            <Box
                className='page-content-right'
                style={{
                    width: isSmallScreen ? '100%' : 603,
                    flex: isSmallScreen ? 'none' : '0 0 603px',
                }}
            >
                <Typography
                    style={{
                        fontSize: 12,
                        fontWeight: 500,
                        color: '#677383',
                        marginBottom: 12,
                    }}
                >
                    Đánh giá
                </Typography>

                <Box
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 8,
                    }}
                >
                    <UrgencyBadge code={selectedItem?.default_urgency?.code} hideLabel={true}/>
                    <Typography
                        style={{
                            color: '#000000',
                            fontSize: 24,
                            fontWeight: 600,
                        }}
                    >
                        {selectedItem?.name || ''}
                    </Typography>
                </Box>

                <Box
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        marginBottom: 29,
                    }}
                >
                    <Typography style={{color: '#005FAF', fontWeight: 600}}>{selectedItem?.code || ''}</Typography>
                    <BoxStatusWork status={'closed'} />
                </Box>

                <Box className='view-info' style={{ marginBottom: '20px' }}>
                    <Typography component={'h3'} className='title-info'>
                        Thông tin chung
                    </Typography>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thời gian thực hiện</Typography>
                            <Typography className='text-value'>
                                {selectedItem?.execution_start_date || ''} - {selectedItem?.execution_end_date || ''}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Mức độ ưu tiên</Typography>
                            <Typography className='text-value'>Rất cao</Typography>
                        </Box>
                    </Box>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>
                                KPI theo mục tiêu công việc{' '}
                            </Typography>
                            <Typography className='text-value'>
                                {selectedItem?.kpi_data?.kpi_id?.name || ''}
                            </Typography>
                        </Box>

                        <Box className='info-elm'>
                            <Typography className='text-key'>Kết quả cần đạt được </Typography>
                            <Typography className='text-value'>
                               {concatKpiNames(selectedItem?.kpi_data)}
                            </Typography>
                        </Box>
                    </Box>
                </Box>

                <Box className='view-info'>
                    <Typography component={'h3'} className='title-info'>
                        Đánh giá
                    </Typography>

                    <Box className='view-info-elm'>
                        <Box className='info-elm'>
                            <Typography className='text-key'>Thực tế hoàn thành</Typography>

                            <TextFieldDefault
                                title=''
                                control={control}
                                name='textContent'
                                labelMarginBottom={12}
                                customTitleStyle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    fontSize: 14,
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: 8,
                                    padding: '1px 12px',
                                }}
                                error={''}
                                placeholder='Nhập nội dung đánh giá'
                                multiline
                                rows={4}
                                isNoLabel
                            />
                        </Box>
                    </Box>
                </Box>
            </Box>
            )}
        </Box>
    );
}
