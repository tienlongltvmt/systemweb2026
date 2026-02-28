import React, { useMemo, useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Popover, Box } from '@material-ui/core';
import iconWriteRightTooltipPlan from '@assets/icon/icon_write_right_tooltip_plan.png';
import bgTooltipPlan from '@assets/icon/bg_tooltip_plan.png';
import { PATH_ROUTE } from '@constants/pathRoute';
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
    ganttBodyRef, // Ref để sync scroll với sidebar-content
}) => {
  const msPerDay = 1000 * 60 * 60 * 24;
  const [maxHeight, setMaxHeight] = useState(560);
  
  useEffect(() => {
    const calculateMaxHeight = () => {
      const headerPageEl = document.querySelector('.header-page');
      const headerPageHeight = headerPageEl 
        ? headerPageEl.getBoundingClientRect().height
        : 0;
      
      const headerAreaEl = document.querySelector('.header-area');
      const headerAreaHeight = headerAreaEl 
        ? headerAreaEl.getBoundingClientRect().height
        : 0;

      const wrapBottomEl = document.querySelector('.wrap-bottom');
      const wrapBottomHeight = wrapBottomEl
        ? wrapBottomEl.getBoundingClientRect().height
        : 0;
      
      const viewportHeightPx = window.innerHeight;
      const totalOffset = headerPageHeight + headerAreaHeight + wrapBottomHeight;
      const calculatedMaxHeight = viewportHeightPx - totalOffset - 223;
      setMaxHeight(calculatedMaxHeight < 295 ? 470 : calculatedMaxHeight);
    };

    const timeoutId = setTimeout(calculateMaxHeight, 0);
    window.addEventListener('resize', calculateMaxHeight);
    
    const headerPageEl = document.querySelector('.header-page');
    const headerAreaEl = document.querySelector('.header-area');
    const wrapBottomEl = document.querySelector('.wrap-bottom');
    
    const resizeObserver = new ResizeObserver(() => {
      calculateMaxHeight();
    });
    
    if (headerPageEl) resizeObserver.observe(headerPageEl);
    if (headerAreaEl) resizeObserver.observe(headerAreaEl);
    if (wrapBottomEl) resizeObserver.observe(wrapBottomEl);
    
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', calculateMaxHeight);
      resizeObserver.disconnect();
    };
  }, []);
  
  // State cho tooltip popover (click)
  const [tooltipAnchor, setTooltipAnchor] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  
  // Hover popup state - dùng ID giống như DropdownMenu
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const [hoveredTask, setHoveredTask] = useState(null);
  const [hoverPosition, setHoverPosition] = useState({ top: 0, left: 0 });
  const hoverPopupRef = useRef(null);
  const hoverTimeoutRef = useRef(null);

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

  // Callback ref để kết hợp bodyRef nội bộ và ganttBodyRef từ parent
  const setBodyRef = (element) => {
    bodyRef.current = element;
    if (ganttBodyRef) {
      ganttBodyRef.current = element;
    }
  };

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

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);


