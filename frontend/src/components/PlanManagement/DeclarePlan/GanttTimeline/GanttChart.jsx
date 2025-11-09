import React, { useState } from "react";
import { GanttSidebar } from "./GanttSidebar";
import { GanttTimeline } from "./GanttTimeline";
import "./index.scss";
import MainLayout from "@commons/MainLayout";
import { Box } from '@material-ui/core';

export const sampleGanttData = [
    {
        id: "root",
        title: "Chi tiết kế hoạch/Mục tiêu/Công việc Chi tiết kế hoạch/Mục tiêu/Công việc",
        type: "group",
        isExpanded: true,
        level: 1,
        task: {
            id: "root-task",
            title: "Root - Kế hoạch tổng thể",
            startDate: "2025-09-19",
            endDate: "2025-11-22",
            assignee: "",
        },
        children: [
            {
                id: "golive",
                title: "Triển khai hệ sinh thái SUPPER APP EWH Triển khai hệ sinh thái SUPPER APP EWH ",
                type: "group",
                isExpanded: true,
                level: 3,
                task: {
                    id: "task-golive",
                    title: "Triển khai hệ sinh thái SUPPER APP EWH",
                    startDate: "2025-09-20",
                    endDate: "2025-10-30",
                    assignee: "",
                },
                children: [
                    {
                        id: "phase-1",
                        title: "Giai đoạn 1 - Chuẩn bị",
                        type: "task",
                        isExpanded: true,
                        level: 4,
                        task: {
                            id: "task-phase-1",
                            title: "Giai đoạn 1 - Chuẩn bị",
                            startDate: "2025-09-20",
                            endDate: "2025-10-10",
                            assignee: "",
                        },
                        children: [
                            {
                                id: "task-005",
                                title: "HS.25.10.20.005 • Triển khai giai đoạn 1",
                                type: "task",
                                level: 4,
                                task: {
                                    id: "t-005",
                                    title: "Triển khai giai đoạn 1",
                                    startDate: "2025-09-20",
                                    endDate: "2025-10-22",
                                    assignee: "Nguyễn Văn A",
                                },
                            },
                            {
                                id: "task-003",
                                title: "HS.25.10.20.003 • Hồ sơ mở thầu Supper APP",
                                type: "task",
                                level: 4,
                                task: {
                                    id: "t-003",
                                    title: "Hồ sơ mở thầu Supper APP",
                                    startDate: "2025-09-20",
                                    endDate: "2025-10-10",
                                    assignee: "Nguyễn Văn B",
                                },
                            },
                        ],
                    },
                ],
            },
            {
                id: "van-hanh",
                title: "Đảm bảo vận hành hệ thống CNTT",
                type: "task",
                level: 3,
                task: {
                    id: "t-vanhanh",
                    title: "Đảm bảo vận hành",
                    startDate: "2025-09-20",
                    endDate: "2025-10-23",
                    assignee: "Trần Thị C",
                },
            },
        ],
    },

    {
        id: "root2",
        title: "Kế hoạch Marketing Q4/2025",
        type: "group",
        isExpanded: true,
        level: 1,
        task: {
            id: "root2-task",
            title: "Marketing Q4/2025",
            startDate: "2025-09-20",
            endDate: "2025-12-01",
            assignee: "",
        },
        children: [
            {
                id: "digital-campaign",
                title: "Chiến dịch Digital",
                type: "group",
                isExpanded: true,
                level: 2,
                task: {
                    id: "t-digital",
                    title: "Chiến dịch Digital",
                    startDate: "2025-09-20",
                    endDate: "2025-10-31",
                    assignee: "",
                },
                children: [
                    {
                        id: "social-ads",
                        title: "Quảng cáo mạng xã hội",
                        type: "task",
                        isExpanded: true,
                        level: 3,
                        task: {
                            id: "t-social",
                            title: "Quảng cáo mạng xã hội",
                            startDate: "2025-09-20",
                            endDate: "2025-10-15",
                            assignee: "",
                        },
                        children: [
                            {
                                id: "fb-ads",
                                title: "Chạy quảng cáo Facebook",
                                type: "task",
                                level: 4,
                                task: {
                                    id: "t-fb",
                                    title: "Facebook Ads",
                                    startDate: "2025-10-02",
                                    endDate: "2025-10-09",
                                    assignee: "Phạm Văn D",
                                },
                            },
                            {
                                id: "gg-ads",
                                title: "Chạy quảng cáo Google",
                                type: "task",
                                level: 4,
                                task: {
                                    id: "t-gg",
                                    title: "Google Ads",
                                    startDate: "2025-09-20",
                                    endDate: "2025-10-12",
                                    assignee: "Lê Thị E",
                                },
                            },
                        ],
                    },
                ],
            },
        ],
    },
];

const GanttChart = ({ initialData }) => {
    const [tree, setTree] = useState(sampleGanttData);
    const [searchTerm, setSearchTerm] = useState("");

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
        // <div style={{ width: '100%',height: '100%',}}>
        <MainLayout>
            <Box className='wrap-declare-chart'>
                <div style={{height: '100px', marginBottom: '24px'}}>
                    Lorem ipsum dolor sit amet consectetur adipisicing elit. Reprehenderit quibusdam quia nisi eos eum quaerat, sequi accusantium eligendi adipisci atque error autem velit saepe fugit, voluptas voluptates? Eum, assumenda at?
                </div>
                <Box className='wrap-rounded rounded'>
                    <Box className='gantt-container'>
                        <GanttSidebar
                            tree={tree}
                            onToggleNode={toggleNode}
                            searchTerm={searchTerm}
                            onSearchChange={setSearchTerm}
                        />

                        <GanttTimeline
                            tree={tree}
                        // startDate={"2025-08-25"} 
                        // endDate={"2025-12-11"} 
                        />
                    </Box>
                    <div>Footer</div>
                </Box>
            </Box>
        </MainLayout>
        // </div>
    );
};

export default GanttChart
