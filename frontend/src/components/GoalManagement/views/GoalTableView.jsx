import React from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    Paper,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';
import TaskResultDialog from './TaskResultDialog';
import './GoalTableView.css';

const useStyles = makeStyles(() => ({
    root: {
        position: 'relative',
        display: 'flex',
        width: '100%',
        borderRadius: 16,
        overflow: 'hidden',
        boxShadow: 'none',
        '& .MuiPaper-root': {
            boxShadow: 'none',
        },
        '& .MuiTableCell-root': {
            padding: '12px',
        },
    },
    scrollContainer: {
        flex: 1,
        overflowX: 'auto',
        overflowY: 'visible',
        position: 'relative',
        '&::-webkit-scrollbar': {
            height: 8,
        },
    },
    table: {
        borderCollapse: 'separate',
        borderSpacing: 0,
        width: 'auto',
    },
    headerCell: {
        fontFamily: 'Inter',
        background: '#F6F8FA',
        borderBottom: '1px solid #ccc',
        borderRight: '1px solid #ccc',
        fontWeight: 600,
        fontSize: '14px',
        color: '#000000',
        lineHeight: '150%',
        letterSpacing: '0px',
        textAlign: 'center',
        whiteSpace: 'nowrap',
        padding: '12px 8px',
    },
    cell: {
        fontFamily: 'Inter',
        borderBottom: '1px solid #ccc',
        borderRight: '1px solid #ccc',
        verticalAlign: 'top',
        padding: '12px',
        fontSize: '14px',
        fontWeight: 400,
        color: '#000000',
        lineHeight: '150%',
    },
    goalBox: {
        background: '#F2F6FA',
        border: '1px solid #ccc',
        borderRadius: 8,
        padding: '8px 10px',
        marginBottom: 6,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
    },
    goalCode: {
        fontFamily: 'Inter',
        color: '#005FAF',
        fontSize: '12px',
        fontWeight: 500,
        lineHeight: '150%',
        letterSpacing: '0px',
    },
    stickyLeft: {
        position: 'sticky',
        left: 0,
        background: '#fff',
        zIndex: 10,
        borderRight: 'none',
        // Draw a separator that stays above content while scrolling
        '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: 1,
            height: '100%',
            background: '#e3e3e3',
            transform: 'scaleX(0)',
            transformOrigin: 'right',
            willChange: 'transform',
            pointerEvents: 'none',
        },
    },
    stickyLeftSecond: {
        position: 'sticky',
        left: 180, // bằng width cột 1
        background: '#fff',
        zIndex: 9,
        borderRight: 'none',
    },
    stickyLeftThird: {
        position: 'sticky',
        left: 380, // 180 + 200
        background: '#fff',
        zIndex: 8,
        borderRight: 'none',
    },
    stickyLeftFourth: {
        position: 'sticky',
        left: 580, // 180 + 200 + 200
        background: '#fff',
        zIndex: 7,
        borderRight: 'none',
        // Ensure both left and right separators persist above scrolled content
        '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            width: 1,
            height: '100%',
            background: '#e3e3e3',
            // transform: 'scaleX(0.5)',
            transformOrigin: 'left',
            willChange: 'transform',
            pointerEvents: 'none',
        },
        '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            right: 0,
            width: 1,
            height: '100%',
            background: '#e3e3e3',
            transformOrigin: 'right',
            willChange: 'transform',
            pointerEvents: 'none',
        },
    },
    colWidth1: {
        width: 180,
        minWidth: 180,
        maxWidth: 180,
    },
    colWidth2: {
        width: 200,
        minWidth: 200,
        maxWidth: 200,
    },
    colWidth3: {
        width: 200,
        minWidth: 200,
        maxWidth: 200,
    },
    colWidth4: {
        width: 100,
        minWidth: 100,
        maxWidth: 100,
    },
    headerSticky: {
        position: 'sticky',
        top: 0,
        zIndex: 7,
        background: '#F6F8FA',
    },
    headerStickyLeft: {
        position: 'sticky',
        top: 0,
        zIndex: 11,
        background: '#F6F8FA',
    },
    monthCell: {
        background: '#fff',
        borderRight: '1px solid #ccc',
        borderBottom: '1px solid #ccc',
    },
    monthCol: {
        width: 200,
        minWidth: 200,
        maxWidth: 200,
    },
    monthBorderBottom: {
        borderBottom: '1px solid #ccc',
    },
    leftHeaderSpacer: {
        background: '#fff',
    },
    reopenBtn: {
        position: 'absolute',
        top: 17,
        right: 0,
        zIndex: 12,
        cursor: 'pointer',
        userSelect: 'none',
    },
    top50: {
      top: '50px !important',
    }
}));

