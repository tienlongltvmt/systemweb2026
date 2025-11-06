import React, { useMemo } from "react";
import "./index.scss";

export const GanttTimeline = ({
  tree,
  month,
  year,
  onViewChange,
  currentView,
}) => {
  // Tạo danh sách ngày trong tháng
  const days = useMemo(() => {
    const daysInMonth = new Date(year, month, 0).getDate();
    return Array.from({ length: daysInMonth }, (_, i) => {
      const date = new Date(year, month - 1, i + 1);
      return {
        day: i + 1,
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      };
    });
  }, [month, year]);

  // Flatten cây node (để hiển thị các hàng)
  const flattenTree = (nodes) => {
    return nodes.reduce((acc, node) => {
      acc.push(node);
      if (node.children && node.isExpanded !== false) {
        acc.push(...flattenTree(node.children));
      }
      return acc;
    }, []);
  };

  const flatNodes = useMemo(() => flattenTree(tree), [tree]);

  console.log('flatNodes, ', flatNodes);
  

  // Tính vị trí task theo ngày
  const getTaskPosition = (task) => {
    if (!task || !task.startDate || !task.endDate) return null;

    const startDay = task.startDate.getDate();
    const endDay = task.endDate.getDate();
    const left = (startDay - 1) * 40;
    const width = (endDay - startDay + 1) * 40;

    return { left, width };
  };

  const monthNames = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
  ];

  return (
    <div className="gantt-main">
      <div className="gantt-header">
        <div className="header-controls">
          <div className="month-title">
            {monthNames[month - 1]}, {year}
          </div>
          <div className="controls-right">
            <button
              className={currentView === "day" ? "active" : ""}
              onClick={() => onViewChange("day")}
            >
              Hiển thị theo ngày
            </button>
            <button
              className={currentView === "week" ? "active" : ""}
              onClick={() => onViewChange("week")}
            >
              Theo tuần
            </button>
          </div>
        </div>

        {/* Header cột ngày */}
        <div className="timeline-header">
          {days.map((day) => (
            <div
              key={day.day}
              className={`day-cell ${day.isWeekend ? "weekend" : ""}`}
            >
              {String(day.day).padStart(2, "0")}
            </div>
          ))}
        </div>
      </div>

      {/* Phần body hiển thị các hàng công việc */}
      <div className="gantt-body">
        {flatNodes.map((node) => {
          const position = getTaskPosition(node.task);
          const isHidden = node.children && node.children.length > 0;

          return (
            <div key={node.id} className={`gantt-row ${isHidden ? "" : ""}`}>
              {days.map((day) => (
                <div
                  key={day.day}
                  className={`day-cell ${day.isWeekend ? "weekend" : ""}`}
                />
              ))}

              {position && node.task && (
                <div
                  className={`task-bar ${node.task.color || ""}`}
                  style={{
                    left: `${position.left}px`,
                    width: `${position.width}px`,
                  }}
                >
                  <div className="task-name">
                    {node.task.assignee || ""}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