// --- Flatten cây (giữ lại level) ---
const flattenTree = (nodes, parentLevel = null) => {
  if (!nodes || !Array.isArray(nodes)) return [];
  
  return nodes.reduce((acc, node) => {
    if (!node || !node.id) return acc; // Bỏ qua node không hợp lệ
    
    // Ưu tiên dùng node.level nếu có, nếu không thì tính từ parentLevel
    const currentLevel = node.level !== undefined && node.level !== null 
      ? node.level 
      : (parentLevel !== null ? parentLevel + 1 : 0);
    
    acc.push({ ...node, level: currentLevel }); // giữ lại cấp hiện tại
    if (node.children && Array.isArray(node.children) && node.isExpanded !== false) {
      acc.push(...flattenTree(node.children, currentLevel)); // đệ quy với level hiện tại
    }
    return acc;
  }, []);
};


  const flatNodes = useMemo(() => {
    if (!tree || !Array.isArray(tree)) return [];
    return flattenTree(tree);
  }, [tree]);

  // --- Hàm tính đoạn task (không chia chunk, vẽ 1 đoạn duy nhất) ---
  const getTaskChunks = (node) => {
    const { task, level } = node;
    if (!task || !task.startDate || !task.endDate) return [];

    // Parse date string thành Date object, tránh timezone offset
    const parseDate = (dateStr) => {
      if (!dateStr) return null;
      const [year, month, day] = dateStr.split('-').map(Number);
      return new Date(year, month - 1, day);
    };

    const taskStart = parseDate(task.startDate);
    const taskEnd = parseDate(task.endDate);
    const timelineStart = parseDate(startDate);
    const timelineEnd = parseDate(endDate);
    
    if (!taskStart || !taskEnd || !timelineStart || !timelineEnd) return [];
    
    const msPerDay = 1000 * 60 * 60 * 24;

    // Nếu task hoàn toàn nằm ngoài timeline => không vẽ
    if (taskEnd < timelineStart || taskStart > timelineEnd) return [];

    // Cắt theo phạm vi timeline để lấy đoạn hiển thị
    const renderStart = taskStart < timelineStart ? timelineStart : taskStart;
    const renderEnd = taskEnd > timelineEnd ? timelineEnd : taskEnd;

    const left = Math.floor((renderStart - timelineStart) / msPerDay) * 40;
    const width = (Math.ceil((renderEnd - renderStart) / msPerDay) + 1) * 40;

    return [{ left, width, label: 'Toàn bộ', origStart: taskStart, origEnd: taskEnd, level }];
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

// Handle hover với delay để tránh flicker
const handleTaskMouseEnter = (event, node) => {
  // Validate node
  if (!node || !node.task) return;

  // Chỉ hiện popup cho level 2 và 3 (công việc)
  // Parse level về number để so sánh chính xác
  const nodeLevel = typeof node.level === 'number'
      ? node.level
      : parseInt(node.level, 10);

  if (isNaN(nodeLevel) || (nodeLevel !== 2 && nodeLevel !== 3)) return;
  
  if (hoverTimeoutRef.current) {
    clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = null;
  }
  
  const rect = event.currentTarget.getBoundingClientRect();
  const popupWidth = 320;
  
  // Lấy scale factor từ body (Chrome dùng zoom, Firefox dùng transform scale)
  const bodyZoom = parseFloat(document.body.style.zoom || '1');
  const bodyTransform = document.body.style.transform;
  let scaleFactor = 1;
  
  if (bodyZoom !== 1) {
    scaleFactor = bodyZoom;
  } else if (bodyTransform && bodyTransform.includes('scale')) {
    const match = bodyTransform.match(/scale\(([\d.]+)\)/);
    if (match) {
      scaleFactor = parseFloat(match[1]);
    }
  }
  
  // getBoundingClientRect() trả về tọa độ đã scale, nhưng position: fixed dùng tọa độ gốc
  // Cần chia cho scaleFactor để compensate
  let left = rect.left / scaleFactor;
  let top = (rect.bottom + 8) / scaleFactor; // 8px gap
  
  // Lấy bounds của gantt body container
  const ganttBodyEl = bodyRef.current;
  if (ganttBodyEl) {
    const ganttBodyRect = ganttBodyEl.getBoundingClientRect();
    const ganttBodyRight = ganttBodyRect.right / scaleFactor;
    const ganttBodyLeft = ganttBodyRect.left / scaleFactor;

    // Kiểm tra nếu popup vượt quá cạnh phải của gantt container
    if (left + popupWidth > ganttBodyRight) {
      // Đặt popup bên trái của task bar
      left = (rect.right / scaleFactor) - popupWidth;
      // Nếu vẫn bị tràn qua trái container, căn chỉnh theo cạnh phải
      if (left < ganttBodyLeft) {
        left = ganttBodyRight - popupWidth - 16;
      }
    }
    // Đảm bảo popup không vượt quá cạnh trái của container
    left = Math.max(ganttBodyLeft + 16, left);

    // Đảm bảo popup không vượt quá cạnh phải của container
    if (left + popupWidth > ganttBodyRight) {
      left = ganttBodyRight - popupWidth - 16;
    }
  } else {
    // Fallback: kiểm tra tràn viewport (logic cũ)
    const viewportWidth = window.innerWidth / scaleFactor;
    if (left + popupWidth > viewportWidth) {
      left = viewportWidth - popupWidth - 16;
    }

    // Đảm bảo không âm
    left = Math.max(16, left);
  }
  
  setHoverPosition({ top, left });
  setHoveredTaskId(node?.id);
  
  // Tính dateRangeForPopup
  const formatDateForPopup = (dateStr) => {
    if (!dateStr) return '';
    if (typeof dateStr === 'string' && dateStr.includes('-')) {
      const [year, month, day] = dateStr.split('-').map(Number);
      if (year && month && day) {
        return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
      }
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  };
  
  const startDateForPopup = formatDateForPopup(node.task?.startDate);
  const endDateForPopup = formatDateForPopup(node.task?.endDate);
  const dateRangeForPopup = startDateForPopup ? `${startDateForPopup} - ${endDateForPopup}` : '--';
  const taskId = node.id;
  setHoveredTaskId(taskId);
  setHoveredTask({ ...node.task, title: node.title, dateRangeForPopup });
};

const handleTaskMouseLeave = (event) => {
  // Kiểm tra xem chuột có đang di vào popup không
  const relatedTarget = event.relatedTarget;
  // Nếu đang di vào popup, không ẩn
  if (relatedTarget && hoverPopupRef.current?.contains(relatedTarget)) {
    return;
  }
  // Clear timeout cũ
  if (hoverTimeoutRef.current) {
    clearTimeout(hoverTimeoutRef.current);
  }

  hoverTimeoutRef.current = setTimeout(() => {
    setHoveredTaskId(null);
    setHoveredTask(null);
    hoverTimeoutRef.current = null;
  }, 150); // Delay nhỏ để user có thể di chuyển vào popup
};

// Level 0: Category (đậm hơn), Level 1: Month item, Level 2: Request, Level 3+: Children
const levelStyles = [
  { background: '#005FAF', color: '#FFFFFF' }, // Level 0
  { background: '#337FBF', color: '#FFFFFF' }, // Level 1
  { background: '#80AFD7', color: '#FFFFFF' }, // Level 2
  { background: '#80AFD7', color: '#FFFFFF' }, // Level 3+
];

// HoverPopup component - dùng Portal để render ra ngoài container bị overflow
const HoverPopup = ({ isOpen, taskData, children }) => {
  if (!isOpen || !taskData) return null;
  return createPortal(
    <Box
      ref={hoverPopupRef}
      style={{
        position: 'fixed',
        top: hoverPosition.top,
        left: hoverPosition.left,
        zIndex: 9999,
        backgroundColor: '#fff',
        borderRadius: '16px',
        boxShadow: '0px 12px 40px 0px #0000001A',
        padding: '16px',
        minWidth: '280px',
        pointerEvents: 'auto',
      }}
      onMouseEnter={() => {
        if (hoverTimeoutRef.current) {
          clearTimeout(hoverTimeoutRef.current);
        }
      }}
      onMouseLeave={() => {
        setHoveredTaskId(null);
        setHoveredTask(null);
      }}
    >
      {children}
    </Box>,
    document.body
  );
};

// Render nội dung hover popup
const renderHoverContent = (taskData) => {
  if (!taskData) return null;
  const requestData = taskData.requestData;
  if (!requestData) return null;
  
  const userName = requestData.user?.name || '';
  const userAvatar = requestData.user?.avatar || requestData.user?.avatar_url || '';
  const requestProgress = taskData.requestProgress || 0;
  
  return (
    <>
      {/* Title & Progress */}
      <Box
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: '8px',
        }}
      >
        <Box style={{ flex: 1, marginRight: '12px' }}>
          <Box
            style={{
              fontSize: '14px',
              fontWeight: '500',
              color: '#000000',
              marginBottom: '6px',
              wordBreak: 'break-word',
            }}
          >
            {taskData?.title}
          </Box>
        </Box>
        <Box
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '1px solid #EAEBEE',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <svg
            width="50"
            height="51"
            viewBox="0 0 50 51"
            style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
          >
            <circle
              cx="24.5911"
              cy="24.9968"
              r="18"
              fill="none"
              stroke="#065FAA"
              strokeWidth="2"
              strokeDasharray={`${
                2 * Math.PI * 18 * (requestProgress / 100)
              } ${2 * Math.PI * 18}`}
            />
          </svg>
          <Box
            style={{
              color: '#065FAA',
              fontSize: '10px',
              fontWeight: '500',
              zIndex: 1,
            }}
          >
            {requestProgress}%
          </Box>
        </Box>
      </Box>

      {/* Status badge + Date range */}
      <Box
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '12px',
        }}
      >
        {taskData?.stateName && (
          <Box
            style={{
              padding: '4px 10px',
              background: taskData?.stateBgColor || '#F5F5F5',
              borderRadius: '6px',
              display: 'inline-flex',
            }}
          >
            <Box
              style={{
                color: taskData?.stateLabelColor || '#151515',
                fontSize: '12px',
                fontWeight: '400',
              }}
            >
              {taskData?.stateName}
            </Box>
          </Box>
        )}
        <Box
          style={{
            fontSize: '13px',
            fontWeight: '400',
            color: '#151515',
          }}
        >
          {taskData?.dateRangeForPopup || '--'}
        </Box>
      </Box>

      {/* Người thực hiện với avatar */}
      {userName && (
        <Box
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {userAvatar ? (
            <img
              src={userAvatar}
              alt={userName}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                objectFit: 'cover',
                flexShrink: 0,
              }}
            />
          ) : (
            <Box
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                background: '#005FAF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontSize: '12px',
                fontWeight: 500,
                flexShrink: 0,
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </Box>
          )}
          <Box
            style={{
              fontSize: '13px',
              fontWeight: '500',
              color: '#151515',
            }}
          >
            {userName}
          </Box>
        </Box>
      )}
    </>
  );
};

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
      <div className="gantt-body" ref={setBodyRef} style={{ maxHeight: `${maxHeight}px` }}>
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
                
                // Format ngày để chỉ lấy ngày (DD) - dùng cho level 0 và 1
                const formatDayOnly = (dateStr) => {
                  if (!dateStr) return '';
                  const d = new Date(dateStr);
                  return String(d.getDate()).padStart(2, '0');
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
                
                // Ẩn text trên mục tiêu (level 0,1), chỉ hiển thị text cho công việc (level >=2)
                const showDates = node.level >= 3;
                const displayText = (node.level === 0 || node.level === 1)
                  ? ''
                  : (node.task.assignee || '');
                
                // Kiểm tra nếu startDate > deadlineDate thì hiển thị màu đỏ
                const startDateObj = node.task.startDate ? new Date(node.task.startDate) : null;
                const deadlineDateObj = node.task.requestData?.deadlineDate 
                  ? new Date(node.task.requestData.deadlineDate)
                  : (node.task.endDate ? new Date(node.task.endDate) : null);
                
                const isInvalidDateRange = startDateObj && deadlineDateObj && startDateObj > deadlineDateObj;
                
                // Lấy style cho level hiện tại, fallback về level 3 nếu level >= 3
                const levelIndex = node.level >= 3 ? 3 : (node.level || 0);
                const levelStyle = levelStyles[levelIndex] || levelStyles[levelStyles.length - 1];
                
                // Nếu startDate > deadlineDate thì dùng màu đỏ
                const taskBackground = isInvalidDateRange ? '#EE0000' : levelStyle.background;
                const taskColor = isInvalidDateRange ? '#FFFFFF' : levelStyle.color;
                
                // Progress bar logic
                const isCompleted = node.task?.requestProgress === 100 || node.task?.stateCode === 'closed';
                const hasProgress = node.task?.requestProgress !== undefined && node.task?.requestProgress > 0;
                const hasAssignee = !!(node.task?.requestData?.user && node.task?.requestData?.user?.id && node.task?.requestData?.user?.id !== 0);
                const showProgressBar = !!(hasAssignee && hasProgress);
                const progressWidth = showProgressBar
                    ? `${Math.min(100, Math.max(0, node.task.requestProgress))}%`
                    : '0%';
                const progressColor = isCompleted ? '#00CD66' : '#4F99D7';

                // Level 0, 1 và >= 3 cần padding vì có ngày tháng
                const needsPadding = node.level === 0 || node.level === 1 || showDates;
                
                // Xử lý click cho level 2 và 3 để mở tooltip
                const handleTaskBarClick = (event) => {
                  if (node.level === 2 || node.level === 3) {
                    setSelectedNode(node);
                    setTooltipAnchor(event.currentTarget);
                  }
                };
                
                return (
                  <div
                    key={i}
                    className="task-bar"
                    style={{
                      left: `${chunk.left}px`,
                      width: `${chunk.width}px`,
                      background: taskBackground,
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'flex-start',
                      alignItems: 'center',
                      padding: needsPadding ? '2px 8px' : '0 8px',
                      paddingLeft: node.task.isStartedBeforePeriod ? '0' : (needsPadding ? '2px' : '0'),
                      fontSize: '12px',
                      lineHeight: '150%',
                      fontWeight: 500,
                      gap: '4px',
                      cursor: (node.level === 2 || node.level === 3) ? 'pointer' : 'default'
                    }}
                    // title={tooltipText}
                    onClick={handleTaskBarClick}
                    onMouseEnter={(e) => handleTaskMouseEnter(e, node)}
                    onMouseLeave={handleTaskMouseLeave}
                  >
                    {/* Progress bar background */}
                    {showProgressBar && (
                      <div
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          bottom: 0,
                          width: progressWidth,
                          background: progressColor,
                          zIndex: 0,
                          borderRadius: '6px',
                        }}
                      />
                    )}
                    
                    {/* Icon cho task bắt đầu trước kỳ */}
                    {node.task.isStartedBeforePeriod && (
                      <div style={{ zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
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
                          stroke={taskColor}
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        />
                        </svg>
                      </div>
                    )}
                    
                    {/* Avatar icon trước công việc */}
                    {(() => {
                      const user = node.task.requestData?.user;
                      // Kiểm tra user có tồn tại và có id hợp lệ (không phải 0)
                      const isValidUser = user && user.id && user.id !== 0;
                      
                      if (isValidUser) {
                        const userAvatar = user.avatar || user.avatar_url || '';
                        const userName = user.name || '';
                        
                        if (userAvatar && userAvatar !== null) {
                          return (
                            <img 
                              src={userAvatar} 
                              alt={userName}
                              style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                flexShrink: 0,
                                display: 'block',
                                visibility: 'visible',
                                opacity: 1,
                                marginLeft: '8px',
                                zIndex: 1,
                                position: 'relative'
                              }}
                            />
                          );
                        } else if (userName) {
                          return (
                            <div style={{
                              width: '16px',
                              height: '16px',
                              borderRadius: '50%',
                              background: taskBackground === '#EE0000' ? '#FFFFFF' : '#005FAF',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: taskBackground === '#EE0000' ? '#EE0000' : '#FFFFFF',
                              fontSize: '10px',
                              fontWeight: 500,
                              flexShrink: 0,
                              marginLeft: '8px',
                              zIndex: 1,
                              position: 'relative'
                            }}>
                              {userName.charAt(0).toUpperCase()}
                            </div>
                          );
                        }
                      }
                      return null;
                    })()}
                    
                    <div style={{ 
                      fontWeight: 500, 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis', 
                      fontSize: '12px',
                      lineHeight: '150%',
                      flex: 1,
                      color: taskColor,
                      marginLeft: 4,
                      zIndex: 1,
                      position: 'relative'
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
      
      {/* Hover Popup */}
      <HoverPopup isOpen={hoveredTaskId !== null} taskData={hoveredTask}>
        {renderHoverContent(hoveredTask)}
      </HoverPopup>
      
      {/* Tooltip Popover cho level 2 và 3 (click) */}
      <Popover
        open={Boolean(tooltipAnchor)}
        anchorEl={tooltipAnchor}
        onClose={() => {
          setTooltipAnchor(null);
          setSelectedNode(null);
        }}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        PaperProps={{
          style: {
            padding: '16px',
            borderRadius: '16px',
            minWidth: '300px',
            maxWidth: '400px',
            boxShadow: '0px 12px 60px 0px #0000001A',
            backgroundImage: `url(${bgTooltipPlan})`,
            backgroundSize: 'cover',
            backgroundPosition: 'left bottom',
            backgroundRepeat: 'no-repeat',
          }
        }}
      >
        {selectedNode && selectedNode.task?.requestData && (
          <TaskTooltipContent node={selectedNode} />
        )}
      </Popover>
    </div>
  );
};

