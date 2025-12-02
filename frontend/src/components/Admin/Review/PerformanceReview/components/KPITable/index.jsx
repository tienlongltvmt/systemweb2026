import React from 'react';
import { Box, TextField, IconButton, Typography, Tooltip } from '@material-ui/core';
import { ExpandMore, ChevronRight, Visibility } from '@material-ui/icons';
import InfoOutlinedIcon from '@material-ui/icons/InfoOutlined';
import { withStyles } from '@material-ui/core/styles';
import './index.scss';

const CustomTooltip = withStyles({
    tooltip: {
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 12px',
        width: '210px',
        height: '29px',
        background: 'rgba(0, 95, 175, 0.4)',
        borderRadius: '8px',
        fontSize: '14px',
        color: '#fff',
    },
    arrow: {
        '&::before': {
            backgroundColor: 'rgba(0, 95, 175, 0.4) !important',
            border: 'none',
        },
    },
})(Tooltip);

const KPITable = ({ 
    data, 
    columns,
    currentRound,
    showEvaluationSection = true,
    expandedDepts, 
    expandedMembers, 
    expandedGroups,
    toggleDept,
    toggleMember,
    toggleGroup,
    handleInputChange,
    handleViewReport
}) => {
    const isRound2 = currentRound === 2;
    const isRound3 = currentRound === 3;
    const renderKPIRow = (item, isLastRow = false) => {
        const cellData = [
            { value: item.kpiName, style: { color: '#005FAF', fontWeight: 500 } },
            { value: `${item.weight}%` },
            { value: item.targetValue },
            { value: item.value },
            { value: item.unit },
            { value: `${item.progress}%` },
            { value: item.systemValue },
            { value: item.actualValue },
            { value: `${item.completionRate}%` },
        ];

        // Tính toán inputStartIdx dựa trên số cột thực tế
        let inputStartIdx = 9; // Base columns
        if (showEvaluationSection && (isRound2 || isRound3)) {
            inputStartIdx += 1; // Phase 1 column
        }
        if (showEvaluationSection && isRound3) {
            inputStartIdx += 1; // Phase 2 column
        }

        return (
            <Box key={item.id} className='kpi-row' style={{ ...(minWidth ? { minWidth } : { width: '100%', minWidth: 0 }), ...(isLastRow ? { borderBottom: 'none' } : {}) }}>
                {cellData.map((cell, idx) => (
                    <Box key={idx} style={{ width: columns[idx].width, flex: columns[idx].flex, minWidth: columns[idx].minWidth, maxWidth: columns[idx].maxWidth, ...cell.style }}>
                        {cell.value}
                    </Box>
                ))}
                {showEvaluationSection && (isRound2 || isRound3) && (
                    <Box style={{ width: columns[9].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        {item.phase1Score}%
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                )}
                {showEvaluationSection && isRound3 && (
                    <Box style={{ width: columns[10].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        {item.phase2Score}%
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                )}
                {showEvaluationSection && (
                    <>
                        <Box style={{ width: columns[inputStartIdx].width }}>
                            <TextField
                                value={item.evaluatedValue}
                                onChange={(e) => handleInputChange(item.id, 'evaluatedValue', e.target.value)}
                                variant='outlined'
                                size='small'
                                placeholder='0'
                                style={{ borderRadius: 8 }}
                                inputProps={{ style: { textAlign: 'center' } }}
                            />
                        </Box>
                        <Box style={{ width: columns[inputStartIdx + 1].width }}>
                            <TextField
                                value={item.evaluatedNote}
                                onChange={(e) => handleInputChange(item.id, 'evaluatedNote', e.target.value)}
                                variant='outlined'
                                size='small'
                                placeholder='Ghi chú'
                                fullWidth
                                style={{ borderRadius: 8 }}
                            />
                        </Box>
                    </>
                )}
            </Box>
        );
    };

    const renderGroupSection = (group, isLastGroup = false, lastRowId = null) => {
        const renderGroupKPIRow = (item, isLastItem = false) => {
            const isLastRow = isLastItem && isLastGroup && item.id === lastRowId;
            const cellData = [
                { value: item.kpiName, style: { color: '#005FAF', fontWeight: 500 } },
                { value: `${item.weight}%` },
                { value: item.targetValue },
                { value: item.value },
                { value: item.unit },
                { value: `${item.progress}%` },
                { value: item.systemValue },
                { value: item.actualValue },
                { value: `${item.completionRate}%` },
            ];

            // Tính toán inputStartIdx dựa trên số cột thực tế
            let inputStartIdx = 9; // Base columns
            if (showEvaluationSection && (isRound2 || isRound3)) {
                inputStartIdx += 1; // Phase 1 column
            }
            if (showEvaluationSection && isRound3) {
                inputStartIdx += 1; // Phase 2 column
            }

            return (
                <Box key={item.id} className='kpi-row group-kpi-row' style={{ ...(minWidth ? { minWidth } : { width: '100%', minWidth: 0 }), ...(isLastRow ? { borderBottom: 'none' } : {}) }}>
                    {cellData.map((cell, idx) => (
                        <Box key={idx} style={{ width: columns[idx].width, flex: columns[idx].flex, minWidth: columns[idx].minWidth, maxWidth: columns[idx].maxWidth, ...cell.style }}>
                            {cell.value}
                        </Box>
                    ))}
                    {showEvaluationSection && (isRound2 || isRound3) && (
                        <Box style={{ width: columns[9].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                            {item.phase1Score}%
                            <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                                <InfoOutlinedIcon
                                    style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                                />
                            </CustomTooltip>
                        </Box>
                    )}
                    {showEvaluationSection && isRound3 && (
                        <Box style={{ width: columns[10].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                            {item.phase2Score}%
                            <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                                <InfoOutlinedIcon
                                    style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                                />
                            </CustomTooltip>
                        </Box>
                    )}
                    {showEvaluationSection && (
                        <>
                            <Box style={{ width: columns[inputStartIdx].width }}>
                                <TextField
                                    value={item.evaluatedValue}
                                    onChange={(e) => handleInputChange(item.id, 'evaluatedValue', e.target.value)}
                                    variant='outlined'
                                    size='small'
                                    placeholder='0'
                                    style={{ borderRadius: 8 }}
                                    inputProps={{ style: { textAlign: 'center' } }}
                                />
                            </Box>
                            <Box style={{ width: columns[inputStartIdx + 1].width }}>
                                <TextField
                                    value={item.evaluatedNote}
                                    onChange={(e) => handleInputChange(item.id, 'evaluatedNote', e.target.value)}
                                    variant='outlined'
                                    size='small'
                                    placeholder='Ghi chú'
                                    fullWidth
                                    style={{ borderRadius: 8 }}
                                />
                            </Box>
                        </>
                    )}
                </Box>
            );
        };

        return (
            <Box key={group.id}>
                <Box className='group-header' onClick={() => toggleGroup(group.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    <IconButton size='small'>
                        {expandedGroups[group.id] ? <ExpandMore /> : <ChevronRight />}
                    </IconButton>
                    <Typography style={{ marginLeft: 9 }}>{group.groupName}</Typography>
                </Box>
                {expandedGroups[group.id] && group.items.map((item, idx) => 
                    renderGroupKPIRow(item, idx === group.items.length - 1 && isLastGroup)
                )}
            </Box>
        );
    };

    // Thu thập tất cả các row để xác định row cuối cùng
    const getAllRows = () => {
        const allRows = [];
        data.departments.forEach(dept => {
            if (expandedDepts[dept.id]) {
                // Direct items
                dept.directItems.forEach(item => {
                    allRows.push({ type: 'direct', item, deptId: dept.id });
                });
                // Member groups
                dept.members.forEach(member => {
                    if (expandedMembers[member.id]) {
                        member.groups.forEach(group => {
                            if (expandedGroups[group.id]) {
                                group.items.forEach(item => {
                                    allRows.push({ type: 'group', item, groupId: group.id, memberId: member.id, deptId: dept.id });
                                });
                            }
                        });
                    }
                });
            }
        });
        return allRows;
    };

    const allRows = getAllRows();
    const lastRowId = allRows.length > 0 ? allRows[allRows.length - 1].item.id : null;

    const renderMemberSection = (member, isLastMember = false) => {
        // Tìm group cuối cùng trong member này
        const lastGroupId = member.groups.length > 0 && expandedGroups[member.groups[member.groups.length - 1].id] 
            ? member.groups[member.groups.length - 1].id 
            : null;
        
        return (
            <Box key={member.id}>
                <Box className='member-header' onClick={() => toggleMember(member.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    <Box className='member-title'>
                        <IconButton size='small'>
                            {expandedMembers[member.id] ? <ExpandMore /> : <ChevronRight />}
                        </IconButton>
                        <Typography>{member.name}</Typography>
                    </Box>
                    <Box className='member-stats'>
                        <Typography>
                            Định mức giao: <strong>{member.totalAssignedQuota} giờ</strong>
                        </Typography>
                        <Typography>
                            Định mức thực tế: <strong>{member.totalActualQuota} giờ</strong>
                        </Typography>
                        {member.hasReportLink && (
                            <Box className='report-link' onClick={(e) => { e.stopPropagation(); handleViewReport(member.id); }}>
                                <Visibility />
                                <span>Xem báo cáo</span>
                            </Box>
                        )}
                    </Box>
                </Box>
                {expandedMembers[member.id] && member.groups.map((group, groupIdx) => 
                    renderGroupSection(group, isLastMember && groupIdx === member.groups.length - 1, lastRowId)
                )}
            </Box>
        );
    };

    const renderDepartment = (dept, deptIdx) => {
        // Kiểm tra xem đây có phải department cuối cùng không
        const isLastDept = deptIdx === data.departments.length - 1;
        // Tìm member cuối cùng trong department này
        const lastMemberId = dept.members.length > 0 && expandedMembers[dept.members[dept.members.length - 1].id]
            ? dept.members[dept.members.length - 1].id
            : null;
        
        return (
            <Box key={dept.id}>
                <Box className='department-header' onClick={() => toggleDept(dept.id)} style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    <IconButton size='small'>
                        {expandedDepts[dept.id] ? <ExpandMore /> : <ChevronRight />}
                    </IconButton>
                    <Typography>{dept.name}</Typography>
                </Box>
                {expandedDepts[dept.id] && (
                    <>
                        {dept.directItems.map((item, idx) => {
                            // Row cuối cùng nếu: là direct item cuối cùng và không có members, hoặc là direct item cuối cùng và là dept cuối cùng và không có members
                            const isLastDirectItem = idx === dept.directItems.length - 1;
                            const hasNoMembers = !dept.members || dept.members.length === 0;
                            const isLastRow = isLastDirectItem && hasNoMembers && isLastDept && item.id === lastRowId;
                            return renderKPIRow(item, isLastRow);
                        })}
                        {dept.members.map((member, memberIdx) => 
                            renderMemberSection(member, isLastDept && memberIdx === dept.members.length - 1)
                        )}
                    </>
                )}
            </Box>
        );
    };

    console.log('data', data)
    // Tính toán chỉ số cột dựa trên việc có hiển thị phần đánh giá hay không
    const baseColumns = 9; // Số cột cơ bản
    const phase1Column = showEvaluationSection && (isRound2 || isRound3) ? 1 : 0;
    const phase2Column = showEvaluationSection && isRound3 ? 1 : 0;
    const evaluationColumns = showEvaluationSection ? 2 : 0; // 2 cột: giá trị đánh giá và nội dung đánh giá
    
    const headerEndIdx = baseColumns + phase1Column + phase2Column;
    const inputStartIdx = baseColumns + phase1Column + phase2Column;
    const groupTitle = showEvaluationSection 
        ? (isRound3 ? 'Phê duyệt' : isRound2 ? 'Đánh giá lần 2' : 'Đánh giá lần 1')
        : '';
    
    // Tính toán minWidth dựa trên số cột hiển thị
    // Khi không có phần đánh giá: không set minWidth để table vừa màn hình
    // Khi có phần đánh giá: set minWidth để có scroll ngang khi cần
    let minWidth;
    if (showEvaluationSection) {
        const totalColumns = baseColumns + phase1Column + phase2Column + evaluationColumns;
        const baseWidth = 770;
        const columnWidth = 70;
        const calculatedWidth = baseWidth + (totalColumns - baseColumns) * columnWidth;
        minWidth = `clamp(${calculatedWidth}px, calc(100vw * ${calculatedWidth * 2} / 1920), ${calculatedWidth * 2}px)`;
    } else {
        // Không set minWidth, để table tự fit vào container
        minWidth = undefined;
    }

    return (
        <Box className='kpi-table-container'>
            <Box className='table-header'>
                <Box className='header-row-1' style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                    {columns.slice(0, headerEndIdx).map((col) => (
                        <Box
                            key={col.key}
                            className='header-cell'
                            style={{
                                width: col.width,
                                flex: col.flex,
                                minWidth: col.minWidth,
                                maxWidth: col.maxWidth,
                                textAlign: col.key === 'name' ? 'left' : 'center',
                            }}
                        >
                            {col.label}
                        </Box>
                    ))}
                    {showEvaluationSection && (
                        <Box className='header-group' style={{ flex: 1 }}>
                            <Box className='group-title'>{groupTitle}</Box>
                            <Box className='group-children'>
                                {columns[inputStartIdx] && (
                                    <Box style={{ width: columns[inputStartIdx].width }}>
                                        {columns[inputStartIdx].label}
                                    </Box>
                                )}
                                {columns[inputStartIdx + 1] && (
                                    <Box style={{ width: columns[inputStartIdx + 1].width }}>
                                        {columns[inputStartIdx + 1].label}
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    )}
                </Box>
            </Box>

            <Box className='table-body' style={minWidth ? { minWidth } : { width: '100%', minWidth: 0 }}>
                {data.departments.map((dept, idx) => renderDepartment(dept, idx))}
            </Box>
        </Box>
    );
};

export default KPITable;
