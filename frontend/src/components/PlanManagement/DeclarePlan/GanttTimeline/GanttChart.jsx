import React, { useState } from "react";
import { GanttSidebar } from "./GanttSidebar";
import { GanttTimeline } from "./GanttTimeline";
import "./index.scss";

export const sampleGanttData = [
  {
    id: "root",
    title: "Chi tiết kế hoạch/Mục tiêu/Công việc",
    type: "group",
    isExpanded: true,
    task: {
      id: "root-task",
      title: "root",
      startDate: "2025-09-24",
      endDate: "2025-11-27",
      assignee: "",
    },
    children: [
      {
        id: "cntt-td",
        title: "Quản lý Hoạt động CNTT TD",
        type: "group",
        isExpanded: true,
        task: {
            id: "task-cntt-main",
            title: "Quản lý Hoạt động CNTT TD",
            startDate: "2025-09-28",
            endDate: "2025-11-29",
            assignee: "",
        },
        children: [
          {
            id: "golive",
            title: "Golive hệ sinh thái SUPPER APP EWH",
            type: "group",
            isExpanded: true,
            task: {
                id: "task-golive",
                title: "Golive hệ sinh thái SUPPER APP EWH",
                startDate: "2025-09-29",
                endDate: "2025-10-30",
                assignee: "",
            },
            children: [
              {
                id: "phase-1",
                title: "Giai đoạn 1 - Chuẩn bị",
                type: "group",
                isExpanded: true,
                task: {
                  id: "task-phase-1",
                  title: "Giai đoạn 1 - Chuẩn bị",
                  startDate: "2025-10-02",
                  endDate: "2025-10-10",
                  assignee: "",
                },
                children: [
                  {
                    id: "hs-005",
                    title: "HS.25.10.20.005 • Triển khai giai đoạn 1 của dự án",
                    type: "task",
                    task: {
                      id: "task-005",
                      title: "HS.25.10.20.005",
                      startDate: "2025-10-12",
                      endDate: "2025-10-22",
                      assignee: "Nguyễn Văn A",
                    },
                  },
                  {
                    id: "hs-003",
                    title: "HS.25.10.20.003 • Hồ sơ mở thầu Supper APP",
                    type: "task",
                    task: {
                      id: "task-003",
                      title: "HS.25.10.20.003",
                      startDate: "2025-10-05",
                      endDate: "2025-10-10",
                      assignee: "Nguyễn Văn A",
                    },
                  },
                ],
              },
              {
                id: "phase-2",
                title: "Giai đoạn 2 - Thực hiện",
                type: "group",
                isExpanded: true,
                task: {
                  id: "task-phase-2",
                  title: "Giai đoạn 2 - Thực hiện",
                  startDate: "2025-10-01",
                  endDate: "2025-10-16",
                  assignee: "",
                },
                children: [
                  {
                    id: "hs-004",
                    title: "HS.25.10.20.004 • Phỏng vấn các vị trí còn thiếu...",
                    type: "task",
                    task: {
                      id: "task-004",
                      title: "HS.25.10.20.004",
                      startDate: "2025-10-10",
                      endDate: "2025-10-16",
                      assignee: "Nguyễn Văn A",
                      color: "light",
                    },
                  },
                ],
              },
            ],
          },
          {
            id: "dam-bao-van-hanh",
            title: "Đảm bảo vận hành hệ thống CNNT",
            type: "task",
            task: {
              id: "task-van-hanh",
              title: "Đảm bảo vận hành",
              startDate: "2025-10-17",
              endDate: "2025-10-23",
              assignee: "Nguy...",
              color: "light",
            },
          },
          {
            id: "ho-so-mo-thau",
            title: "Hồ sơ mở thầu SUPPER APP",
            type: "task",
            task: {
              id: "task-mo-thau",
              title: "Hồ sơ mở thầu",
              startDate: "2025-10-18",
              endDate: "2025-10-23",
              assignee: "Nguyễn Văn A",
            },
          },
          {
            id: "doanh-so",
            title: "Đảm bảo đạt 10 tỷ Doanh số",
            type: "task",
            task: {
              id: "task-doanh-so",
              title: "Đảm bảo doanh số",
              startDate: "2025-10-20",
              endDate: "2025-10-23",
              assignee: "",
            },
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
    <div className="gantt-container">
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
    </div>
  );
};

export default GanttChart
