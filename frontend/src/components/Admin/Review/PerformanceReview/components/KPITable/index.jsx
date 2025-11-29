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
    const renderKPIRow = (item) => {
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

        const inputStartIdx = isRound3 ? 11 : isRound2 ? 10 : 9;

        return (
            <Box key={item.id} className='kpi-row' style={{ minWidth }}>
                {cellData.map((cell, idx) => (
                    <Box key={idx} style={{ width: columns[idx].width, ...cell.style }}>
                        {cell.value}
                    </Box>
                ))}
                {(isRound2 || isRound3) && (
                    <Box style={{ width: columns[9].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        {item.phase1Score}%
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                )}
                {isRound3 && (
                    <Box style={{ width: columns[10].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                        {item.phase2Score}%
                        <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                            <InfoOutlinedIcon
                                style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                            />
                        </CustomTooltip>
                    </Box>
                )}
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
            </Box>
        );
    };

    const renderGroupSection = (group) => {
        const renderGroupKPIRow = (item) => {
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

            const inputStartIdx = isRound3 ? 11 : isRound2 ? 10 : 9;

            return (
                <Box key={item.id} className='kpi-row group-kpi-row' style={{ minWidth }}>
                    {cellData.map((cell, idx) => (
                        <Box key={idx} style={{ width: columns[idx].width, ...cell.style }}>
                            {cell.value}
                        </Box>
                    ))}
                    {(isRound2 || isRound3) && (
                        <Box style={{ width: columns[9].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                            {item.phase1Score}%
                            <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                                <InfoOutlinedIcon
                                    style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                                />
                            </CustomTooltip>
                        </Box>
                    )}
                    {isRound3 && (
                        <Box style={{ width: columns[10].width, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                            {item.phase2Score}%
                            <CustomTooltip title='Đồng ý với mức chi tiêu này' placement='top' arrow>
                                <InfoOutlinedIcon
                                    style={{ fontSize: 16, color: '#005FAF', cursor: 'pointer' }}
                                />
                            </CustomTooltip>
                        </Box>
                    )}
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
                </Box>
            );
        };

        return (
            <Box key={group.id}>
                <Box className='group-header' onClick={() => toggleGroup(group.id)} style={{ minWidth }}>
                    <IconButton size='small'>
                        {expandedGroups[group.id] ? <ExpandMore /> : <ChevronRight />}
                    </IconButton>
                    <Typography style={{ marginLeft: 9 }}>{group.groupName}</Typography>
                </Box>
                {expandedGroups[group.id] && group.items.map((item) => renderGroupKPIRow(item))}
            </Box>
        );
    };

    const renderMemberSection = (member) => (
        <Box key={member.id}>
            <Box className='member-header' onClick={() => toggleMember(member.id)} style={{ minWidth }}>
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
            {expandedMembers[member.id] && member.groups.map((group) => renderGroupSection(group))}
            {expandedMembers[member.id] && member.groups.length > 0 && (
                <Box className='member-divider' />
            )}
        </Box>
    );

    const renderDepartment = (dept) => (
        <Box key={dept.id}>
            <Box className='department-header' onClick={() => toggleDept(dept.id)} style={{ minWidth }}>
                <IconButton size='small'>
                    {expandedDepts[dept.id] ? <ExpandMore /> : <ChevronRight />}
                </IconButton>
                <Typography>{dept.name}</Typography>
            </Box>
            {expandedDepts[dept.id] && (
                <>
                    {dept.directItems.map((item) => renderKPIRow(item))}
                    {dept.members.map((member) => renderMemberSection(member))}
                </>
            )}
        </Box>
    );

    const headerEndIdx = isRound3 ? 11 : isRound2 ? 10 : 9;
    const inputStartIdx = isRound3 ? 11 : isRound2 ? 10 : 9;
    const groupTitle = isRound3 ? 'Phê duyệt' : isRound2 ? 'Đánh giá lần 2' : 'Đánh giá lần 1';
    const minWidth = isRound3 ? 'clamp(860px, calc(100vw * 1720 / 1920), 1720px)' : isRound2 ? 'clamp(815px, calc(100vw * 1630 / 1920), 1630px)' : 'clamp(770px, calc(100vw * 1540 / 1920), 1540px)';

    return (
        <Box className='kpi-table-container'>
            <Box className='table-header'>
                <Box className='header-row-1' style={{ minWidth }}>
                    {columns.slice(0, headerEndIdx).map((col) => (
                        <Box
                            key={col.key}
                            className='header-cell'
                            style={{
                                width: col.width,
                                textAlign: col.key === 'name' ? 'left' : 'center',
                            }}
                        >
                            {col.label}
                        </Box>
                    ))}
                    <Box className='header-group' style={{ flex: 1 }}>
                        <Box className='group-title'>{groupTitle}</Box>
                        <Box className='group-children'>
                            <Box style={{ width: columns[inputStartIdx].width }}>
                                {columns[inputStartIdx].label}
                            </Box>
                            <Box style={{ width: columns[inputStartIdx + 1].width }}>
                                {columns[inputStartIdx + 1].label}
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </Box>

            <Box className='table-body' style={{ minWidth }}>
                {data.departments.map((dept) => renderDepartment(dept))}
            </Box>
        </Box>
    );
};

export default KPITable;
