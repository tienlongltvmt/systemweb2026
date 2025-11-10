import React, { useMemo, useRef, useEffect } from 'react';
import './index.scss';

// Mock data for preview
const MOCK_TREE_DATA = [
    {
        id: 1,
        level: 1,
        isExpanded: true,
        task: {
            startDate: '2025-09-20',
            endDate: '2025-10-15',
            assignee: 'MT.2025.00.01. Mục tiêu 1'
        },
        children: [
            {
                id: 2,
                level: 2,
                task: {
                    startDate: '2025-09-25',
                    endDate: '2025-10-10',
                    assignee: 'GV.25.001582 - Giao việc Test'
                }
            },
            {
                id: 3,
                level: 2,
                task: {
                    startDate: '2025-10-05',
                    endDate: '2025-10-20',
                    assignee: 'GV.25.001646 - Giang test'
                }
            }
        ]
    },
    {
        id: 4,
        level: 1,
        isExpanded: true,
        task: {
            startDate: '2025-10-01',
            endDate: '2025-11-30',
            assignee: 'MT.2025.00.02. Mục tiêu 2'
        },
        children: [
            {
                id: 5,
                level: 2,
                task: {
                    startDate: '2025-10-15',
                    endDate: '2025-11-15',
                    assignee: 'HS.25.022279 - hs_002'
                }
            }
        ]
    },
    {
        id: 6,
        level: 1,
        task: {
            startDate: '2025-11-01',
            endDate: '2025-12-05',
            assignee: 'MT.2025.00.03. Mục tiêu 3'
        }
    }
];

