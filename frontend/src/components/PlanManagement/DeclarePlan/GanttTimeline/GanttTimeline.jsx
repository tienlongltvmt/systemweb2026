import React, { useMemo, useRef, useEffect } from 'react';
import './index.scss';

/**
 * Loại bỏ mã số khỏi tên (ví dụ: "MT.30000002.2027.00.01. R&D và Phát triển đối tác" -> "R&D và Phát triển đối tác")
 * @param {string} name - Tên có thể chứa mã số
 * @returns {string} - Tên đã loại bỏ mã số
 */
const removeCodeFromName = (name) => {
  if (!name) return '';
  // Nếu không bắt đầu bằng MT. thì trả về nguyên bản
  if (!name.startsWith('MT.')) return name;
  
  // Tìm vị trí khoảng trắng đầu tiên sau mã số (sau dấu chấm cuối cùng của mã số)
  // Pattern: MT. theo sau bởi các số và dấu chấm, kết thúc bằng dấu chấm và khoảng trắng
  const match = name.match(/^MT\.[\d.]+\.\s+/);
  if (match) {
    return name.substring(match[0].length).trim();
  }
  
  // Fallback: Tìm khoảng trắng đầu tiên sau "MT." và lấy phần sau
  const spaceIndex = name.indexOf(' ', 3); // Bắt đầu tìm từ vị trí 3 (sau "MT.")
  if (spaceIndex > 0) {
    return name.substring(spaceIndex + 1).trim();
  }
  
  return name; // Nếu không tìm thấy thì trả về nguyên bản
};

export const GanttTimeline = ({
    tree = [],
    startDate='', 
    endDate='',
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
const flattenTree = (nodes, level = 1) => {
  if (!nodes || !Array.isArray(nodes)) return [];
  
  return nodes.reduce((acc, node) => {
    if (!node || !node.id) return acc; // Bỏ qua node không hợp lệ
    
    acc.push({ ...node, level }); // giữ lại cấp hiện tại
    if (node.children && Array.isArray(node.children) && node.isExpanded !== false) {
      acc.push(...flattenTree(node.children, level + 1)); // đệ quy tăng level
    }
    return acc;
  }, []);
};


  const flatNodes = useMemo(() => {
    if (!tree || !Array.isArray(tree)) return [];
    return flattenTree(tree);
  }, [tree]);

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

// Level 0: Category (đậm hơn), Level 1: Month item, Level 2: Request, Level 3+: Children
const levelColors = ['#005FAF', '#005FAF', '#005FAF', '#B3CFE7'];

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
          if (!node || !node.id) return null; // Bỏ qua node không hợp lệ
          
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

              {chunks.map((chunk, i) => {
                // Format dates để hiển thị trong tooltip (DD/MM/YYYY)
                const formatDateForTooltip = (dateStr) => {
                  if (!dateStr) return '';
                  const d = new Date(dateStr);
                  const day = String(d.getDate()).padStart(2, '0');
                  const month = String(d.getMonth() + 1).padStart(2, '0');
                  const year = d.getFullYear();
                  return `${day}/${month}/${year}`;
                };
                
                // Format dates để hiển thị trên bar (DD/MM)
                const formatDate = (dateStr) => {
                  if (!dateStr) return '';
                  const d = new Date(dateStr);
                  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
                };
                
                const startDateText = formatDate(node.task.startDate);
                const endDateText = formatDate(node.task.endDate);
                const dateRangeText = `${startDateText} - ${endDateText}`;
                
                // Format tooltip: "Tên - [DD/MM/YYYY - DD/MM/YYYY]"
                // Dùng date_assigned nếu có, nếu không thì dùng startDate
                const dateForTooltip = node.task.date_assigned || node.task.startDate;
                const startDateTooltip = formatDateForTooltip(dateForTooltip);
                const endDateTooltip = formatDateForTooltip(node.task.endDate);
                const tooltipText = node.title 
                  ? `${node.title} - [${startDateTooltip} - ${endDateTooltip}]`
                  : `${node.task.title || node.task.assignee} - [${startDateTooltip} - ${endDateTooltip}]`;
                
                // Level 0 và 1: Chỉ hiển thị tên (không có mã số, không hiển thị ngày tháng)
                // Level 2+: Hiển thị tên + ngày tháng
                const showDates = node.level >= 3;
                const displayText = node.level <= 2 
                  ? removeCodeFromName(node.task.assignee || '')
                  : node.task.assignee;
                
                return (
                  <div
                    key={i}
                    className="task-bar"
                    style={{
                      left: `${chunk.left}px`,
                      width: `${chunk.width}px`,
                      background: levelColors[node.level] || levelColors[levelColors.length - 1],
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                      padding: showDates ? '2px 8px' : '0 8px',
                      paddingLeft: node.task.isStartedBeforePeriod ? '0' : (showDates ? '2px' : '0'),
                      fontSize: '11px',
                      lineHeight: showDates ? '1.3' : 'normal',
                      gap: '4px'
                    }}
                    title={tooltipText}
                  >
                    {/* Icon cho task bắt đầu trước kỳ */}
                    {node.task.isStartedBeforePeriod && (
                      <svg 
                        width="14" 
                        height="14" 
                        viewBox="0 0 14 14" 
                        fill="none"
                        style={{ 
                          flexShrink: 0
                        }}
                        title="Task đã bắt đầu từ trước kỳ kế hoạch"
                      >
                        <path 
                          d="M2 7L12 7M12 7L8 3M12 7L8 11" 
                          stroke="#000000" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    
                    <div style={{ 
                      fontWeight: 400, 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      fontSize: 10,
                      flex: 1,
                      color: 'black',
                      marginLeft: 4
                    }}>
                      {displayText}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};
