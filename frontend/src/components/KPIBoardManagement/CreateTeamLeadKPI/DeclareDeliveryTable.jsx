import React, { useRef, useState, useEffect } from 'react';
import { useMediaQuery } from '@mui/material';
import { Box, Typography, Button, Collapse, Paper, TextField } from '@mui/material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import InputSearchComponent from '@commons/InputSearchComponent';
import { TruncateText } from '@helpers';
import { useDispatch, useSelector } from 'react-redux';
import TextFieldDefaultV2 from '../CreatePersonalKPI/TextFieldDefaultV2.jsx';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { updateRatioKpi } from '@services/actions/teamLeaderKpiAction';
import { getUserInfoAruze } from '@commons/storage';
import Popup from './Popup.jsx';

export default function DeclareDeliveryTable(props) {
    // const { control } = useForm({ resolver: yupResolver() });
    const {
        control,
        getValues,
        watch,
        trigger,
        reset,
        formState: { errors },
    } = useForm({
        resolver: yupResolver({}),
        mode: 'onBlur',
    });
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const { textSearch, setTextSearch, getListMainLeft, rootId, year, month } = props;

    const mainLeftData = useSelector((state) => state?.teamLeader?.mainLeftData) || [];
    const listEmployee = useSelector((state) => state?.teamLeader?.listEmployee) || [];
    const [localData, setLocalData] = useState(mainLeftData);

    const [openRows, setOpenRows] = useState({});
    const [popupOpen, setPopupOpen] = useState(false);
    const [selectedData, setSelectedData] = useState(null);
    const isMobile = useMediaQuery('(max-width: 1023px)');
    const toggleRow = (id) => setOpenRows((p) => ({ ...p, [id]: !p[id] }));

    const leftRef = useRef(null);
    const rightRef = useRef(null);
    const syncLeft = (e) => {
        if (rightRef.current) rightRef.current.scrollTop = e.currentTarget.scrollTop;
    };
    const syncRight = (e) => {
        if (leftRef.current) leftRef.current.scrollTop = e.currentTarget.scrollTop;
    };

    useEffect(() => {
        setLocalData(mainLeftData || []);
    }, [mainLeftData]);

    // column widths
    const weightColWidthPx = 100;
    const targetColWidthPx = 100;
    const employeeColWidthPx = 140;
    const rightMinWidth =
        weightColWidthPx + targetColWidthPx + listEmployee?.length * employeeColWidthPx;
    const colSeparator = '1px solid #E3E3E3';
    const groupRowHeight = 44; // ensure left and right group rows are same height

    const handleChange = (parentId, childId, field, value) => {
        setLocalData((prev) =>
            prev.map((parent) =>
                parent.id === parentId
                    ? {
                          ...parent,
                          children: parent.children.map((child) =>
                              child.id === childId ? { ...child, [field]: value } : child
                          ),
                      }
                    : parent
            )
        );
    };

    const handleBlur = async (parentId, childId, field, value) => {
        const params = {
            login: userInfo.login,
            id: Number(rootId),
            params: {
                data: {
                    objective_month_item_id: parentId,
                    assign_ratio: value,
                    kpi_id: childId,
                },
            },
        };
        dispatch(updateRatioKpi({ params, callback: getListMainLeft }));
    };

    const onClickCreateBG = () => {
        history.push(
            `${PATH_ROUTE.createPersonalKPI}?year=${year}&month=${month}&type=assign-config&id=${rootId}&hook=add&state=draft&isFromTeamLead=true`
        );
    };

    const handleShowPopup = (rowData, childData, empData) => {
        setSelectedData({ row: rowData, child: childData, employee: empData });
        setPopupOpen(true);
    };

    const handleClosePopup = () => {
        setPopupOpen(false);
        setSelectedData(null);
    };

    const handleSavePopup = (formData) => {
        // Logic xử lý save popup
        console.log('Save popup data:', {
            selectedData,
            formData,
        });
        handleClosePopup();
    };

    return (
        <>
        <Box className='declare-delivery-table'>
                <Box className='grid-layout'>
                    {/* LEFT FIXED PANEL */}
                    <Paper
                        elevation={0}
                        sx={{
                            maxHeight: '70vh',
                            overflowY: 'auto',
                            borderRight: '1px solid #E3E3E3',
                        }}
                        onScroll={syncLeft}
                        ref={leftRef}
                    >
                        {/* Sticky row 1: KPI + Search */}
                        <Box
                            sx={{
                                position: 'sticky',
                                top: 0,
                                zIndex: 2,
                                background: '#fff',
                                height: 119,
                                display: 'flex',
                                alignItems: 'start',
                                paddingRight: 2,
                                paddingTop: '10px',
                            }}
                        >
                            <Box
                                className='wrap-search'
                            >
                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        fontWeight: 500,
                                        color: '#677383',
                                        fontFamily: 'Inter',
                                    }}
                                >
                                    Mục tiêu / KPI
                                </Typography>
                                <Box sx={{ width: '229px' }}>
                                    <InputSearchComponent
                                        name='contentSearch'
                                        error=''
                                        control={control}
                                        placeholder='Từ khoá tìm kiếm'
                                        value={textSearch}
                                        setValue={setTextSearch}
                                        handleSearch={getListMainLeft}
                                        isNoLabel
                                    />
                                </Box>
                            </Box>
                        </Box>

                        {/* CONTENT LEFT: chỉ KPI */}
                        <Box
                            className='row-parent'
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '12px',
                            }}
                        >
                            {Array.isArray(localData) &&
                                localData?.length > 0 &&
                                localData?.map((row) => (
                                    <Box key={row.id}>
                                        {/* Group row */}
                                        <Box
                                            sx={{
                                                background: '#F2F6FA',
                                                display: 'grid',
                                                gridTemplateColumns: '1fr',
                                                borderBottom: 'none',
                                                minHeight: groupRowHeight,
                                                borderRadius: '12px 0 0 12px',
                                            }}
                                        >
                                            <Box
                                                sx={{
                                                    px: '12px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '16px',
                                                    minHeight: groupRowHeight,
                                                    lineHeight: `${groupRowHeight}px`,
                                                    minWidth: 0,
                                                }}
                                                className='lv1'
                                            >
                                                <Box
                                                        onClick={() => toggleRow(row.id)}
                                                    sx={{ cursor: 'pointer' }}
                                                    >
                                                        {openRows[row.id] ? (
                                                            <svg
                                                                width='20'
                                                                height='21'
                                                                viewBox='0 0 20 21'
                                                                fill='none'
                                                                xmlns='http://www.w3.org/2000/svg'
                                                            style={{ transform: 'translateY(5px)' }}
                                                            >
                                                                <path
                                                                    d='M14.6666 8.5L9.99992 12.5L5.33325 8.5'
                                                                    stroke='#151515'
                                                                    strokeWidth='1.5'
                                                                    strokeLinecap='round'
                                                                    strokeLinejoin='round'
                                                                />
                                                            </svg>
                                                        ) : (
                                                            <svg
                                                                width='20'
                                                                height='21'
                                                                viewBox='0 0 20 21'
                                                                fill='none'
                                                                xmlns='http://www.w3.org/2000/svg'
                                                            style={{ transform: 'translateY(5px)' }}
                                                            >
                                                                <path
                                                                    d='M8 5.83301L12 10.4997L8 15.1663'
                                                                    stroke='#151515'
                                                                    strokeWidth='1.5'
                                                                    strokeLinecap='round'
                                                                    strokeLinejoin='round'
                                                                />
                                                            </svg>
                                                        )}
                                                    </Box>

                                                 <TruncateText
                                                     text={row.name}
                                                     maxLength={isMobile ? 35 : 65}
                                                     styleTitle={{
                                                         color: '#151515',
                                                         fontSize: 14,
                                                         fontWeight: 600,
                                                     }}
                                                 />
                                            </Box>
                                        </Box>

                                        {/* Children KPI rows - only KPI text */}
                                        <Collapse
                                            in={openRows[row.id]}
                                            timeout='auto'
                                            unmountOnExit
                                        >
                                            {Array.isArray(row?.children) &&
                                                row?.children?.length > 0 &&
                                                row?.children?.map((child) => (
                                                    <Box
                                                        key={child.id}
                                                        sx={{
                                                            display: 'grid',
                                                            gridTemplateColumns: '1fr',
                                                        }}
                                                    >
                                                        <Box
                                                            className='kpi-item'
                                                            sx={{
                                                                borderBottom: '1px dashed #B3CFE7',
                                                                p: '0',
                                                                height: '48px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                            }}
                                                        >
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '8px',
                                                                    pl: '50px',
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        width: 32,
                                                                        height: 22,
                                                                        borderRadius: '6px',
                                                                        bgcolor: '#99BFDF',
                                                                        color: '#fff',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        fontSize: 12,
                                                                        fontWeight: 500,
                                                                        fontFamily: 'Inter',
                                                                        mr: '8px',
                                                                        flexShrink: 0
                                                                    }}
                                                                >
                                                                    KPI
                                                                </Typography>

                                                                 <TruncateText
                                                                     text={child.name}
                                                                     maxLength={isMobile ? 35 : 65}
                                                                     showTooltip
                                                                     styleTitle={{
                                                                         fontSize: 14,
                                                                         fontWeight: 400,
                                                                         color: '#151515',
                                                                     }}
                                                                 />
                                                            </Box>
                                                        </Box>
                                                    </Box>
                                                ))}
                                        </Collapse>
                                    </Box>
                                ))}
                        </Box>
                    </Paper>

                    {/* RIGHT SCROLLABLE EMPLOYEE PANEL */}
                    <Paper elevation={0} sx={{ maxHeight: '70vh', overflow: 'hidden' }}>
                        {/* wrapper scroll ngang */}
                        <Box sx={{ overflowX: 'hidden' }}>
                            {/* content scroll dọc */}
                            <Box
                                sx={{ maxHeight: '70vh', overflowY: 'auto', overflowX: 'hidden' }}
                                onScroll={syncRight}
                                ref={rightRef}
                            >
                                {/* Sticky row 1: instruction */}
                                <Box
                                    sx={{
                                        position: 'sticky',
                                        top: 0,
                                        zIndex: 3,
                                        background: '#fff',
                                        height: 47,
                                        display: 'flex',
                                        alignItems: 'center',
                                        borderBottom: '1px solid #E3E3E3',
                                        padding: '0 12px',
                                    }}
                                >
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 2,
                                            width: '100%',
                                        }}
                                    >
                                        <Typography
                                            sx={{
                                                fontSize: 12,
                                                fontStyle: 'italic',
                                                color: '#151515',
                                                flex: 1,
                                            }}
                                        >
                                            * Nhân viên chưa có KPI, di chuột vào ô trống để giao
                                        </Typography>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Box
                                                sx={{
                                                    width: 16,
                                                    height: 16,
                                                    borderRadius: '50%',
                                                    bgcolor: '#005FAF',
                                                    border: '1px solid #005FAF',
                                                }}
                                            />
                                            <Typography sx={{ fontSize: 14, color: '#005FAF' }}>
                                                Đã tạo
                                            </Typography>
                                            <Box
                                                sx={{
                                                    width: 16,
                                                    height: 16,
                                                    borderRadius: '50%',
                                                    border: '1px solid #E3E3E3',
                                                }}
                                            />
                                            <Typography sx={{ fontSize: 14, color: '#7C8694' }}>
                                                Chưa tạo
                                            </Typography>
                                        </Box>
                                    </Box>
                                </Box>

                                {/* content wrapper: LeftFixed + RightScroll share same horizontal scroll */}
                                <Box sx={{ display: 'flex' }}>
                                    {/* LeftFixed column (sticky) */}
                                    <Box
                                        sx={{
                                            width: weightColWidthPx + targetColWidthPx,
                                            position: 'sticky',
                                            left: 0,
                                            zIndex: 3,
                                            background: '#fff',
                                            borderRight: colSeparator,
                                        }}
                                    >
                                        {/* header left */}
                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: `${weightColWidthPx}px ${targetColWidthPx}px`,
                                                gridTemplateRows: '36px 36px',
                                                alignItems: 'center',
                                                borderBottom: 'none',
                                            }}
                                        >
                                            <Typography
                                                sx={{
                                                    gridColumn: 1,
                                                    gridRow: '1 / span 2',
                                                    textAlign: 'center',
                                                    fontSize: 14,
                                                    color: '#151515',
                                                    fontWeight: 500,
                                                    borderRight: colSeparator,
                                                    lineHeight: '72px',
                                                }}
                                            >
                                                Trọng số
                                            </Typography>
                                            <Typography
                                                sx={{
                                                    gridColumn: 2,
                                                    gridRow: '1 / span 2',
                                                    textAlign: 'center',
                                                    fontSize: 14,
                                                    color: '#151515',
                                                    fontWeight: 500,
                                                    lineHeight: '72px',
                                                }}
                                            >
                                                Chỉ tiêu
                                            </Typography>
                                        </Box>
                                        {/* rows left */}
                                        <Box
                                            className='row-children'
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '12px',
                                            }}
                                        >
                                            {Array.isArray(localData) &&
                                                localData?.length > 0 &&
                                                localData?.map((row) => (
                                                    <Box key={`lf-${row.id}`}>
                                                        <Box
                                                            sx={{
                                                                background: '#F2F6FA',
                                                                minHeight: groupRowHeight,
                                                                borderBottom: 'none',
                                                            }}
                                                        />
                                                <Collapse
                                                    in={openRows[row.id]}
                                                    timeout='auto'
                                                    unmountOnExit
                                                >
                                                            {Array.isArray(row?.children) &&
                                                                row?.children?.length > 0 &&
                                                                row?.children?.map((child) => (
                                                                    <Box
                                                                        key={`lf-r-${child.id}`}
                                                                        sx={{
                                                                            display: 'grid',
                                                                            gridTemplateColumns: `${weightColWidthPx}px ${targetColWidthPx}px`,
                                                                        }}
                                                                    >
                                                                        <Box
                                                                            sx={{
                                                                                borderBottom:
                                                                                    '1px dashed #B3CFE7',
                                                                                textAlign: 'center',
                                                                                borderRight:
                                                                                    colSeparator,
                                                                                height: '48px',
                                                                                display: 'flex',
                                                                                alignItems:
                                                                                    'center',
                                                                                justifyContent:
                                                                                    'center',
                                                                            }}
                                                                        >
                                                                            {/* {child?.ratio} */}
                                                                            <TextField
                                                                                type='number'
                                                                                variant='outlined'
                                                                                size='small'
                                                                                value={
                                                                                    child?.ratio ??
                                                                                    ''
                                                                                }
                                                                                onChange={(e) =>
                                                                                    handleChange(
                                                                                        row.id,
                                                                                        child.id,
                                                                                        'ratio',
                                                                                        e.target
                                                                                            .value
                                                                                    )
                                                                                }
                                                                                onBlur={(e) =>
                                                                                    handleBlur(
                                                                                        row.id,
                                                                                        child.id,
                                                                                        'ratio',
                                                                                        e.target
                                                                                            .value
                                                                                    )
                                                                                }
                                                                                sx={{
                                                                                    width: '70px',
                                                                                    '& .MuiOutlinedInput-root':
                                                                                        {
                                                                                            borderRadius:
                                                                                                '8px',
                                                                                            '& .MuiOutlinedInput-notchedOutline':
                                                                                                {
                                                                                                    borderColor:
                                                                                                        '#e3e3e3',
                                                                                                },
                                                                                            '&:hover .MuiOutlinedInput-notchedOutline':
                                                                                                {
                                                                                                    borderColor:
                                                                                                        '#e3e3e3',
                                                                                                },
                                                                                            '&.Mui-focused .MuiOutlinedInput-notchedOutline':
                                                                                                {
                                                                                                    borderColor:
                                                                                                        '#80AFD7',
                                                                                                    borderWidth:
                                                                                                        '1px',
                                                                                                },
                                                                                            '&.Mui-focused':
                                                                                                {
                                                                                                    boxShadow:
                                                                                                        'none',
                                                                                                },
                                                                                        },
                                                                                }}
                                                                                inputProps={{
                                                                                    style: {
                                                                                        textAlign:
                                                                                            'center',
                                                                                        fontSize: 13,
                                                                                    },
                                                                                    min: 0,
                                                                                    step: 'any',
                                                                                }}
                                                                            />
                                                                        </Box>
                                                                        <Box
                                                                            sx={{
                                                                                borderBottom:
                                                                                    '1px dashed #B3CFE7',
                                                                                textAlign: 'center',
                                                                                borderRight:
                                                                                    colSeparator,
                                                                                height: '48px',
                                                                                display: 'flex',
                                                                                alignItems:
                                                                                    'center',
                                                                                justifyContent:
                                                                                    'center',
                                                                            }}
                                                                        >
                                                                            {
                                                                                child?.total_assign_amount
                                                                            }
                                                                        </Box>
                                                                    </Box>
                                                                ))}
                                                        </Collapse>
                                                    </Box>
                                                ))}
                                        </Box>
                                    </Box>

                                    {/* RightScroll employees - single horizontal scrollbar for header and rows */}
                                    <Box sx={{ flex: 1, overflowX: 'auto' }}>
                                        <Box
                                            sx={{
                                                minWidth:
                                                    rightMinWidth -
                                                    (weightColWidthPx + targetColWidthPx),
                                            }}
                                        >
                                            {/* header right: employees */}
                                            <Box
                                                sx={{
                                                    fontWeight: 600,
                                                    height: '36px',
                                                    lineHeight: '36px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    borderBottom: '1px solid #e3e3e3',
                                                    pl: 1,
                                                }}
                                            >
                                                Nhân viên
                                            </Box>
                                            <Box
                                                sx={{
                                                    display: 'grid',
                                                    gridTemplateColumns: `repeat(${
                                                        listEmployee?.length || 1
                                                    }, minmax(${employeeColWidthPx}px, 1fr))`,
                                                    width: `max(100%, ${
                                                        listEmployee?.length ||
                                                        1 * employeeColWidthPx
                                                    }px)`,
                                                }}
                                            >
                                                {Array.isArray(listEmployee) &&
                                                    listEmployee?.length > 0 &&
                                                    listEmployee?.map((emp, index) => (
                                                        <Box
                                                            key={`hn-${index}`}
                                                            sx={{
                                                                textAlign: 'center',
                                                                borderRight: '1px solid #E3E3E3',
                                                                height: '36px',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: '#151515',
                                                                px: 1,
                                                                minWidth: 0,
                                                                flex: '1 1 0',
                                                            }}
                                                            title={emp?.name}
                                                        >
                                                            <Typography
                                                                component='span'
                                                                title={emp?.name}
                                                                sx={{
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                    display: 'block',
                                                                    maxWidth: '100%',
                                                                    fontSize: 14,
                                                                    fontWeight: 400,
                                                                }}
                                                            >
                                                                {emp?.name}
                                                            </Typography>
                                                        </Box>
                                                    ))}
                                            </Box>
                                            {/* rows right: employees */}
                                            <Box
                                                className='row-children'
                                                style={{
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    gap: '12px',
                                                }}
                                            >
                                                {Array.isArray(localData) &&
                                                    localData?.length > 0 &&
                                                    localData?.map((row) => (
                                                        <Box key={`rs-${row.id}`}>
                                                            <Box
                                                                sx={{
                                                                    background: '#F2F6FA',
                                                                    minHeight: groupRowHeight,
                                                                    borderBottom: 'none',
                                                                }}
                                                            />
                                                            <Collapse
                                                                in={openRows[row.id]}
                                                                timeout='auto'
                                                                unmountOnExit
                                                            >
                                                                {Array.isArray(row?.children) &&
                                                                    row?.children.map((child) => (
                                                                        <Box
                                                                            key={`row-${row.id}-child-${child.id}`}
                                                                            sx={{
                                                                                display: 'grid',
                                                                                gridTemplateColumns: `repeat(${
                                                                                    listEmployee?.length ||
                                                                                    0
                                                                                }, minmax(${employeeColWidthPx}px, 1fr))`,
                                                                                width: `max(100%, ${
                                                                                    listEmployee?.length *
                                                                                    employeeColWidthPx
                                                                                }px)`,
                                                                            }}
                                                                        >
                                                                            {listEmployee.map(
                                                                                (emp) => {
                                                                                    const hasCreated =
                                                                                        Array.isArray(
                                                                                            child.assignments
                                                                                        ) &&
                                                                                        child.assignments.some(
                                                                                            (a) =>
                                                                                                String(
                                                                                                    a.id
                                                                                                ) ===
                                                                                                String(
                                                                                                    emp.id
                                                                                                )
                                                                                        );
                                                                                    return (
                                                                                        <Box
                                                                                            key={`cell-${row.id}-${child.id}-${emp.id}`}
                                                                                            sx={{
                                                                                                borderBottom:
                                                                                                    '1px dashed #B3CFE7',
                                                                                                textAlign:
                                                                                                    'center',
                                                                                                height: '48px',
                                                                                                display:
                                                                                                    'flex',
                                                                                                alignItems:
                                                                                                    'center',
                                                                                                justifyContent:
                                                                                                    'center',
                                                                                                borderRight:
                                                                                                    '1px solid #E3E3E3',
                                                                                                '&:hover':
                                                                                                    {
                                                                                                        backgroundColor:
                                                                                                            '#F6FAFF',
                                                                                                        '.kpi-create-btn':
                                                                                                            {
                                                                                                                opacity: 1,
                                                                                                                pointerEvents:
                                                                                                                    'auto',
                                                                                                            },
                                                                                                    },
                                                                                            }}
                                                                                        >
                                                                                            {hasCreated ? (
                                                                                                <Typography
                                                                                                    sx={{
                                                                                                        fontSize: 12,
                                                                                                        fontWeight: 400,
                                                                                                        color: '#005FAF',
                                                                                                        cursor: 'pointer',
                                                                                                    }}
                                                                                                    onClick={() =>
                                                                                                        handleShowPopup(
                                                                                                            row,
                                                                                                            child,
                                                                                                            emp
                                                                                                        )
                                                                                                    }
                                                                                                >
                                                                                                    Đã
                                                                                                    tạo
                                                                                                </Typography>
                                                                                            ) : (
                                                                                                <Button
                                                                                                    className='kpi-create-btn'
                                                                                                    variant='outlined'
                                                                                                    size='small'
                                                                                                    sx={{
                                                                                                        fontSize: 12,
                                                                                                        fontWeight: 400,
                                                                                                        color: '#005FAF',
                                                                                                        borderRadius:
                                                                                                            '50px',
                                                                                                        borderColor:
                                                                                                            '#E3E3E3',
                                                                                                        padding:
                                                                                                            '3px 15px',
                                                                                                        opacity: 0,
                                                                                                        pointerEvents:
                                                                                                            'none',
                                                                                                        transition:
                                                                                                            'opacity 0.2s ease',
                                                                                                    }}
                                                                                                    onClick={
                                                                                                        onClickCreateBG
                                                                                                    }
                                                                                                >
                                                                                                    Tạo
                                                                                                    BG
                                                                                                    KPI
                                                                                                </Button>
                                                                                            )}
                                                                                        </Box>
                                                                                    );
                                                                                }
                                                                            )}
                                                                        </Box>
                                                                    ))}
                                                </Collapse>
                                                        </Box>
                                                    ))}
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </Paper>
                </Box>
            </Box>

            <Popup
                open={popupOpen}
                onClose={handleClosePopup}
                onSave={handleSavePopup}
                data={selectedData}
            />
        </>
    );
}
