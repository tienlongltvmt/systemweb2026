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
    const { rootElement, onDropToMonth, isDetail } = props;
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);
    const [searchText, setSearchText] = useState('');
    const treeData = useSelector((state) => state?.planList?.treeData);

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
                    objective_month_main_id: rootElement?.id,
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
        const hasRequests = Array.isArray(child?.requests) && child.requests.length > 0;
        if (!hasRequests) return;
        const id = child.id;
        setExpandedMonthItems((prev) =>
            prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]
        );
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
                {treeData?.map((item, index) => {
                    return (
                        <Box className='parent-item'>
                            <Typography className='title flex-title'>
                                {expandedCategories.includes(item.id) ? (
                                    <img
                                        src={icons?.ArrowDownBlack}
                                        className='arrow-icon'
                                        alt='arrow down'
                                        key={item.id}
                                        onClick={() => toggleCategory(item)}
                                    />
                                ) : (
                                    <img
                                        src={icons?.altArrowRight}
                                        className='arrow-icon'
                                        alt='arrow right'
                                        key={item.id}
                                        onClick={() => toggleCategory(item)}
                                    />
                                )}
                                {item.name}
                            </Typography>

                            {
                                /* Sub Items LV2 */
                                <Collapse
                                    in={expandedCategories.includes(item.id)}
                                    className='child-list'
                                >
                                    {item?.month_items?.map((child, index) => {
                                        const requests = Array.isArray(child?.requests)
                                            ? child.requests
                                            : [];
                                        const isOpen = expandedMonthItems.includes(child.id);
                                        return (
                                            <Box
                                                key={child.id}
                                                onDragOver={(e) => e.preventDefault()}
                                                onDrop={(e) =>
                                                    onDropToMonth && onDropToMonth(e, child.id)
                                                }
                                                onTouchStart={(e) => e.preventDefault()}
                                                onTouchMove={(e) => e.preventDefault()}
                                            >
                                                <Typography className='child-item flex-title'>
                                                    {isOpen ? (
                                                        <img
                                                            src={icons?.ArrowDownBlack}
                                                            className='arrow-icon'
                                                            alt='arrow down'
                                                            onClick={() => toggleMonthItem(child)}
                                                        />
                                                    ) : (
                                                        <img
                                                            src={icons?.altArrowRight}
                                                            className='arrow-icon'
                                                            alt='arrow right'
                                                            onClick={() => toggleMonthItem(child)}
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
                                                                const touch = e.touches[0];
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
                            }
                        </Box>
                    );
                })}
            </Box>
        </Box>
    );
}
