import React, { useState } from 'react';
import { Tabs, Tab, Box, useMediaQuery, useTheme, Button } from '@mui/material';

import ContentCard from '../../../../newCommon/ContentCard';
import { VARIANT_TYPE, SIZE } from '../../../../newCommon/ContentCard/constant';

const tabs = [
    { id: 'thong-bao', label: 'Thông báo' },
    { id: 'su-kien', label: 'Sự kiện' },
    { id: 'tu-tuong', label: 'Tư tưởng - Văn hóa' },
];

const newsData = {
    'thong-bao': [
        {
            avatar: 'https://picsum.photos/seed/vid4/600/340',
            name: 'Cán bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá, án bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá',
            summary:
                'Giữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững, iữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững...',
            author: {
                avata: '',
                name: 'LanNTD',
            },
            views: 123,
            comments: 126,
            likes: 12,
        },
        {
            avatar: 'https://picsum.photos/seed/vid4/600/340',
            name: 'Cán bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá, án bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá',
            summary:
                'Giữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững, iữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững...',
            author: {
                avata: '',
                name: 'LanNTD',
            },
            views: 123,
            comments: 126,
            likes: 12,
        },
        {
            avatar: 'https://picsum.photos/seed/vid4/600/340',
            name: 'Cán bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá, án bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá',
            summary:
                'Giữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững, iữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững...',
            author: {
                avata: '',
                name: 'LanNTD',
            },
            views: 123,
            comments: 126,
            likes: 12,
        },
        {
            avatar: 'https://picsum.photos/seed/vid4/600/340',
            name: 'Cán bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá, án bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá',
            summary:
                'Giữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững, iữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững...',
            author: {
                avata: '',
                name: 'LanNTD',
            },
            views: 123,
            comments: 126,
            likes: 12,
        },
        {
            avatar: 'https://picsum.photos/seed/vid4/600/340',
            name: 'Cán bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá, án bộ nhân viên kinh doanh Miền Trung – Sẵn sàng bứt phá',
            summary:
                'Giữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững, iữa làn sóng tìm kiếm tài sản đầu tư an toàn và bền vững...',
            author: {
                avata: '',
                name: 'LanNTD',
            },
            views: 123,
            comments: 126,
            likes: 12,
        },
    ],
    'su-kien': [
        {
            avatar: 'https://via.placeholder.com/300x200',
            name: 'Kick-off Văn hóa Eurowindow 2024',
            summary: 'Chiều ngày 26/09/2024, lễ Kick-off Văn hóa Eurowindow 2024...',
            author: {
                avata: '',
                name: 'HaDN',
            },
            views: 145,
            comments: 78,
            likes: 23,
        },
    ],
    'tu-tuong': [
        {
            avatar: 'https://via.placeholder.com/300x200',
            name: 'Hành trình Tôi tốt hơn mỗi ngày',
            summary: 'Những hành động đẹp, việc làm tốt lan tỏa nguồn năng lượng tích cực...',
            author: {
                avata: '',
                name: 'Admin',
            },
            views: 132,
            comments: 45,
            likes: 19,
        },
    ],
};

export default function TabSection() {
    const [activeTabId, setActiveTabId] = useState('thong-bao');
    const [visibleCount, setVisibleCount] = useState(3);

    const theme = useTheme();
    const isTabletOrMobile = useMediaQuery(theme.breakpoints.down('md'));

    const handleTabClick = (tabId) => {
        setActiveTabId(tabId);
        setVisibleCount(3); // Reset khi đổi tab
    };

    const currentArticles = newsData[activeTabId] || [];
    const visibleArticles = currentArticles.slice(0, visibleCount);
    const hasMore = visibleCount < currentArticles.length;

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: 840,
                mx: 'auto', // margin left & right auto căn giữa
                px: 2, // padding ngang 16px (2 * 8px)
                pb: 4,
            }}
        >
            {/* Tabs */}
            <Tabs
                value={activeTabId}
                onChange={(e, newValue) => handleTabClick(newValue)}
                variant={isTabletOrMobile ? 'scrollable' : 'standard'}
                scrollButtons={isTabletOrMobile ? 'auto' : false}
                allowScrollButtonsMobile
                textColor='primary'
                indicatorColor='primary'
                sx={{ mb: 2 }}
            >
                {tabs.map((tab) => (
                    <Tab key={tab.id} label={tab.label} value={tab.id} />
                ))}
            </Tabs>

            {/* Danh sách bài viết */}
            <Box>
                {visibleArticles.map((item, index) => (
                    <Box key={index} mt={2} sx={{ overflow: 'hidden' }}>
                        <ContentCard
                            variant={VARIANT_TYPE.HORIZONTAL}
                            data={item}
                            size={SIZE.SECTION}
                            isDisplaySummary={true}
                        />
                    </Box>
                ))}

                {/* Load more */}
                <Box textAlign='center' mt={3}>
                    <Button variant='outlined' onClick={() => setVisibleCount((prev) => prev + 3)}>
                        Xem thêm
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}