// Component hiển thị nội dung tooltip
const TaskTooltipContent = ({ node }) => {
  const requestData = node.task?.requestData;
  if (!requestData) return null;
  
  // Format date để hiển thị DD/MM/YYYY
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  const startDate = formatDate(requestData.dateAssigned || node.task.startDate);
  const endDate = formatDate(requestData.deadlineDate || node.task.endDate);
  const userName = requestData.user?.name || '';
  const userAvatar = requestData.user?.avatar || requestData.user?.avatar_url || '';
  const requestId = requestData.id;
  
  // Xử lý click vào mã công việc để mở tab mới
  const handleCodeClick = (e) => {
    e.stopPropagation();
    if (requestId) {
      window.open(
        `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`,
        '_blank'
      );
    }
  };
  
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '12px',
      position: 'relative'
    }}>
      {/* Icon ở góc phải trên */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <img 
          src={iconWriteRightTooltipPlan} 
          alt="Tooltip icon"
          style={{
            width: '30px',
            height: 'auto'
          }}
        />
      </div>
      
      {/* Tiêu đề chính */}
      <div style={{
        fontSize: '14px',
        fontWeight: 500,
        color: '#000000',
        lineHeight: '150%',
        paddingRight: '70px'
      }}>
        {requestData.name || node.title}
      </div>
      
      {/* ID và Date Range */}
      <div style={{ display: 'flex', flexDirection: 'row', gap: '4px' }}>
        <div 
          onClick={handleCodeClick}
          style={{
            fontSize: '12px',
            fontWeight: 500,
            color: '#005FAF',
            cursor: requestId ? 'pointer' : 'default',
            textDecoration: requestId ? 'underline' : 'none'
          }}
        >
          {requestData.code || ''}
        </div>
        <div style={{
          fontSize: '12px',
          fontWeight: 400,
          color: '#151515'
        }}>
          {startDate} - {endDate}
        </div>
      </div>
      
      {/* Người thực hiện với avatar */}
      {userName && (
        <div style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          marginTop: '4px'
        }}>
          {userAvatar ? (
            <img 
              src={userAvatar} 
              alt={userName}
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                objectFit: 'cover'
              }}
            />
          ) : (
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: '#005FAF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              fontSize: '14px',
              fontWeight: 500
            }}>
              {userName.charAt(0).toUpperCase()}
            </div>
          )}
          <div style={{
            fontSize: '14px',
            fontWeight: 500,
            color: '#000000'
          }}>
            {userName}
          </div>
        </div>
      )}
    </div>
  );
};