export const GanttTimeline = ({
    tree = MOCK_TREE_DATA,
    startDate='2025-09-19', 
    endDate='2025-12-11',
}) => {
  const msPerDay = 1000 * 60 * 60 * 24;

  // --- Header luôn là ngày ---
  const normalizeDate = (d) => {
    if (!d) return null;
    if (d instanceof Date) return d;
    const [year, month, day] = d.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const start = normalizeDate(startDate);
  const end = normalizeDate(endDate);

  const days = useMemo(() => {
    if (!start || !end) return [];
    const totalDays = Math.ceil((end - start) / msPerDay) + 1;
    return Array.from({ length: totalDays }, (_, i) => {
      const date = new Date(start.getTime() + i * msPerDay);
      return {
        date,
        day: date.getDate(),
        month: date.getMonth() + 1,
        year: date.getFullYear(),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
      };
    });
  }, [start, end]);

  const headerRef = useRef(null);
  const bodyRef = useRef(null);

  // đồng bộ cuộn ngang
  useEffect(() => {
    const body = bodyRef.current;
    const header = headerRef.current;
    if (!body || !header) return;

    const handleScroll = () => {
      header.scrollLeft = body.scrollLeft;
    };

    body.addEventListener('scroll', handleScroll);
    return () => body.removeEventListener('scroll', handleScroll);
  }, []);


// --- Flatten cây (giữ lại level) ---
const flattenTree = (nodes, level = 1) =>
  nodes.reduce((acc, node) => {
    acc.push({ ...node, level }); // giữ lại cấp hiện tại
    if (node.children && node.isExpanded !== false) {
      acc.push(...flattenTree(node.children, level + 1)); // đệ quy tăng level
    }
    return acc;
  }, []);


  const flatNodes = useMemo(() => flattenTree(tree), [tree]);

  // --- Hàm chia task thành các chunk ---
  const getTaskChunks = (node) => {
    const {task , level} = node;
    if (!task || !task.startDate || !task.endDate) return [];
    const taskStart = new Date(task.startDate);
    const taskEnd = new Date(task.endDate);


    const timelineStart = new Date(startDate);
    const timelineEnd = new Date(endDate);
    const msPerDay = 1000 * 60 * 60 * 24;

    // Nếu task hoàn toàn nằm ngoài timeline => không vẽ
    if (taskEnd < timelineStart || taskStart > timelineEnd) return [];

    // --- 1) Tính tổng số ngày của task (toàn bài) để quyết định chia chunk ---
    // +1 để tính inclusive (vd: start 1 -> end 1 => 1 ngày)
    const taskTotalDays = Math.ceil((taskEnd - taskStart) / msPerDay) + 1;

    // Nếu <= 31 ngày => không chia (1 chunk)
    if (taskTotalDays <= 31) {
      // nhưng vẽ phần trong timeline (cắt theo timeline)
      const effectiveStart = taskStart < timelineStart ? timelineStart : taskStart;
      const effectiveEnd = taskEnd > timelineEnd ? timelineEnd : taskEnd;
      const left = Math.floor((effectiveStart - timelineStart) / msPerDay) * 40;
      const width = (Math.ceil((effectiveEnd - effectiveStart) / msPerDay) + 1) * 40;
      return [{ left, width, label: 'Toàn bộ' }];
    }

    // --- 2) Nếu >31, quyết định chunkSize theo rule của bạn ---
    const chunkSize = taskTotalDays % 7 <= 1 ? 7 : 30;

    // Chia từ taskStart -> taskEnd theo chunkSize, nhưng khi push chunk dùng phần nằm trong timeline
    const chunks = [];
    let chunkStart = new Date(taskStart);

    while (chunkStart <= taskEnd) {
      // chunkEnd (theo chunk size, inclusive)
      const chunkEndCandidate = new Date(chunkStart.getTime() + (chunkSize - 1) * msPerDay);
      const chunkEnd = chunkEndCandidate > taskEnd ? new Date(taskEnd) : chunkEndCandidate;

      // cắt theo timeline để vẽ
      const renderStart = chunkStart < timelineStart ? timelineStart : chunkStart;
      const renderEnd = chunkEnd > timelineEnd ? timelineEnd : chunkEnd;

      if (renderEnd >= renderStart) {
        const left = Math.floor((renderStart - timelineStart) / msPerDay) * 40;
        const width = (Math.ceil((renderEnd - renderStart) / msPerDay) + 1) * 40;
        const label =
          chunkSize === 7
            ? `Tuần ${Math.floor((chunkStart - taskStart) / (7 * msPerDay)) + 1}`
            : `Tháng ${chunkStart.getMonth() + 1}`;
        chunks.push({ left, width, label, origStart: chunkStart, origEnd: chunkEnd, level });
      }

      // next chunkStart = chunkStart + chunkSize days
      chunkStart = new Date(chunkStart.getTime() + chunkSize * msPerDay);
    }

    return chunks;
  };

  // --- Tạo header tháng ---
   const months = useMemo(() => {
  if (!start || !end) return [];
  const result = [];
  const msPerDay = 1000 * 60 * 60 * 24;

  // tháng đầu tiên: bắt đầu từ startDate, kết thúc cuối tháng đó hoặc endDate (nếu endDate sớm hơn)
  let currentStart = new Date(start);
  const firstMonthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0); // ngày cuối cùng tháng startDate
  let currentEnd = firstMonthEnd < end ? firstMonthEnd : end;

  // push tháng đầu tiên
  result.push({
    label: `Tháng ${String(currentStart.getMonth() + 1).padStart(2, '0')}, ${currentStart.getFullYear()}`,
    left: 0, // tháng đầu tiên bắt đầu ngay vị trí startDate
    width: ((currentEnd - currentStart) / msPerDay + 1) * 40,
  });

  // tháng tiếp theo
  currentStart = new Date(currentEnd.getFullYear(), currentEnd.getMonth() + 1, 1);

  while (currentStart <= end) {
    const nextMonthEnd = new Date(currentStart.getFullYear(), currentStart.getMonth() + 1, 0);
    currentEnd = nextMonthEnd < end ? nextMonthEnd : end;

    const left = ((currentStart - start) / msPerDay) * 40;
    const width = ((currentEnd - currentStart) / msPerDay + 1) * 40;

    result.push({
      label: `Tháng ${String(currentStart.getMonth() + 1).padStart(2, '0')}, ${currentStart.getFullYear()}`,
      left,
      width,
    });

    currentStart = new Date(currentStart.getFullYear(), currentStart.getMonth() + 1, 1);
  }

  return result;
}, [start, end]);

const levelColors = ['#005FAF', '#005FAF',  '#005FAF',  '#005FAF' ];

  return (
    <div className="gantt-main">
      {/* --- Header --- */}
      <div className="gantt-header" ref={headerRef}>

        <div className="month-header">
            {months.map((m, idx) => (
                <div
                    key={idx}
                    className="month-cell"
                    style={{ left: `${m.left}px`, width: `${m.width}px` }}
                >
                    {m.label}
                </div>
            ))}
        </div>

        <div className="timeline-header">
            {days.map((day) => (
                <div
                    key={day.date.toISOString()}
                    className={`day-cell ${day.isWeekend ? 'weekend' : ''}`}
                >
                    {String(day.day).padStart(2, '0')}
                </div>
            ))}
        </div>
      </div>

      {/* --- Body --- */}
      <div className="gantt-body" ref={bodyRef}>
        {flatNodes.map((node) => {
          const chunks = getTaskChunks(node);

          return (
            <div key={node.id} className="gantt-row" >
              {days.map((day,index) => (
                <div
                  key={day.date.toISOString()}
                  className={`day-cell ${day.isWeekend ? 'weekend' : ''}`} // ${node.level === 1 ? "day-level-1" : ""}
                  style={{borderLeft: index === 0 ? '1px solid #e5e7eb' : 'none'}}
                />
              ))}

              {chunks.map((chunk, i) => (
                <div
                  key={i}
                  className="task-bar"
                  style={{
                    left: `${chunk.left}px`,
                    width: `${chunk.width}px`,
                    background: levelColors[node.level - 1],
                    // marginTop: node.level === 1 ? 12 : 0,
                  }}
                  title={node.task.assignee}
                >
                  {node.task.assignee}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};
