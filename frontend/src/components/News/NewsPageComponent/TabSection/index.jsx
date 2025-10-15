import React, { useEffect, useState } from 'react';
import { Tabs, Tab, Box, useMediaQuery, useTheme } from '@mui/material';
import { getUserInfoAruze } from '@commons/storage';
import Button from '@newCommon/Button';
import { commonApi } from '@services/apis/common';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';

export default function TabSection({ tabInfo = [] }) {
    const userInfo = getUserInfoAruze();
    const { isTablet } = useGetWindowSize();

    const [activeTabId, setActiveTabId] = useState(tabInfo[0]?.id || 1);

    const [listDataSection, setListDataSection] = useState([]);
    const [totalRecord, setTotal] = useState(0);
    const [page, setPage] = useState(1);

    const theme = useTheme();
    const isTabletOrMobile = useMediaQuery(theme.breakpoints.down('md'));

    const configNormalSz = {
        componentSz: {
            // width: '840px',
            width: '100%',
            height: '160px',
        },
        imageSz: {
            width: '240px',
            height: '160px',
        },
        titleSz: '18px',
        summarySz: '14px',
        gap: '24px',
    };

    const configNormalTablet = {
        componentSz: {
            width: '648px',
            height: '145px',
        },
        imageSz: {
            width: '200px',
            height: '145px',
        },
        titleSz: '18px',
        summarySz: '14px',
        gap: '20px',
    };

    useEffect(() => {
        if (tabInfo?.length > 0) fetSectionList(page, false);
    }, [tabInfo]);

    const fetSectionList = async (newPage, isLoadMore, tabId = activeTabId) => {
        const payload_getSectionData = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 10,
                    page: newPage,
                    filter_conditions: {
                        kind_of_news_id: tabId,
                    },
                },
            },
            key: 'insider.news',
            method: 'get_news_list_data',
        };
        try {
            const response = await commonApi(payload_getSectionData);
            const result = response?.data?.result;

            if (result?.RESULT === 'SUCCESS' && result?.STATUS_CODE === '00') {
                const { records, total_record } = result?.DATA;
                if (total_record) setTotal(total_record);
                if (isLoadMore) {
                    setListDataSection((prev) => [...prev, ...records]);
                } else {
                    setListDataSection(records);
                }
            }
        } catch (err) {
            throw new Error(err);
        }
    };

    const handleTabClick = (tabId) => {
        setActiveTabId(tabId);
        setPage(1);
        fetSectionList(1, false, tabId);
    };

    const handleClickLoadMore = () => {
        setPage(page + 1);
        fetSectionList(page + 1, true);
    };
    const isScrollable = tabInfo.length > 3 || isTabletOrMobile;

    return (
        <Box
            sx={{
                width: '100%',
                maxWidth: '100%',
                mx: 'auto',
                pb: 4,
            }}
        >
            <Tabs
                value={activeTabId}
                onChange={(e, newValue) => handleTabClick(newValue)}
                variant={isScrollable ? 'scrollable' : 'standard'}
                scrollButtons={isScrollable ? 'auto' : false}
                allowScrollButtonsMobile
                textColor='primary'
                indicatorColor='primary'
                sx={{ mb: 2 }}
            >
                {tabInfo.map((tab) => (
                    <Tab
                        key={tab.id}
                        label={tab.name}
                        value={tab.id}
                        sx={{
                            flex: tabInfo.length > 3 ? '0 0 auto' : '1 1 auto',
                        }}
                    />
                ))}
            </Tabs>

            <Box>
                {listDataSection.map((item, index) => (
                    <Box key={index} sx={{ overflow: 'hidden', marginTop: '20px' }}>
                        <ContentCardHorizontal
                            data={item}
                            isDisplaySummary={true}
                            componentConfig={isTablet ? configNormalTablet : configNormalSz}
                        />
                    </Box>
                ))}

                {listDataSection.length > 0 && listDataSection.length < totalRecord && (
                    <Box textAlign='center' mt={3}>
                        <Button
                            style={{ backgroundColor: '#005FAF', borderRadius: 50 }}
                            onClick={handleClickLoadMore}
                        >
                            Xem tiếp
                        </Button>
                    </Box>
                )}
            </Box>
        </Box>
    );
}
