import React, { useState } from 'react';
import { GanttSidebar } from './GanttSidebar';
import { GanttTimeline } from './GanttTimeline';
import './index.scss';
import { Box } from '@material-ui/core';

// Mock data for preview
const PREVIEW_DATA = [
    {
        id: 'mt1',
        title: 'MT.2025.00.01. Mục tiêu 1',
        type: 'group',
        isExpanded: true,
        level: 1,
        task: {
            id: 'task-mt1',
            title: 'MT.2025.00.01. Mục tiêu 1',
            startDate: '2025-09-20',
            endDate: '2025-10-15',
            assignee: 'MT.2025.00.01. Mục tiêu 1',
        },
        children: [
            {
                id: 'gv1',
                title: 'GV.25.001582 - Giao việc Test',
                type: 'task',
                level: 2,
                task: {
                    id: 'task-gv1',
                    title: 'GV.25.001582 - Giao việc Test',
                    startDate: '2025-09-25',
                    endDate: '2025-10-10',
                    assignee: 'GV.25.001582 - Giao việc Test',
                },
            },
            {
                id: 'gv2',
                title: 'GV.25.001646 - Giang test',
                type: 'task',
                level: 2,
                task: {
                    id: 'task-gv2',
                    title: 'GV.25.001646 - Giang test',
                    startDate: '2025-10-05',
                    endDate: '2025-10-20',
                    assignee: 'GV.25.001646 - Giang test',
                },
            }
        ]
    },
    {
        id: 'mt2',
        title: 'MT.2025.00.02. Mục tiêu 2',
        type: 'group',
        isExpanded: true,
        level: 1,
        task: {
            id: 'task-mt2',
            title: 'MT.2025.00.02. Mục tiêu 2',
            startDate: '2025-10-01',
            endDate: '2025-11-30',
            assignee: 'MT.2025.00.02. Mục tiêu 2',
        },
        children: [
            {
                id: 'hs1',
                title: 'HS.25.022279 - hs_002',
                type: 'task',
                level: 2,
                task: {
                    id: 'task-hs1',
                    title: 'HS.25.022279 - hs_002',
                    startDate: '2025-10-15',
                    endDate: '2025-11-15',
                    assignee: 'HS.25.022279 - hs_002',
                },
            }
        ]
    },
    {
        id: 'mt3',
        title: 'MT.2025.00.03. Mục tiêu 3',
        type: 'task',
        isExpanded: false,
        level: 1,
        task: {
            id: 'task-mt3',
            title: 'MT.2025.00.03. Mục tiêu 3',
            startDate: '2025-11-01',
            endDate: '2025-12-05',
            assignee: 'MT.2025.00.03. Mục tiêu 3',
        }
    }
];

const GanttPreview = () => {
    const [tree, setTree] = useState(PREVIEW_DATA);
    const [searchTerm, setSearchTerm] = useState('');

    const toggleNode = (nodeId) => {
        const toggleNodeRecursive = (nodes) => {
            return nodes.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, isExpanded: !node.isExpanded };
                }
                if (node.children) {
                    return {
                        ...node,
                        children: toggleNodeRecursive(node.children),
                    };
                }
                return node;
            });
        };

        setTree(toggleNodeRecursive(tree));
    };

    return (
        <Box className='wrap-rounded rounded' style={{ height: '100%', padding: '12px', background: '#f6f6f6' }}>
            <Box className='gantt-container' style={{ height: '100%' }}>
                <GanttSidebar
                    tree={tree}
                    onToggleNode={toggleNode}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                />

                <GanttTimeline
                    tree={tree}
                    startDate='2025-09-19' 
                    endDate='2025-12-11'
                />
            </Box>
        </Box>
    );
};

export default GanttPreview;

