import React, { useState } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';

import { icons } from '@assets/index';
import getIconByType from '@helpers/DisplayIconByType';

import InputSearchOutline from '@commons/InputSearchOutline';

export default function Mainleft(props) {
    const { dataTree, onDropToMonth } = props;
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [expandedMonthItems, setExpandedMonthItems] = useState([]);

    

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
            <Box style={{marginBottom: 12}}>
                <InputSearchOutline
                    value={''}
                    setValue={''}
                    placeholder='Chi tiết kế hoạch/Mục tiêu/Công việc'
                />
            </Box>

            <Box className='list-item'>
                {
                    dataTree?.map((item, index) => {
                        return (
                            <Box className='parent-item'>
                                <Typography className='title flex-title'>
                                    {expandedCategories.includes(item.id) ? (
                                        <img src={icons?.ArrowDownBlack} className='arrow-icon' alt="arrow down" key={item.id} onClick={() => toggleCategory(item)}/>
                                    ) : (
                                        <img src={icons?.altArrowRight} className='arrow-icon' alt="arrow right" key={item.id} onClick={() => toggleCategory(item)}/>
                                    )}
                                    {item.name}
                                </Typography>

                                { /* Sub Items LV2 */
                                    <Collapse in={expandedCategories.includes(item.id)} className='child-list'>
                                        {
                                            item?.month_items?.map((child, index) => {
                                                const requests = Array.isArray(child?.requests) ? child.requests : [];
                                                const isOpen = expandedMonthItems.includes(child.id);
                                                return (
                                                    <Box
                                                        key={child.id}
                                                        onDragOver={(e) => e.preventDefault()}
                                                        onDrop={(e) => onDropToMonth && onDropToMonth(e, child.id)}
                                                    >
                                                        <Typography
                                                            className='child-item flex-title'
                                                        >
                                                            {isOpen ? (
                                                                <img src={icons?.ArrowDownBlack} className='arrow-icon' alt="arrow down" onClick={() => toggleMonthItem(child)}/>
                                                            ) : (
                                                                <img src={icons?.altArrowRight} className='arrow-icon' alt="arrow right" onClick={() => toggleMonthItem(child)}/>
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
                                                                            JSON.stringify({ source: 'month', request: job, monthId: child.id })
                                                                        );
                                                                    }}
                                                                >
                                                                    <img src={getIconByType(job?.type)} alt={job?.type || '#'} />
                                                                    <Typography className='grand-child-title'>
                                                                        <span className='txt-code'>{job?.code}</span>
                                                                        <span className='dot'></span>
                                                                        <span>{job?.name_request}</span>
                                                                    </Typography>
                                                                </Box>
                                                            ))}
                                                        </Collapse>
                                                    </Box>
                                                );
                                            })
                                        }
                                    </Collapse>
                                }
                            </Box>
                        );
                    })
                }
            </Box>
        </Box>
    );
}
