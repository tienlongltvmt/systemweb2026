import React, { useEffect, useState, useRef } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import getIconByType from '@helpers/DisplayIconByType';
import { getUserInfoAruze } from '@commons/storage';
import InputSearchOutline from '@commons/InputSearchOutline';
import { useDispatch, useSelector } from 'react-redux';
import { deleteJobsAction } from '@services/actions/planList';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';

export default function Mainleft(props) {
    const {
        onDropToMonth,
        onToggleMonthItemDetail,
        id = 0,
        onGetDetailWork,
        handleGetDataTreeList,
        componentType,
        isReadOnly,
        setSelectedMonthItemId,
        selectedMonthItemId,
    } = props;
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [jobSelected, setJobSelected] = useState('');
    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle();
    const [listItemHeight, setListItemHeight] = useState(400);
    const mainLeftRef = useRef(null);
    const treeData = useSelector((state) => state?.planList?.treeData);
    const countUpdateJobs = useSelector((state) => state?.planList?.countUpdateJobs);

    useEffect(() => {
        const calculateListItemHeight = () => {
            if (mainLeftRef.current) {
                const mainLeftHeight = mainLeftRef.current.offsetHeight;
                const searchHeight = 60; // Chiều cao search box
                const padding = 36; // Padding top + bottom của main-left
                const calculatedHeight = mainLeftHeight - searchHeight - padding;
                setListItemHeight(Math.max(200, calculatedHeight)); // Min height 200px
            }
        };

        calculateListItemHeight();

        window.addEventListener('resize', calculateListItemHeight);

        return () => {
            window.removeEventListener('resize', calculateListItemHeight);
        };
    }, []);

    useEffect(() => {
        if (!selectedMonthItemId || !treeData?.length) return;

        if(countUpdateJobs > 0) return;

        for (const category of treeData) {
            const foundMonthItem = category.month_items?.find(
                (item) => item.id === selectedMonthItemId
            );
            if (foundMonthItem) {
                setExpandedCategories((prev) =>
                    prev.includes(category.id) ? prev : [...prev, category.id]
                );
                setExpandedMonthItems((prev) =>
                    prev.includes(selectedMonthItemId) ? prev : [...prev, selectedMonthItemId]
                );
                break;
            }
        }
    }, [selectedMonthItemId, treeData]);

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
        setSelectedMonthItemId(child?.id);
        setExpandedMonthItems((prev) => {
            const isCurrentlyOpen = prev.includes(id);
            const next = isCurrentlyOpen ? prev.filter((itemId) => itemId !== id) : [...prev, id];
            if (!isCurrentlyOpen && typeof onToggleMonthItemDetail === 'function') {
                onToggleMonthItemDetail(child);
            }
            return next;
        });
    };

    // get data init
    useEffect(() => {
        if (Array.isArray(treeData) && treeData.length > 0) {
            const firstCategory = treeData[0];
            const firstMonthItem = firstCategory?.month_items?.[0];

            // sau khi thêm mới/xóa => tăng countUpdateJobs => ko set lại first category 
            if(countUpdateJobs > 0) return;

            //trường hợp mới load lần đầu => auto chọn first
            if (firstMonthItem) {
                setExpandedCategories((prev) =>
                    prev.includes(firstCategory.id) ? prev : [...prev, firstCategory.id]
                );

                toggleMonthItem(firstMonthItem);
            }
        }
    }, [treeData]);

    const getDetailWork = (job) => {
        if (typeof onGetDetailWork === 'function') {
            onGetDetailWork(job);
        }
    };

    const findNodeParentOfJobs = (data, requestId)=>{
        for (const category of data) {
            for (const monthItem of category.month_items || []) {
                for (const request of monthItem.requests || []) {
                    if (request.id === requestId) {
                        return monthItem.id;
                    }
                }
            }
        }
        return null;
    }

    const onDeleteJob = (job) => {
        const parentIdOfJob = findNodeParentOfJobs(treeData,job?.id);
        setSelectedMonthItemId(parentIdOfJob);
        setJobSelected(job);
        setOpenDeletePlanModal();
    };

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                objective_month_item_id: selectedMonthItemId,
                plan_id: Number(id),
                request_id: jobSelected?.id,
                kpi_id: jobSelected?.kpi_data?.kpi_id?.id,
            },
        };

        const callback = () => {
            setOpenDeletePlanModal();
            handleGetDataTreeList();
        };
        dispatch(deleteJobsAction({ params, callback }));
    };

    return (
        <>
            <CommonDialog
                open={openDeletePlanModal}
                onClose={setOpenDeletePlanModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeletePlan,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeletePlanModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có muốn xóa công việc này không?
                    </Typography>
                </Box>
            </CommonDialog>

            <Box className='main-left rounded' ref={mainLeftRef}>
                <Box style={{ marginBottom: 12 }}>
                    <InputSearchOutline
                        value={searchText}
                        setValue={setSearchText}
                        handleSearch={() => { handleGetDataTreeList(searchText) }}
                        placeholder='Chi tiết kế hoạch/Mục tiêu/Công việc'
                    />
                </Box>

                <Box
                    className='list-item'
                    style={{
                        height: `${listItemHeight - 50}px`,
                        maxHeight: `${listItemHeight - 50}px`,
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
                                <span
                                    style={{
                                        display: '-webkit-box',
                                        WebkitLineClamp: 3,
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
                            </Typography>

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
                                        <Box
                                            key={child.id}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) =>
                                                onDropToMonth && onDropToMonth(e, child.id)
                                            }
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
                                                <span
                                                    style={{
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 3,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        wordBreak: 'break-word',
                                                        width: '100%',
                                                    }}
                                                    title={child.name}
                                                >
                                                    {child.name}
                                                </span>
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
                                                    >
                                                        <Box
                                                            onClick={() => getDetailWork(job)}
                                                            onTouchEnd={(e) => {
                                                                // Ensure tap on touch devices (iPad) triggers detail
                                                                e.stopPropagation();
                                                                getDetailWork(job);
                                                            }}
                                                            style={{
                                                                position: 'relative',
                                                                display: 'flex',
                                                                gap: '12px',
                                                                alignItems: 'start',
                                                                flex: '1'
                                                            }}
                                                        >
                                                            <img
                                                                src={getIconByType(job?.type)}
                                                                alt={job?.type || '#'}
                                                            />
                                                            <Typography className='grand-child-title'>
                                                                <span className='txt-code'>
                                                                    {job?.name}
                                                                </span>
                                                                <span className='dot'></span>
                                                                <span className='name-request'
                                                                    title={job?.name_request}
                                                                >
                                                                    {job?.name_request}
                                                                </span>
                                                            </Typography>
                                                        </Box>
                                                        {!isReadOnly && (
                                                            <img
                                                                className='trash-icon'
                                                                src={icons.trashBinMini}
                                                                alt='Xóa'
                                                                onClick={() => {
                                                                    onDeleteJob(job);
                                                                }}
                                                                disabled={isReadOnly}
                                                            />
                                                        )}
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
        </>
    );
}
