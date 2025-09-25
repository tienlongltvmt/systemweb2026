import React, { useEffect, useState } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import getIconByType from '@helpers/DisplayIconByType';
import { getUserInfoAruze } from '@commons/storage';
import InputSearchOutline from '@commons/InputSearchOutline';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import { useDispatch, useSelector } from 'react-redux';
import { treeListPlanAction } from '@services/actions/planList';

export default function Mainleft(props) {
    const initialTree = [
        {
            id: 1001,
            name: 'Quản lý Hoạt động CNTT TĐ',
            month_items: [
                {
                    id: 1,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 1,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 2,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'task',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 3,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'service_desk',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
                {
                    id: 1032,
                    name: 'Triển lãm quân sự',
                    requests: [
                        {
                            id: 195,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 203,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 361,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
        {
            id: 101,
            name: 'Quản lý Hoạt động CNTT',
            month_items: [
                {
                    id: 1062,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 194,
                            code: 'HS.25.10.20.005',
                            name: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 262,
                            code: 'HS.25.10.20.003',
                            name: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 356,
                            code: 'HS.25.10.20.005',
                            name: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
    ];

    const { onDropToMonth, isDetail, onToggleMonthItemDetail, id = 0, onGetDetailWork } = props;
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);
    const [searchText, setSearchText] = useState('');
    const treeData = useSelector((state) => state?.planList?.treeData);
    console.log('treeData, ', treeData);
    console.log('id, ', id);

    // const treeData =  initialTree;

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // chiều cao header chung toàn website
        pageTitleHeight: isDetail ? 178 : 146, // phần Header page
        searchHeight: 60, // thanh search trong Mainleft
        footerHeight: 101, // khu vực footer (zone-bottom)
        showFooter: true,
        padding: 60, // tổng padding/margin dọc
        minHeight: 200,
    });

    useEffect(() => {
        handleGetDataTreeList();
    }, []);

    const handleGetDataTreeList = (val) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    objective_month_main_id: Number(id),
                    keyword: val || '',
                },
            },
        };
        dispatch(treeListPlanAction({ params }));
    };

    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.month_items) && category.month_items.length > 0;
        if (!hasChildren) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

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

    const getDetailWork = (job) => {
        if (typeof onGetDetailWork === 'function') {
            onGetDetailWork(job);
        }
    };

    return (
        <Box className='main-left rounded'>
            <Box style={{ marginBottom: 12 }}>
                <InputSearchOutline
                    value={searchText}
                    setValue={setSearchText}
                    handleSearch={handleGetDataTreeList}
                    placeholder='Chi tiết kế hoạch/Mục tiêu/Công việc'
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
                        <Typography
                            className='title flex-title'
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
                            {item.name}
                        </Typography>

                        <Collapse in={expandedCategories.includes(item.id)} className='child-list'>
                            {item?.month_items?.map((child) => {
                                const requests = Array.isArray(child?.requests)
                                    ? child.requests
                                    : [];
                                const isOpen = expandedMonthItems.includes(child.id);
                                return (
                                    <Box
                                        key={child.id}
                                        onDragOver={(e) => e.preventDefault()}
                                        onDrop={(e) => onDropToMonth && onDropToMonth(e, child.id)}
                                        onTouchStart={(e) => e.preventDefault()}
                                        onTouchMove={(e) => e.preventDefault()}
                                    >
                                        <Typography
                                            className='child-item flex-title'
                                            onClick={() => toggleMonthItem(child)}
                                        >
                                            {isOpen ? (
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
                                            {child.name}
                                        </Typography>

                                        <Collapse in={isOpen} className='grand-child-list'>
                                            {requests.map((job, idx) => (
                                                <Box
                                                    className='grand-child-item flex-title'
                                                    key={job.id || idx}
                                                    draggable
                                                    onDragStart={(e) => {
                                                        e.dataTransfer.setData(
                                                            'application/json',
                                                            JSON.stringify({
                                                                source: 'month',
                                                                request: job,
                                                                monthId: child.id,
                                                            })
                                                        );
                                                    }}
                                                    onTouchStart={(e) => {
                                                        e.preventDefault();
                                                        const dragData = JSON.stringify({
                                                            source: 'month',
                                                            request: job,
                                                            monthId: child.id,
                                                        });
                                                        e.target.setAttribute(
                                                            'data-drag',
                                                            dragData
                                                        );
                                                        e.target.style.opacity = '0.5';
                                                    }}
                                                    onTouchMove={(e) => {
                                                        e.preventDefault();
                                                    }}
                                                    onTouchEnd={(e) => {
                                                        e.preventDefault();
                                                        e.target.style.opacity = '1';
                                                    }}
                                                    onClick={() => getDetailWork(job)}
                                                >
                                                    <img
                                                        src={getIconByType(job?.type)}
                                                        alt={job?.type || '#'}
                                                    />
                                                    <Typography className='grand-child-title'>
                                                        <span className='txt-code'>
                                                            {job?.code}
                                                        </span>
                                                        <span className='dot'></span>
                                                        <span>{job?.name_request}</span>
                                                    </Typography>
                                                </Box>
                                            ))}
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
}
