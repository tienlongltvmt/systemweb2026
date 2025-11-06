import React, { useEffect, useRef, useState } from "react";
import { ChevronRight, ChevronDown, Search, Minus } from "lucide-react";
import "./index.scss";
import { Box } from '@material-ui/core';

const sampleData = [
  {
    id: "1",
    title: "Quản lý Hoạt động CNTT TD",
    expanded: false,
    tasks: [{ id: "t0", name: "Xã Phạm Kha", startDay: 10, endDay: 19 }],
    children: [
      {
        id: "1-1",
        title: "Gọi vốn hệ sinh thái SUPPER APP EWH",
        expanded: false,
        tasks: [{ id: "t1", name: "Nguyễn Văn A", startDay: 2, endDay: 19 }],
        children: [
          {
            id: "1-1-1",
            title: "HS.25.10.20.005",
            tasks: [{ id: "t2", name: "", startDay: 1, endDay: 4 }],
          },
          {
            id: "1-1-2",
            title: "HS.25.10.20.003",
            tasks: [{ id: "t3", name: "Nguyễn Văn A", startDay: 5, endDay: 8 }],
          },
          {
            id: "1-1-3",
            title: "HS.25.10.20.004",
            tasks: [
              { id: "t4", name: "Nguyễn Văn A", startDay: 10, endDay: 18 },
              { id: "t5", name: "Nguyễn Văn A", startDay: 18, endDay: 22 },
            ],
          },
        ],
      },
      { id: "1-2", title: "Đảm bảo vận hành hệ thống CNTT" },
      { id: "1-3", title: "Hỗ sợ môi thầu SUPPER APP" },
      { id: "1-4", title: "Đảm báo đạt 10 ý Doanh số" },
    ],
  },
  { id: "2", title: "Quản lý Triển khai CNTT" },
  { id: "3", title: "Quản lý Vận hành CNTT" },
  { id: "4", title: "Quản lý Ngoại lệ CNTT" },
];

const GanttChart = () => {
    const [treeData, setTreeData] = useState(sampleData);
    const [listItemHeight, setListItemHeight] = useState(400);
    const mainLeftRef = useRef(null);

    useEffect(() => {
        const calculateListItemHeight = () => {
            if (mainLeftRef.current) {
                const mainLeftHeight = mainLeftRef.current.offsetHeight;
                const searchHeight = 60; // Chiều cao search box
                const padding = 36; // Padding top + bottom của main-left
                const calculatedHeight = mainLeftHeight - searchHeight - padding;
                setListItemHeight(Math.max(200, calculatedHeight)); // Min height 200px
            }
        };

        calculateListItemHeight();

        window.addEventListener('resize', calculateListItemHeight);

        return () => {
            window.removeEventListener('resize', calculateListItemHeight);
        };
    }, []);
  
  const days = Array.from({ length: 23 }, (_, i) => i + 1);

  const toggleNode = (id) => {
    const update = (nodes) =>
      nodes.map((n) =>
        n.id === id
          ? { ...n, expanded: !n.expanded }
          : n.children
          ? { ...n, children: update(n.children) }
          : n
      );
    setTreeData(update(treeData));
  };

  const flatten = (nodes = treeData, level = 0) => {
    let res = [];
    nodes.forEach((n) => {
      res.push({ ...n, level });
      if (n.expanded && n.children) res.push(...flatten(n.children, level + 1));
    });
    return res;
  };
  const nodes = flatten();

  return (
    <div className="gantt-wrapper">
      {/* Sidebar */}
      <div className="sidebar" ref={mainLeftRef}>
        <div className="sidebar-header">
          <div className="header-label">
            Chi tiết kế hoạch / Mục tiêu / Công việc
          </div>
          <div className="search-box">
            <Search className="icon" />
            <input type="text" placeholder="Từ khoá tìm kiếm" />
          </div>
        </div>

        {/* <div className="sidebar-list"> */}
        <Box
            className='list-item'
            // style={{
            //     height: `${listItemHeight - 50}px`,
            //     maxHeight: `${listItemHeight - 50}px`,
            //     overflowY: 'auto',
            // }}
        >
          {nodes.map((node) => {
            const hasChild = node.children && node.children.length > 0;
            return (
              <div
                key={node.id}
                className="tree-node"
                style={{ paddingLeft: `${node.level * 20 + 12}px` }}
                onClick={() => hasChild && toggleNode(node.id)}
              >
                <div className="icon-btn">
                  {hasChild ? (
                    node.expanded ? (
                      <ChevronDown className="icon" />
                    ) : (
                      <ChevronRight className="icon" />
                    )
                  ) : (
                    <Minus className="icon muted" />
                  )}
                </div>
                <span className="node-text">{node.title}</span>
              </div>
            );
          })}
          
        </Box>
        {/* </div> */}

      </div>

      {/* Chart */}
      <div className="chart">
        <div className="chart-header">
          <div className="chart-header-top">
            <h2>Tháng 9, 2025</h2>
            <div className="view-mode">
              <span>Hiển thị:</span> <strong>Tuần</strong>
            </div>
          </div>

          <div className="timeline">
            {days.map((d) => (
              <div key={d} className="timeline-day">
                {d.toString().padStart(2, "0")}
              </div>
            ))}
          </div>
        </div>

        <div className="chart-body">
          <div className="vertical-grid">
            {days.map((d) => (
              <div key={d} className="grid-line" />
            ))}
          </div>

          <div className="gantt-rows">
            {nodes.map((node) => (
              <div key={node.id} className="gantt-row">
                {node.tasks?.map((task, i) => (
                  <div
                    key={i}
                    className="task-bar"
                    style={{
                      left: `${((task.startDay - 1) / 23) * 100}%`,
                      width: `${((task.endDay - task.startDay + 1) / 23) * 100}%`,
                    }}
                  >
                    {task.name && <span>{task.name}</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