// months sẽ được tạo động từ targetMonthList prop

// New data model: each yearly goal can have its own monthly goals
const data = [
    {
        cnnv: '[CNTT.001] Phát triển ứng dụng',
        yearGoal: [
            {
                title: 'Triển khai thành công dự án chiến lược',
                code: 'Y.001',
                months: {
                    1: [
                        { title: '[DW] Hoàn thành Thiết kế DA data warehouse', code: 'MT.001.01' },
                        { title: 'Hoàn thành Khảo sát data warehouse', code: 'MT.001.02' },
                    ],
                    2: [
                        { title: 'Hoàn thành thiết kế Super App', code: 'MT.001.03' },
                    ],
                    4: [{ title: '[DW] Hoàn thành giai đoạn phát triển', code: 'MT.001.07' }],
                },
            },
            {
                title: 'Chuẩn hóa quy trình phát triển',
                code: 'Y.002',
                months: {
                    2: [
                        { title: 'Hoàn thành thiết kế SAP', code: 'MT.001.04' },
                        { title: '[DW] Hoàn thành Chuẩn hóa dữ liệu', code: 'MT.001.05' },
                    ],
                    3: [{ title: 'Hoàn thành phát triển Super app', code: 'MT.001.06' }],
                },
            },
        ],
    },
    {
        cnnv: '[CNTT.002] Hạ tầng CNTT',
        yearGoal: [
            {
                title: 'Đảm bảo các hệ thống CNTT ổn định',
                code: 'Y.100',
                months: { 1: [{ title: 'Đảm bảo các hệ thống CNTT ổn định', code: 'MT.003.01' }] },
            },
            { title: 'Tối ưu chi phí vận hành', code: 'Y.101', months: {} },
        ],
    },
    { cnnv: '[CNTT.003] Phân tích nghiệp vụ', yearGoal: [] },
    { cnnv: '[CNTT.004] Kiến trúc và Quy hoạch', yearGoal: [] },
];

