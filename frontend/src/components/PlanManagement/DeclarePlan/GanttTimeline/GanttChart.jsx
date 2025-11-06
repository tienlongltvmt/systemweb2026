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
    children: [
      {
        id: "cntt-td",
        title: "Quản lý Hoạt động CNTT TD",
        type: "group",
        isExpanded: true,
        task: {
          id: "task-cntt-main",
          title: "Quản lý Hoạt động CNTT TD",
          startDate: new Date(2025, 8, 1),
          endDate: new Date(2025, 8, 30),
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
              startDate: new Date(2025, 8, 1),
              endDate: new Date(2025, 8, 16),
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
                  startDate: new Date(2025, 8, 2),
                  endDate: new Date(2025, 8, 10),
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
                      startDate: new Date(2025, 8, 2),
                      endDate: new Date(2025, 8, 7),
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
                      startDate: new Date(2025, 8, 5),
                      endDate: new Date(2025, 8, 10),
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
                  startDate: new Date(2025, 8, 10),
                  endDate: new Date(2025, 8, 16),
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
                      startDate: new Date(2025, 8, 10),
                      endDate: new Date(2025, 8, 16),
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
              startDate: new Date(2025, 8, 11),
              endDate: new Date(2025, 8, 13),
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
              startDate: new Date(2025, 8, 18),
              endDate: new Date(2025, 8, 20),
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
              startDate: new Date(2025, 8, 20),
              endDate: new Date(2025, 8, 22),
              assignee: "",
            },
          },
        ],
      },
      {
        id: "trien-khai",
        title: "Quản lý Triển khai CNTT",
        type: "group",
        isExpanded: false,
        children: [],
      },
      {
        id: "van-hanh",
        title: "Quản lý Vận hành CNTT",
        type: "group",
        isExpanded: false,
        children: [],
      },
      {
        id: "ngoai-le",
        title: "Quản lý Ngoại lệ CNTT",
        type: "group",
        isExpanded: false,
        children: [],
      },
    ],
  },
];


 const GanttChart = ({ initialData }) => {
  const [tree, setTree] = useState(sampleGanttData);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentView, setCurrentView] = useState("day"); // "day" | "week"
  const [currentMonth] = useState(9); // September
  const [currentYear] = useState(2025);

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
        month={currentMonth}
        year={currentYear}
        onViewChange={setCurrentView}
        currentView={currentView}
      />
    </div>
  );
};

export default GanttChart
