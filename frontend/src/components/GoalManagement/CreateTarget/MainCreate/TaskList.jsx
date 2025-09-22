import React, { useState } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import './index.scss';

const TaskList = ({ onSubItemClick, dataSrc }) => {
    const [expandedCategories, setExpandedCategories] = useState([]);
    const [activeSubItem, setActiveSubItem] = useState(null);

    const toggleCategory = (categoryId) => {
        setExpandedCategories((prev) =>
            prev.includes(categoryId)
                ? prev.filter((id) => id !== categoryId)
                : [...prev, categoryId]
        );
    };

    const handleSubItemClick = (subItemId, subItemData) => {
        console.log('click click khanh ne');

        setActiveSubItem(activeSubItem === subItemId ? null : subItemId);
        onSubItemClick?.(subItemId, subItemData);
    };

    return (
        <Box className='task-list-container'>
            {dataSrc?.length > 0 &&
                dataSrc?.map((category) => (
                    <Box key={category.id}>
                        {/* Category Header */}
                        <Box className='category-item' onClick={() => toggleCategory(category.id)}>
                            <Typography className='category-title'>{category.name}</Typography>
                            <Typography
                                className={`expand-icon ${
                                    expandedCategories.includes(category.id) ? 'expanded' : ''
                                }`}
                            >
                                {expandedCategories.includes(category.id) ? (
                                    <img src={icons?.ArrowDownBlack} alt='arrow down' />
                                ) : (
                                    <img src={icons?.altArrowRight} alt='arrow right' />
                                )}
                            </Typography>
                        </Box>

                        {
                            /* Sub Items */
                            category?.children?.length > 0 && (
                                <Collapse
                                    className='collapse-item'
                                    in={expandedCategories.includes(category.id)}
                                >
                                    {category.children.map((subItem) => (
                                        <Box
                                            key={subItem.id}
                                            className={`sub-item ${
                                                activeSubItem === subItem.id ? 'active' : ''
                                            }`}
                                            onClick={() => handleSubItemClick(subItem.id, subItem)}
                                        >
                                            <Typography className='sub-item-title'>
                                                {subItem.name}
                                            </Typography>
                                        </Box>
                                    ))}
                                </Collapse>
                            )
                        }
                    </Box>
                ))}
        </Box>
    );
};

export default TaskList;