export default function GoalTableView(props) {
    const { objectiveData, listMissionFunction, targetMonthList, extraInfo } = props;
    const classes = useStyles();
    const [showMonths, setShowMonths] = React.useState(true);
    const scrollContainerRef = React.useRef(null);
    const [openPopup, setOpenPopup] = React.useState(false);
    const [selectedExtraInfo, setSelectedExtraInfo] = React.useState([]);
    
    // Tạo danh sách tháng động từ targetMonthList
    const months = React.useMemo(() => {
        if (!targetMonthList || targetMonthList.length === 0) {
            // Fallback về 12 tháng mặc định
            return Array.from({ length: 12 }, (_, i) => ({
                number: i + 1,
                label: `Tháng ${i + 1}`,
                periodId: i + 1,
                description: `Tháng ${i + 1}`
            }));
        }
        
        // Map từ targetMonthList API
        return targetMonthList.map((item, index) => ({
            number: index + 1,
            label: item.description || `Tháng ${index + 1}`,
            periodId: item.periodId || (index + 1),
            description: item.description
        }));
    }, [targetMonthList]);
    
    // Tính toán có nên expand table width hay không dựa trên số cột
    const shouldExpandTable = React.useMemo(() => {
        if (!showMonths) return true; // ✅ Khi collapse, expand để fill container
        // Nếu số cột < 4 (2 cố định + <= 2 cột tháng), expand table để fill container
        return months.length < 4;
    }, [showMonths, months.length]);
    
    // Transform objectiveData sang format view cần
    const transformedData = React.useMemo(() => {
        if (!objectiveData || !listMissionFunction) {
            return data; // Fallback về data tĩnh
        }
        
        // Group objective_years theo type_id
        const groupedByType = {};
        (objectiveData.objective_years || []).forEach(yearObj => {
            const typeId = yearObj.type_id;
            if (!groupedByType[typeId]) {
                groupedByType[typeId] = [];
            }
            groupedByType[typeId].push(yearObj);
        });
        
        // Build data cho từng function/task
        const result = [];
        
        // Helper: Tính số lượng mục tiêu năm cho task (giống logic ở màn create/edit)
        // - Nếu task là CHA và có type_data: count = tổng count của các CON
        // - Nếu task là CHA và không có type_data: count = số mục tiêu năm của chính nó
        // - Nếu task là CON: count = số mục tiêu năm của chính nó
        const calculateObjectiveCount = (taskId) => {
            return (groupedByType[taskId] || []).length;
        };
        
        const calculateCount = (task, isParent = false) => {
            // Nếu là CHA và có type_data (children)
            if (isParent && task.type_data && task.type_data.length > 0) {
                // Tổng count của tất cả CON
                return task.type_data.reduce((sum, child) => {
                    return sum + calculateObjectiveCount(child.id);
                }, 0);
            } else if (isParent && task.children && task.children.length > 0) {
                // Fallback cho API cũ
                return task.children.reduce((sum, child) => {
                    return sum + calculateObjectiveCount(child.id);
                }, 0);
            }
            // Nếu là CHA không có con hoặc là CON: đếm chính nó
            return calculateObjectiveCount(task.id);
        };
        
        // Helper: Transform year goals cho một task
        const transformYearGoals = (task) => {
            const yearGoals = groupedByType[task.id] || [];
            return yearGoals.map(yearObj => {
                // Debug: Log để kiểm tra dữ liệu
                if (!yearObj.expect_result && !yearObj.ratio) {
                    console.log('Missing expect_result/ratio for:', yearObj.name, yearObj);
                }
                // Transform month data
                const monthsData = {};
                (yearObj.detail_data || []).forEach(monthPeriod => {
                    // Tìm month number tương ứng với period_id trong targetMonthList
                    const monthIndex = targetMonthList?.findIndex(m => m.periodId === monthPeriod.monthly_period_id);
                    const monthNumber = monthIndex !== -1 ? monthIndex + 1 : monthPeriod.monthly_period_id;
                    
                    monthsData[monthNumber] = (monthPeriod.detail_data || []).map(item => ({
                        title: item.name, // Chỉ hiển thị tên (ví dụ: "sdfsdf")
                        code: item.code,  // Mã riêng (ví dụ: "MT.30000002.2026.00.01.01")
                        tooltip: item.code ? `${item.name} - ${item.code}` : item.name, // Tooltip: "Tên - Mã"
                    }));
                });
                
                // Mục tiêu năm: API trả về {code, name, expect_result, ratio} riêng biệt
                return {
                    title: yearObj.name, // Chỉ hiển thị tên (ví dụ: "sfsdfsd")
                    code: yearObj.code, // Mã riêng (ví dụ: "MT.30000002.2026.00.01")
                    tooltip: yearObj.code ? `${yearObj.name} - ${yearObj.code}` : yearObj.name, // Tooltip: "Tên - Mã"
                    expect_result: yearObj.expect_result, // Kết quả cần đạt được
                    ratio: yearObj.ratio, // Trọng số
                    months: monthsData
                };
            });
        };
        
        // Helper: Duyệt qua tasks và hiển thị cả cha và con (trải ra)
        const processTasks = (tasks, level = 0) => {
            if (!tasks || !Array.isArray(tasks)) return;
            
            tasks.forEach(task => {
                if (!task) return;
                
                // Kiểm tra xem task này có phải là CHA không (có type_data hoặc children)
                const isParent = (task.type_data && task.type_data.length > 0) || (task.children && task.children.length > 0);
                
                // Hiển thị task hiện tại (cả cha và con) - LUÔN hiển thị, kể cả khi không có year goals
                const transformedYearGoals = transformYearGoals(task);
                const taskCount = calculateCount(task, isParent);
                
                // Hiển thị tất cả tasks kể cả khi không có year goals
                result.push({
                    cnnv: `[${task.code || ''}] ${task.name || ''}`,
                    yearGoal: transformedYearGoals,
                    yearGoalCount: taskCount,
                    level: level, // Thêm level để có thể style khác nhau nếu cần
                    taskId: task.id // Thêm taskId để debug
                });
                
                // Nếu có type_data (children), duyệt tiếp để hiển thị children
                if (task.type_data && task.type_data.length > 0) {
                    processTasks(task.type_data, level + 1);
                } else if (task.children && task.children.length > 0) {
                    // Fallback cho API cũ
                    processTasks(task.children, level + 1);
                }
            });
        };
        
        // Duyệt qua tất cả function/task có trong listMissionFunction (trải cả cha và con)
        // Đảm bảo listMissionFunction là mảng và có data
        if (listMissionFunction && Array.isArray(listMissionFunction) && listMissionFunction.length > 0) {
            // listMissionFunction có cấu trúc: [{id, name, code, type_data: [...]}, ...]
            // Mỗi item là một service, và type_data chứa các request_types (CHA)
            // Mỗi request_type trong type_data có thể có children (type_data hoặc children)
            listMissionFunction.forEach(serviceItem => {
                if (serviceItem && serviceItem.type_data && Array.isArray(serviceItem.type_data)) {
                    // Duyệt qua tất cả request_types (CHA) trong service này
                    // Sử dụng processTasks để duyệt đệ quy cả CHA và CON
                    processTasks(serviceItem.type_data, 0);
                }
            });
        }
        
        return result.length > 0 ? result : data; // Fallback về data tĩnh nếu không có
    }, [objectiveData, listMissionFunction, targetMonthList]);

    // Tính maxHeight động: window.innerHeight - header-page height - header-section-objective-detail height
    const [maxHeight, setMaxHeight] = React.useState(() => {
        if (typeof window === 'undefined') {
            return 'calc(100vh - 350px)';
        }
        return 'calc(100vh - 350px)'; // Giá trị mặc định, sẽ được tính lại trong useEffect
    });
    
    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const viewportHeight = window.innerHeight;
            
            // Lấy chiều cao của header-page - dùng getBoundingClientRect để lấy height chính xác
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            // Lấy chiều cao của header-section-objective-detail - dùng getBoundingClientRect
            const headerSectionEl = document.querySelector('.header-section-objective-detail');
            const headerSectionHeight = headerSectionEl 
                ? (headerSectionEl.getBoundingClientRect().height - 5) 
                : 0;

            // Lấy chiều cao của footer-section-objective-detail để chừa chỗ cho button dưới
            const footerSectionEl = document.querySelector('.footer-section-objective-detail');
            const footerSectionHeight = footerSectionEl
                ? footerSectionEl.getBoundingClientRect().height
                : 0;
            
            // Tính maxHeight ban đầu
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerSectionHeight + footerSectionHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 30;
            
            // Kiểm tra scale: đo chiều cao thực tế và tính tỉ lệ để bù
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                // Set giá trị ban đầu
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                // Đợi DOM render rồi đo và điều chỉnh
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    // Nếu ratio < 1 (bị scale nhỏ), nhân ngược lại để bù
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        // Tính toán lần đầu sau khi DOM đã render
        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        // Lắng nghe sự kiện resize
        window.addEventListener('resize', calculateMaxHeight);
        
        // Sử dụng ResizeObserver để theo dõi thay đổi chiều cao của các header/footer
        const headerPageEl = document.querySelector('.header-page');
        const headerSectionEl = document.querySelector('.header-section-objective-detail');
        const footerSectionEl = document.querySelector('.footer-section-objective-detail');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (headerSectionEl) {
            resizeObserver.observe(headerSectionEl);
        }
        if (footerSectionEl) {
            resizeObserver.observe(footerSectionEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <>
        <Paper className={classes.root}>
            <Box
                ref={scrollContainerRef}
                className={classes.scrollContainer}
                style={{ 
                    overflowX: showMonths ? 'auto' : 'hidden',
                    maxHeight: maxHeight,
                }}
            >
                <Table
                    className={classes.table}
                    size='small'
                    style={{ 
                        marginTop: 0,
                        width: shouldExpandTable ? '100%' : 'auto',
                        minWidth: shouldExpandTable ? '100%' : 'max-content',
                        tableLayout: shouldExpandTable ? 'fixed' : 'auto',
                    }}
                >
                    <TableHead>
                        {/* --- Hàng 1: Tiêu đề nhóm --- */}
                        <TableRow>
                            <TableCell
                                className={`${classes.headerCell} ${classes.colWidth1} goal-table-header-sticky-col-1`}
                            >
                                CNNV
                            </TableCell>
                            <TableCell
                                className={`${classes.headerCell} ${classes.headerSticky}`}
                                align='center'
                                colSpan={3}
                                style={{ left: 180, zIndex: 11, position: 'sticky' }}
                            >
                                Mục tiêu năm
                                {!showMonths && (
                                  <Box
                                      className={classes.reopenBtn}
                                      onClick={(e) => {
                                          e.preventDefault();
                                          e.stopPropagation();
                                          setShowMonths(true);
                                      }}
                                      title='Hiện mục tiêu tháng'
                                  >
                                      <svg
                                          width='19'
                                          height='19'
                                          viewBox='0 0 19 19'
                                          fill='none'
                                          xmlns='http://www.w3.org/2000/svg'
                                      >
                                          <path
                                              d='M9.63623 13.2499L6.02263 9.03398L9.63623 4.81812'
                                              stroke='#151515'
                                              stroke-width='1.5'
                                              stroke-linecap='round'
                                              stroke-linejoin='round'
                                          />
                                          <path
                                              d='M12.0452 13.2499L8.43156 9.03398L12.0452 4.81812'
                                              stroke='#151515'
                                              stroke-width='1.5'
                                              stroke-linecap='round'
                                              stroke-linejoin='round'
                                          />
                                      </svg>
                                  </Box>
                              )}
                            </TableCell>
                            {showMonths ? (
                                <TableCell
                                    className={`${classes.headerCell} ${classes.headerSticky}`}
                                    align='left'
                                    colSpan={months.length}
                                    style={{ textAlign: 'left', whiteSpace: 'nowrap' }}
                                >
                                    <Box
                                        display='inline-flex'
                                        alignItems='center'
                                        style={{ gap: 8 }}
                                    >
                                        <span
                                            role='button'
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                setShowMonths(false);
                                            }}
                                            style={{
                                                transform: 'translateY(3px)',
                                            }}
                                        >
                                            <svg
                                                width='19'
                                                height='19'
                                                viewBox='0 0 19 19'
                                                fill='none'
                                                xmlns='http://www.w3.org/2000/svg'
                                            >
                                                <path
                                                    d='M8.43164 13.2499L12.0452 9.03398L8.43164 4.81812'
                                                    stroke='#151515'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                    stroke-linejoin='round'
                                                />
                                                <path
                                                    d='M6.02246 13.2499L9.63606 9.03398L6.02246 4.81812'
                                                    stroke='#151515'
                                                    stroke-width='1.5'
                                                    stroke-linecap='round'
                                                    stroke-linejoin='round'
                                                />
                                            </svg>
                                        </span>
                                        <span style={{ fontWeight: 600 }}>Kỳ kế hoạch</span>
                                    </Box>
                                </TableCell>
                            ) : null}
                        </TableRow>

                        {/* --- Hàng 2: 3 cột con của Mục tiêu năm + Tháng 1 - 12 --- */}
                        <TableRow>
                            <TableCell
                                className={`${classes.headerCell} ${classes.colWidth1} ${classes.leftHeaderSpacer} goal-table-header-sticky-col-3`}
                            />
                            <TableCell
                                className={`${classes.headerCell} ${classes.colWidth2} goal-table-header-sticky-col-4`}
                            >
                                Mục tiêu
                            </TableCell>
                            <TableCell
                                className={`${classes.headerCell} ${classes.colWidth3} goal-table-header-sticky-col-5`}
                            >
                                Kết quả cần đạt được
                            </TableCell>
                            <TableCell
                                className={`${classes.headerCell} ${classes.colWidth4} goal-table-header-sticky-col-6`}
                            >
                                Trọng số
                            </TableCell>
                            {showMonths && months.map((m) => (
                                <TableCell 
                                    key={m.number} 
                                    className={`${classes.top50} ${classes.headerCell} ${classes.headerSticky} ${classes.monthCell} ${classes.monthBorderBottom} ${shouldExpandTable ? '' : classes.monthCol}`}
                                    style={shouldExpandTable ? { width: 'auto', minWidth: 'auto', maxWidth: 'none' } : {}}
                                >
                                    {m.label}
                                </TableCell>
                            ))}
                        </TableRow>
                    </TableHead>

                    <TableBody>
                        {transformedData.map((row, i) => {
                            // LUÔN hiển thị tất cả tasks, kể cả khi không có year goals
                            const goals = Array.isArray(row.yearGoal) && row.yearGoal.length > 0
                                ? row.yearGoal
                                : [{ title: '', code: '', expect_result: '', ratio: '', months: {} }];
                            
                            // Tính rowSpan cho CNNV (tổng số mục tiêu năm)
                            const cnnvRowSpan = goals.length;
                            
                            return goals.map((goal, gi) => {
                                const isFirstRowOfCnnv = gi === 0;
                                const isLastRowOfCnnv = gi === goals.length - 1;
                                
                                // Tạo monthGoalsList cho tất cả các tháng trong mục tiêu năm này
                                // Mỗi tháng có thể có nhiều mục tiêu tháng, nhưng ta chỉ hiển thị tất cả trên cùng 1 row
                                const monthGoalsMap = {};
                                months.forEach((month) => {
                                    if (goal.months && goal.months[month.number] && goal.months[month.number].length > 0) {
                                        // Lấy tất cả mục tiêu tháng của tháng này
                                        monthGoalsMap[month.number] = goal.months[month.number];
                                    }
                                });
                                
                                return (
                                    <TableRow key={`${i}-${gi}`}>
                                        {/* Cột CNNV - merge cell cho tất cả row trong cùng CNNV */}
                                        {isFirstRowOfCnnv ? (
                                            <TableCell
                                                rowSpan={cnnvRowSpan}
                                                className={showMonths ? 'goal-table-sticky-col-1' : ''}
                                                style={{
                                                    fontFamily: 'Inter',
                                                    width: showMonths ? '180px' : '50%',
                                                    minWidth: showMonths ? '180px' : '50%',
                                                    maxWidth: showMonths ? '180px' : '50%',
                                                    borderBottom: isLastRowOfCnnv ? '1px solid #ccc' : '1px dashed #ccc',
                                                    borderRight: '1px solid #ccc',
                                                    verticalAlign: 'top',
                                                    padding: '12px',
                                                    fontSize: '14px',
                                                    fontWeight: 400,
                                                    color: '#000000',
                                                    lineHeight: '150%',
                                                }}
                                            >
                                                <Box display="flex" flexDirection="column" style={{gap: '12px'}}>
                                                <Box display="flex" alignItems="start" justifyContent="space-between" style={{gap: '8px'}}>
                                                    <Typography
                                                        variant="body2"
                                                        style={{
                                                            fontFamily: 'Inter',
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: '#000000',
                                                            lineHeight: '150%',
                                                            letterSpacing: '0px',
                                                        }}
                                                    >
                                                        {row.cnnv}
                                                    </Typography>
                                                    <Box
                                                        style={{
                                                            backgroundColor: '#E8E8E8',
                                                            color: '#677383',
                                                            fontSize: '12px',
                                                            fontWeight: 500,
                                                            padding: '2px 10px',
                                                            borderRadius: '12px',
                                                            // minWidth: '24px',
                                                            textAlign: 'center',
                                                        }}
                                                    >
                                                        {row.yearGoalCount || 0}
                                                    </Box>
                                                    </Box>
                                                    <Box display="flex" alignItems="center" justifyContent="space-between" style={{gap: '8px'}}>
                                                        <Typography
                                                            style={{
                                                                fontFamily: 'Inter',
                                                                fontWeight: 400,
                                                                fontSize: '12px',
                                                                lineHeight: '150%',
                                                                color: '#000000',
                                                            }}
                                                        >
                                                            Trọng số
                                                        </Typography>
                                                        <Typography
                                                            style={{
                                                                fontFamily: 'Inter',
                                                                fontWeight: 500,
                                                                fontSize: '12px',
                                                                lineHeight: '150%',
                                                                color: '#000000',
                                                            }}
                                                        >
                                                            {(() => {
                                                                const extraInfoItem = (extraInfo || []).find(item => item.type_id === row.taskId);
                                                                return extraInfoItem ? `${extraInfoItem.ratio}%` : '0%';
                                                            })()}
                                                        </Typography>
                                                    </Box>
                                                    {(() => {
                                                        const filteredExtraInfo = (extraInfo || []).filter(item =>
                                                            item.type_id === row.taskId && item.expect_result && item.expect_result.trim() !== ''
                                                        );
                                                    return filteredExtraInfo.length > 0 ? (
                                                    <Typography
                                                        onClick={() => {
                                                            setSelectedExtraInfo(filteredExtraInfo);
                                                            setOpenPopup(true);
                                                        }}
                                                        style={{
                                                            cursor: 'pointer',
                                                            fontWeight: 400,
                                                            fontSize: '12px',
                                                            lineHeight: '150%',
                                                            color: '#005FAF',
                                                        }}
                                                    >
                                                        Xem kết quả cần đạt được
                                                    </Typography>
                                                        ) : null;
                                                    })()}
                                                </Box>
                                            </TableCell>
                                        ) : null}

                                        {/* Mục tiêu năm - chia thành 3 cột */}
                                        {/* Cột 1: Mục tiêu (name) */}
                                        <TableCell
                                            className={showMonths ? 'goal-table-sticky-col-2' : ''}
                                            style={{
                                                fontFamily: 'Inter',
                                                width: showMonths ? '200px' : 'auto',
                                                minWidth: showMonths ? '200px' : 'auto',
                                                maxWidth: showMonths ? '200px' : 'none',
                                                borderBottom: isLastRowOfCnnv ? '1px solid #ccc' : '1px dashed #ccc',
                                                borderRight: '1px solid #ccc',
                                                verticalAlign: 'top',
                                                padding: '12px',
                                                fontSize: '14px',
                                                fontWeight: 400,
                                                color: '#000000',
                                                lineHeight: '150%',
                                            }}
                                        >
                                            {(goal.title || goal.code) ? (
                                                <Box className={classes.goalBox}>
                                                    <Typography 
                                                        variant='body2'
                                                        style={{
                                                            fontFamily: 'Inter',
                                                            fontSize: '14px',
                                                            fontWeight: 400,
                                                            color: '#000000',
                                                            lineHeight: '150%',
                                                            letterSpacing: '0px',
                                                            display: '-webkit-box',
                                                            WebkitLineClamp: 3,
                                                            WebkitBoxOrient: 'vertical',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            wordBreak: 'break-word'
                                                        }}
                                                        title={goal.code ? `${goal.title} - ${goal.code}` : goal.title}
                                                    >
                                                        {goal.title}
                                                    </Typography>
                                                </Box>
                                            ) : null}
                                        </TableCell>

                                        {/* Cột 2: Kết quả cần đạt được (expect_result) */}
                                        <TableCell
                                            className={showMonths ? 'goal-table-sticky-col-3' : ''}
                                            style={{
                                                fontFamily: 'Inter',
                                                width: showMonths ? '200px' : 'auto',
                                                minWidth: showMonths ? '200px' : 'auto',
                                                maxWidth: showMonths ? '200px' : 'none',
                                                borderBottom: isLastRowOfCnnv ? '1px solid #ccc' : '1px dashed #ccc',
                                                borderRight: '1px solid #ccc',
                                                verticalAlign: 'top',
                                                padding: '12px',
                                                fontSize: '14px',
                                                fontWeight: 400,
                                                color: '#000000',
                                                lineHeight: '150%',
                                            }}
                                        >
                                            {goal.expect_result ? (
                                                <Typography
                                                    variant='body2'
                                                    title={goal.expect_result}
                                                    style={{
                                                        fontFamily: 'Inter',
                                                        fontSize: '14px',
                                                        fontWeight: 400,
                                                        color: '#000000',
                                                        lineHeight: '150%',
                                                        letterSpacing: '0px',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 3,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                    }}
                                                >
                                                    {goal.expect_result}
                                                </Typography>
                                            ) : null}
                                        </TableCell>

                                        {/* Cột 3: Trọng số (ratio) */}
                                        <TableCell
                                            className={showMonths ? 'goal-table-sticky-col-4' : ''}
                                            style={{
                                                fontFamily: 'Inter',
                                                width: showMonths ? '100px' : 'auto',
                                                minWidth: showMonths ? '100px' : 'auto',
                                                maxWidth: showMonths ? '100px' : 'none',
                                                borderBottom: isLastRowOfCnnv ? '1px solid #ccc' : '1px dashed #ccc',
                                                borderRight: '1px solid #ccc',
                                                verticalAlign: 'top',
                                                padding: '12px',
                                                fontSize: '14px',
                                                fontWeight: 400,
                                                color: '#000000',
                                                lineHeight: '150%',
                                                textAlign: 'center',
                                            }}
                                        >
                                            <Typography 
                                                variant='body2'
                                                style={{
                                                    fontFamily: 'Inter',
                                                    fontSize: '14px',
                                                    fontWeight: 400,
                                                    color: '#000000',
                                                    lineHeight: '150%',
                                                    letterSpacing: '0px',
                                                }}
                                            >
                                                {Math.round((goal.ratio || 0) * 100) / 100}%
                                            </Typography>
                                        </TableCell>

                                        {/* Các tháng - tất cả các tháng hiển thị trên cùng 1 row */}
                                        {showMonths && months.map((month) => {
                                            // Lấy tất cả mục tiêu tháng của tháng này (có thể có nhiều)
                                            const monthGoals = monthGoalsMap[month.number] || [];
                                            
                                            return (
                                                <TableCell
                                                    key={month.number}
                                                    className={`${classes.cell} ${classes.monthCell} ${shouldExpandTable ? '' : classes.monthCol}`}
                                                    style={{ 
                                                        borderBottom: isLastRowOfCnnv ? '1px solid #ccc' : '1px dashed #ccc',
                                                        borderRight: '1px dashed #ccc',
                                                        ...(shouldExpandTable ? { width: 'auto', minWidth: 'auto', maxWidth: 'none' } : {})
                                                    }}
                                                >
                                                    {monthGoals.length > 0 ? (
                                                        <Box display="flex" flexDirection="column" gap="6px">
                                                            {monthGoals.map((monthGoal, mgi) => (
                                                                <Box key={mgi} className={classes.goalBox}>
                                                                    <Typography 
                                                                        variant='body2'
                                                                        style={{
                                                                            fontFamily: 'Inter',
                                                                            fontSize: '14px',
                                                                            fontWeight: 400,
                                                                            color: '#000000',
                                                                            lineHeight: '150%',
                                                                            letterSpacing: '0px',
                                                                            display: '-webkit-box',
                                                                            WebkitLineClamp: 3,
                                                                            WebkitBoxOrient: 'vertical',
                                                                            overflow: 'hidden',
                                                                            textOverflow: 'ellipsis',
                                                                            wordBreak: 'break-word'
                                                                        }}
                                                                        title={monthGoal.tooltip || monthGoal.title}
                                                                    >
                                                                        {monthGoal.title}
                                                                    </Typography>
                                                                </Box>
                                                            ))}
                                                        </Box>
                                                    ) : (
                                                        <span style={{ color: '#999', fontSize: '14px' }}></span>
                                                    )}
                                                </TableCell>
                                            );
                                        })}
                                    </TableRow>
                                );
                            });
                        })}
                    </TableBody>
                </Table>
            </Box>
        </Paper>
        
        <TaskResultDialog
            open={openPopup}
            onClose={() => setOpenPopup(false)}
            goals={selectedExtraInfo}
        />
        </>
    );
}

