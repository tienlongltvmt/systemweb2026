import React, { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';

import {
    Box,
    Paper,
    IconButton,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
} from '@material-ui/core';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';

import InputSearchComponent from '@commons/InputSearchComponent';
import TypographySystem from '@newCommon/Typography';
import Checkbox from '@newCommon/Checkbox';

import NumberField from './NumberField';

import { COMPONENT_TYPE } from '@constants/options';


const groups = [
    {
        id: 'g1',
        title: 'MT.2025.001 - Golive hệ sinh thái SUPPER APP EWH',
        items: [
            {
                id: 'i1',
                title: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của',
                trongSo: '10%',
                chiTieu: '100%',
                giaTri: '200',
                dvt: 'tỷ',
                tongGiaTri: '150',
                alert: true,
            },
            {
                id: 'i2',
                title: 'Tỷ lệ downtime ngoài kế hoạch máy chủ',
                trongSo: '20%',
                chiTieu: '100%',
                giaTri: '4',
                dvt: 'lần',
                tongGiaTri: '3',
                alert: true,
            },
            {
                id: 'i3',
                title: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trong cũ',
                trongSo: '30%',
                chiTieu: '100%',
                giaTri: '300',
                dvt: 'lần',
                tongGiaTri: '300',
            },
            {
                id: 'i4',
                title: 'Tỷ lệ hoàn thành các hạng mục dự án CNTT theo time',
                trongSo: '25%',
                chiTieu: '100%',
                giaTri: '0',
                dvt: 'lần',
                tongGiaTri: '98%',
            },
        ],
    },
    {
        id: 'g2',
        title: 'MT.2025.002 - Golive hệ sinh thái SUPPER APP EWH',
        items: [],
    },
    {
        id: 'g3',
        title: 'MT.2025.003 - Golive hệ sinh thái SUPPER APP EWH',
        items: [],
    },
];

const employees = [
    { id: 'e1', name: 'Nguyễn Diệu', role: 'Trưởng phòng' },
    { id: 'e2', name: 'Nguyễn Tuấn Anh', role: 'Phó phòng' },
    { id: 'e3', name: 'Trà Phương', role: 'Chuyên viên' },
    { id: 'e4', name: 'Thanh Tùng', role: 'Chuyên viên' },
    { id: 'e5', name: 'Nguyễn Văn A', role: 'Chuyên viên' },
    { id: 'e6', name: 'Lê Văn C', role: 'Chuyên viên' },
];

export default function TableTargetAllocation() {
    const rightTableRef = useRef(null);
    const leftTableRef = useRef(null);
    const isDisabled = useState(true);

    // State để quản lý expanded/collapsed cho từng group
    const [expandedGroups, setExpandedGroups] = useState(() => {
        // Mặc định tất cả groups đều expanded
        const initialExpanded = {};
        groups.forEach((g) => {
            initialExpanded[g.id] = true;
        });
        return initialExpanded;
    });

    const {
        control,
        getValues,
        setValue,
        trigger,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {}
    });

    // Handler để toggle expand/collapse group
    const handleToggleGroup = (groupId) => {
        setExpandedGroups((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

    // Hàm helper để kiểm tra nếu Tổng giá trị < Giá trị
    const shouldShowWarning = (giaTri, tongGiaTri) => {
        // Parse giá trị (loại bỏ ký tự không phải số, dấu chấm, dấu phẩy)
        const parseValue = (val) => {
            if (!val || val === '') return 0;
            // Nếu có dấu %, loại bỏ % và parse
            const cleanVal = String(val).replace(/%/g, '').trim();
            const num = parseFloat(cleanVal);
            return isNaN(num) ? 0 : num;
        };

        const giaTriNum = parseValue(giaTri);
        const tongGiaTriNum = parseValue(tongGiaTri);

        // Chỉ hiển thị cảnh báo nếu cả 2 giá trị đều hợp lệ và tổng giá trị < giá trị
        return giaTriNum > 0 && tongGiaTriNum < giaTriNum;
    };

    // synchronize vertical scroll (optional)
    const handleRightScroll = (e) => {
        if (leftTableRef.current) {
            leftTableRef.current.scrollTop = e.target.scrollTop;
        }
    };

    const handleLeftScroll = (e) => {
        if (rightTableRef.current) {
            rightTableRef.current.scrollTop = e.target.scrollTop;
        }
    };

    return (
        <Box className='ta-page'>
            {/* searches for left and right */}
            <Box className='ta-searches-row'>
                <Box className='searches-left'>
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ color: '#677383', fontSize: '12px' }}
                    >
                        Mục tiêu / chỉ tiêu
                    </TypographySystem>

                    <Box width={228}>
                        <InputSearchComponent isNoLabel placeholder='Từ khoá tìm kiếm' />
                    </Box>
                </Box>

                <Box className='searches-right'>
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ color: '#677383', fontSize: '12px' }}
                    >
                        Tìm kiếm nhân sự để giao chỉ tiêu
                    </TypographySystem>

                    <Box width={228}>
                        <InputSearchComponent isNoLabel placeholder='Tên hoặc mã nhân viên' />
                    </Box>
                </Box>
            </Box>

            <Paper elevation={0} className='ta-table-wrap'>
                {/* LEFT: mục tiêu */}
                <Box
                    className='ta-left-table-container'
                    ref={leftTableRef}
                    onScroll={handleLeftScroll}
                    style={{ maxHeight: 520, overflowY: 'auto' }}
                >
                    <Table className='ta-table' stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 420 }}
                                >
                                    <TypographySystem variant='contentMedium' tag='p'>
                                        Chỉ tiêu chuyên môn
                                    </TypographySystem>
                                </TableCell>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 80 }}
                                >
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Trọng số
                                    </TypographySystem>
                                </TableCell>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 80 }}
                                >
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Chỉ tiêu
                                    </TypographySystem>
                                </TableCell>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 80 }}
                                >
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Giá trị
                                    </TypographySystem>
                                </TableCell>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 80 }}
                                >
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        ĐVT
                                    </TypographySystem>
                                </TableCell>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 100 }}
                                >
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Tổng giá trị
                                    </TypographySystem>
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {groups.map((g) => (
                                <React.Fragment key={g.id}>
                                    <TableRow>
                                        <TableCell className='ta-section-header-row' colSpan={6}>
                                            <Box
                                                display={'flex'}
                                                alignItems={'center'}
                                                style={{ gap: '8px' }}
                                            >
                                                <IconButton 
                                                    size='small'
                                                    onClick={() => handleToggleGroup(g.id)}
                                                >
                                                    {expandedGroups[g.id] ? (
                                                        <ExpandMoreIcon fontSize='small' />
                                                    ) : (
                                                        <ChevronRightIcon fontSize='small' />
                                                    )}
                                                </IconButton>

                                                <Box
                                                    style={{
                                                        flex: 1,
                                                        width: 0,
                                                        overflow: 'hidden'
                                                    }}
                                                >
                                                    <TypographySystem
                                                        variant='contentMedium'
                                                        tag='p'
                                                        style={{ 
                                                            fontWeight: 600,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                            width: '100%',
                                                            margin: 0
                                                        }}
                                                        title={g.title}
                                                    >
                                                        {g.title}
                                                    </TypographySystem>
                                                </Box>
                                            </Box>
                                        </TableCell>
                                    </TableRow>

                                    {expandedGroups[g.id] && g.items.map((it) => (
                                        <TableRow key={it.id}>
                                            <TableCell
                                                className='ta-td-cell'
                                                style={{ paddingLeft: 36 }}
                                            >
                                                <Box
                                                    style={{
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap',
                                                        width: '100%'
                                                    }}
                                                    title={it.title}
                                                >
                                                    <TypographySystem 
                                                        variant='label' 
                                                        tag='p'
                                                        style={{
                                                            margin: 0,
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: 'nowrap',
                                                            width: '100%'
                                                        }}
                                                    >
                                                        {it.title}
                                                    </TypographySystem>
                                                </Box>
                                            </TableCell>
                                            <TableCell className='ta-td-cell'>
                                                <TypographySystem
                                                    variant='label'
                                                    tag='p'
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    {it.trongSo}
                                                </TypographySystem>
                                            </TableCell>
                                            <TableCell className='ta-td-cell'>
                                                <TypographySystem
                                                    variant='label'
                                                    tag='p'
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    {it.chiTieu}
                                                </TypographySystem>
                                            </TableCell>
                                            <TableCell className='ta-td-cell'>
                                                <TypographySystem
                                                    variant='label'
                                                    tag='p'
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    {it.giaTri}
                                                </TypographySystem>
                                            </TableCell>
                                            <TableCell className='ta-td-cell'>
                                                <TypographySystem
                                                    variant='label'
                                                    tag='p'
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    {it.dvt}
                                                </TypographySystem>
                                            </TableCell>
                                            <TableCell className='ta-td-cell'>
                                                <Box
                                                    display='flex'
                                                    alignItems='center'
                                                    justifyContent={'center'}
                                                    style={{gap: '6px'}}
                                                >
                                                    <TypographySystem
                                                        variant='label'
                                                        tag='p'
                                                        style={{ textAlign: 'center' }}
                                                    >
                                                        {it.tongGiaTri}
                                                    </TypographySystem>

                                                    {shouldShowWarning(it.giaTri, it.tongGiaTri) && (
                                                        <Box 
                                                            title='Giá trị hiện tại đang thấp hơn Giá trị giao'
                                                            style={{transform: 'translateY(3px)'}}
                                                        >
                                                            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                                                <path d="M4.98703 8.25699C6.73804 5.1524 7.61355 3.6001 9 3.6001C10.3864 3.6001 11.262 5.15239 13.013 8.25699L13.2312 8.64386C14.6863 11.2238 15.4138 12.5137 14.7562 13.4569C14.0987 14.4001 12.4719 14.4001 9.2182 14.4001H8.7818C5.52814 14.4001 3.9013 14.4001 3.24375 13.4569C2.58621 12.5137 3.31375 11.2238 4.76883 8.64386L4.98703 8.25699Z" stroke="#EE0000" stroke-width="1.5"/>
                                                                <path d="M9 6.6001V9.6001" stroke="#EE0000" stroke-width="1.5" stroke-linecap="round"/>
                                                                <ellipse cx="9.00039" cy="11.4" rx="0.6" ry="0.6" fill="#EE0000"/>
                                                            </svg>
                                                        </Box>
                                                    )}
                                                </Box>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </React.Fragment>
                            ))}

                            {/* Personal target row title */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                    >
                                        Chỉ tiêu cá nhân
                                    </TypographySystem>

                                    <TypographySystem 
                                        variant='contentMedium'
                                        tag='p'
                                        style={{
                                            fontSize: '12px',
                                            fontStyle: 'italic',
                                            color: '#677383',
                                            fontWeight: 400
                                        }}
                                    >
                                        Tích chọn loại chỉ tiêu mong muốn
                                    </TypographySystem>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Box>

                {/* RIGHT: employees */}
                <Box
                    className='ta-right-table-viewport'
                    ref={rightTableRef}
                    onScroll={handleRightScroll}
                    style={{ maxHeight: 520 }}
                >
                    <Table className='ta-table'>
                        <TableHead>
                            <TableRow>
                                {employees.map((emp) => (
                                    <TableCell
                                        key={emp.id}
                                        className='ta-thead-cell ta-sticky-header'
                                        style={{ minWidth: 180, textAlign: 'center' }}
                                    >
                                        <Box>
                                            <TypographySystem
                                                variant='contentMedium'
                                                tag='p'
                                                style={{ textAlign: 'center' }}
                                            >
                                                {emp.name}
                                            </TypographySystem>
                                        </Box>

                                        <Box className='ta-small-gray'>
                                            <TypographySystem
                                                variant='contentMedium'
                                                tag='p'
                                                style={{
                                                    textAlign: 'center',
                                                    fontSize: '12px',
                                                    color: '#7C8694',
                                                }}
                                            >
                                                {emp.role}
                                            </TypographySystem>
                                        </Box>
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {/* group headers + detail rows, khớp với bên trái */}
                            {groups.map((g, groupIndex) => (
                                <React.Fragment key={`g-right-${g.id}`}>
                                    {/* spacer/header row cho từng group */}
                                    <TableRow>
                                        {employees.map((emp) => (
                                            <TableCell
                                                key={`${g.id}-${emp.id}-header`}
                                                className='ta-section-header-row'
                                            />
                                        ))}
                                    </TableRow>

                                    {/* các dòng chi tiết tương ứng với từng group */}
                                    {expandedGroups[g.id] && g.items.map((it, rowIndex) => (
                                        <TableRow key={`r-${g.id}-${it.id}`}>
                                            {employees.map((emp) => {
                                                const fieldName = `amount_${g.id}_${it.id}_${emp.id}`;
                                                const isZeroValue = String(it.giaTri) === '0';

                                                return (
                                                    <TableCell
                                                        key={`${g.id}-${it.id}-${emp.id}`}
                                                        className='ta-td-cell'
                                                        style={{ textAlign: 'center' }}
                                                    >
                                                        {/* show number or check */}
                                                        {isZeroValue ? (
                                                            <Checkbox 
                                                                color='primary'
                                                                label='Giao chỉ tiêu'
                                                                showLabel={true}
                                                                justifyContent='center'
                                                                disabled={isDisabled}
                                                                labelStyle={{
                                                                    fontSize: '14px',
                                                                    color: '#151515',
                                                                    fontWeight: 400,
                                                                }}
                                                                restStyle={{padding: 0}}
                                                            />
                                                        ) : (
                                                            <NumberField
                                                                control={control}
                                                                name={fieldName}
                                                                center
                                                                placeholder='Nhập giá trị giao'
                                                                disabled={isDisabled}
                                                            />
                                                        )}
                                                    </TableCell>
                                                );
                                            })}
                                        </TableRow>
                                    ))}
                                </React.Fragment>
                            ))}

                            {/* footer row with checkbox groups per employee */}
                            <TableRow>
                                {/* <Box mt={3}> */}
                                    {employees.map((emp) => (
                                        <TableCell key={`footer-${emp.id}`}>
                                            <Box style={{ display: 'flex', justifyContent: 'center' }}>
                                                <Box className='ta-column-footer-box'>
                                                    <Checkbox 
                                                        label='Quản lý'
                                                        showLabel={true}
                                                        justifyContent='center'
                                                        disabled={isDisabled}
                                                        labelStyle={{
                                                            fontSize: '14px',
                                                            color: '#151515',
                                                            fontWeight: 400,
                                                        }}
                                                        restStyle={{padding: 0}}
                                                    />

                                                    <Checkbox 
                                                        label='Nhân viên'
                                                        showLabel={true}
                                                        justifyContent='center'
                                                        disabled={isDisabled}
                                                        labelStyle={{
                                                            fontSize: '14px',
                                                            color: '#151515',
                                                            fontWeight: 400,
                                                        }}
                                                        restStyle={{padding: 0}}
                                                    />
                                                </Box>
                                            </Box>
                                        </TableCell>
                                    ))}
                                {/* </Box> */}
                            </TableRow>
                        </TableBody>
                    </Table>
                </Box>
            </Paper>
        </Box>
    );
}
