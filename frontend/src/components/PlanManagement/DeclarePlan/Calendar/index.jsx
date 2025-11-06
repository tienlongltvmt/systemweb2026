import React from 'react';
import { groups } from './data';
import MainLayout from '@commons/MainLayout';
import { Box } from '@material-ui/core';
import SidebarTree from './SidebarTree';
import TimelineGrid from './TimelineGrid';

function TimelineContainer() {
    return (
        <MainLayout showFooter={true}>
            <Box
                display='flex'
                height='640px'
                border='1px solid #c8def5'
                borderRadius={6}
                overflow='hidden'
            >
                <Box
                    width={360}
                    style={{ borderRight: '1px solid #eef3f8', background: '#fff' }}
                    overflow='auto'
                >
                    <SidebarTree data={groups} />
                </Box>

                <Box flex={1} style={{ background: '#f8f9fa', overflow: 'auto' }}>
                    <div style={{ padding: 12 }}>
                        <TimelineGrid groups={groups} />
                    </div>
                </Box>
            </Box>
        </MainLayout>
    );
}

export default TimelineContainer;
