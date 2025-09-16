import React, { useState } from 'react';
import { Box, Typography, Collapse } from '@material-ui/core';
import { icons } from '@assets/index';
import './index.scss';

const TaskList = ({ onSubItemClick }) => {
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
        setActiveSubItem(activeSubItem === subItemId ? null : subItemId);
        // Gọi callback để truyền dữ liệu lên component cha
        onSubItemClick?.(subItemId, subItemData);
    };

    const taskData = [
        {
            id: '01',
            title: '[01] Công nghệ thông tin',
            count: 120,
            children: [
                {
                    id: '01.01',
                    title: '[01.01] Quản lý Hoạt động CNTT TĐ',
                    count: 120,
                },
                { id: '01.02', title: '[01.02] Quản lý Triển khai CNTT', count: 0 },
                { id: '01.03', title: '[01.03] Quản lý Vận hành CNTT', count: 0 },
                { id: '01.04', title: '[01.04] Quản lý Ngoại lệ CNTT', count: 0 },
                { id: '01.05', title: '[01.05] Giao việc quản lý hoạt động CNTT TĐ', count: 0 },
                { id: '01.06', title: '[01.06] Giao việc Ứng dụng Non-SAP', count: 0 },
                { id: '01.07', title: '[01.07] Giao việc Hạ tầng CNTT', count: 0 },
                { id: '01.08', title: '[01.08] Giao việc ANBM', count: 0 },
                { id: '01.09', title: '[01.09] Giao việc Vận hành hỗ trợ thiết bị CNTT', count: 0 },
                {
                    id: '01.10',
                    title: '[01.10] Cài đặt Công nghệ thông tin cho CBNV Onboard',
                    count: 0,
                },
            ],
        },
        {
            id: '02',
            title: '[02] Chiến lược - Kế hoạch',
            count: 0,
            children: [
                
            ],
        },
        {
            id: '04',
            title: '[04] Nguồn vốn',
            count: 0,
            children: [
                { id: '04.01', title: '[04.01] Quản lý ngân sách', count: 0 },
                { id: '04.02', title: '[04.02] Đầu tư tài chính', count: 0 },
                { id: '04.03', title: '[04.03] Báo cáo tài chính', count: 0 },
            ],
        },
        {
            id: '05',
            title: '[02] Chiến lược - Kế hoạch',
            count: 0,
            children: [
                { id: '02.01', title: '[02.01] Lập kế hoạch chiến lược', count: 0 },
                { id: '02.02', title: '[02.02] Phân tích thị trường', count: 0 },
                { id: '02.03', title: '[02.03] Đánh giá hiệu quả', count: 0 },
            ],
        },
        {
            id: '06',
            title: '[04] Nguồn vốn',
            count: 0,
            children: [
                { id: '04.01', title: '[04.01] Quản lý ngân sách', count: 0 },
                { id: '04.02', title: '[04.02] Đầu tư tài chính', count: 0 },
                { id: '04.03', title: '[04.03] Báo cáo tài chính', count: 0 },
            ],
        },
        {
            id: '07',
            title: '[02] Chiến lược - Kế hoạch',
            count: 0,
            children: [
                { id: '02.01', title: '[02.01] Lập kế hoạch chiến lược', count: 0 },
                { id: '02.02', title: '[02.02] Phân tích thị trường', count: 0 },
                { id: '02.03', title: '[02.03] Đánh giá hiệu quả', count: 0 },
            ],
        },
        {
            id: '08',
            title: '[04] Nguồn vốn',
            count: 0,
            children: [
                { id: '04.01', title: '[04.01] Quản lý ngân sách', count: 0 },
                { id: '04.02', title: '[04.02] Đầu tư tài chính', count: 0 },
                { id: '04.03', title: '[04.03] Báo cáo tài chính', count: 0 },
            ],
        },
    ];

    return (
        <Box className='task-list-container'>
            {taskData.map((category) => (
                <Box key={category.id}>
                    {/* Category Header */}
                    <Box className='category-item' onClick={() => toggleCategory(category.id)}>
                        <Typography className='category-title'>{category.title}</Typography>
                        <Typography
                            className={`expand-icon ${
                                expandedCategories.includes(category.id) ? 'expanded' : ''
                            }`}
                        >
                            {expandedCategories.includes(category.id) ? (
                                <img src={icons?.ArrowDownBlack} alt="arrow down" />
                            ) : (
                                <img src={icons?.altArrowRight} alt="arrow right" />
                            )}
                        </Typography>
                    </Box>

                    {   /* Sub Items */
                        category?.children?.length > 0 && (
                            <Collapse className='collapse-item' in={expandedCategories.includes(category.id)}>
                                {category.children.map((subItem) => (
                                    <Box
                                        key={subItem.id}
                                        className={`sub-item ${activeSubItem === subItem.id ? 'active' : ''}`}
                                        onClick={() => handleSubItemClick(subItem.id, subItem)}
                                    >
                                        <Typography className='sub-item-title'>
                                            {subItem.title}
                                        </Typography>
                                        <Typography className='sub-item-number'>
                                            {subItem.count}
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
