import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Collapse,
    Dialog,
    DialogTitle,
    DialogContent,
    IconButton,
} from '@material-ui/core';
import { Close as CloseIcon } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import BoxStatus from '@helpers/BoxStatus';
import { getUserInfoAruze } from '@commons/storage';
import { getRequestTypesForObjective } from '@services/actions/targetList';
import { icons } from '@assets/index';
import { makeStyles } from '@material-ui/styles';
import { PATH_ROUTE } from '@constants/pathRoute';

const useStyles = makeStyles(() => ({
    info: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '24px',
    },
    listRecord: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxHeight: '65vh',
        overflowY: 'auto',
        paddingRight: '8px',
    },
    lv1: {
        background: '#F2F6FA',
        padding: '0 12px 0px 12px',
        borderRadius: '12px',
    },
    lv1Header: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        cursor: 'pointer',
    },
    expandIcon: {
        width: '20px',
        height: '20px',
        transition: 'transform 0.2s ease',
    },
    lv1Title: {
        color: '#151515',
        fontWeight: 600,
        padding: '12px',
    },
    count: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyItems: 'center',
        color: '#3B4B5F',
        fontSize: '12px',
        background: '#EAEBEE',
        height: '21px',
        borderRadius: '16px',
        padding: '6px',
    },
    collapseLv2: {
        background: '#fff',
        borderRadius: '12px',
        marginBottom: '12px',
    },
    subLv2: {
        padding: '8px 12px',
        borderTop: '1px solid #B3CFE7',
        '&:first-child': {
            borderTop: '0',
        },
    },
    subLv2Header: {
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        cursor: 'pointer',
    },
    subLv2ExpandIcon: {
        width: 18,
        height: 18,
        transition: 'transform 0.2s ease',
    },
    subLv2Title: {
        fontWeight: 400,
        color: '#151515',
    },
    subLv2Count: {
        display: 'inline-flex',
        alignItems: 'center',
        padding: '4px 8px',
        background: '#F4F6F8',
        borderRadius: 12,
        color: '#3B4B5F',
        fontSize: 12,
    },
    lv3Item: {
        display: 'flex',
        gap: '5px',
        padding: '10px 12px',
        paddingLeft: '35px',
        color: '#005FAF',
        fontWeight: 500,
    },
}));

export default function Overview({ open, onClose }) {
    const classes = useStyles();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const detailData = useSelector((state) => state?.targetList?.detailData);
    const listMissionFunction = useSelector((state) => state?.targetList?.listMissionFunction);

    const [expandedIds, setExpandedIds] = useState(new Set());
    const [expandedLv2Ids, setExpandedLv2Ids] = useState(new Set());

    // Mặc định mở tất cả
    useEffect(() => {
        if (listMissionFunction?.length > 0) {
            const allLv1Ids = new Set();
            const allLv2Ids = new Set();

            listMissionFunction.forEach((category) => {
                allLv1Ids.add(category.id);
                if (category.type_data) {
                    category.type_data.forEach((child) => {
                        allLv2Ids.add(child.id);
                    });
                }
            });

            setExpandedIds(allLv1Ids);
            setExpandedLv2Ids(allLv2Ids);
        }
    }, [listMissionFunction]);

    const toggleCategory = (id) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const toggleSubCategory = (id) => {
        setExpandedLv2Ids((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    useEffect(() => {
        if (!open) return;
        const objectiveId = detailData?.id;
        if (!objectiveId) return;

        const params = {
            login: userInfo.login,
            params: {
                objective_id: objectiveId,
                include_objectives: true,
                filter_conditions: { keyword: '' },
            },
        };
        dispatch(getRequestTypesForObjective(params));
    }, [open, detailData?.id, dispatch]);

    const handleClose = () => onClose && onClose();

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            fullWidth
            disableEnforceFocus
            disableAutoFocus
            disableRestoreFocus
            keepMounted
            PaperProps={{ style: { width: 1200, maxWidth: '100%' } }}
        >
            <Box
                style={{
                    padding: '10px 24px 0px 24px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <Typography style={{ fontWeight: 600, fontSize: '18px' }}>
                    Mục tiêu năm 2025
                </Typography>
                
                <IconButton aria-label='close' onClick={handleClose} style={{ color: '#929BA6' }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <DialogContent style={{ padding: '8px 24px 24px 24px', overflow: 'hidden' }}>
                <Box className={classes.info}>
                    <BoxStatus status={detailData?.state} />

                    {detailData?.request_id?.id > 0 && (
                        <>
                            <Box display='flex' alignItems='center'>
                                <Typography
                                    style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}
                                >
                                    Mã tờ trình:
                                </Typography>
                                <Typography
                                    onClick={() => {
                                        if (detailData?.request_id?.id) {
                                            window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${detailData.request_id.id}`, '_blank');
                                        }
                                    }}
                                    style={{ color: '#005FAF', cursor: 'pointer', fontWeight: 600 }}
                                >
                                    {detailData?.request_id?.name}
                                </Typography>
                            </Box>
                            <Box style={{
                                    transform: 'translateY(3px)'
                            }}>
                                <svg width='1' height='14' viewBox='0 0 1 14'>
                                    <line x1='0.5' y1='0' x2='0.5' y2='14' stroke='#E3E3E3' />
                                </svg>
                            </Box>
                        </>
                    )}

                    <Box display='flex' alignItems='center'>
                        <Typography style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}>
                            Version sao chép:
                        </Typography>
                        <Typography
                            style={{ color: '#005FAF', cursor: 'pointer', fontWeight: 600 }}
                        >
                            {detailData?.old_version_id?.version}
                        </Typography>
                    </Box>

                    <Box style={{
                            transform: 'translateY(3px)'
                    }}>
                        <svg width='1' height='14' viewBox='0 0 1 14'>
                            <line x1='0.5' y1='0' x2='0.5' y2='14' stroke='#E3E3E3' />
                        </svg>
                    </Box>

                    <Box display='flex' alignItems='center'>
                        <Typography style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}>
                            Mã version:
                        </Typography>
                        <Typography
                            style={{ color: '#005FAF', cursor: 'pointer', fontWeight: 600 }}
                        >
                            {detailData?.version}
                        </Typography>
                    </Box>
                </Box>

                <Box className={classes.listRecord}>
                    {listMissionFunction?.length > 0 &&
                        listMissionFunction
                            .filter((category) => {
                                // Nếu không có type_data, hiển thị nếu có objective_count
                                if (!category?.type_data?.length) {
                                    return category?.objective_count > 0;
                                }
                                // Nếu có type_data, chỉ hiển thị nếu có ít nhất 1 child có objective_data
                                return category.type_data.some(
                                    (subItem) =>
                                        Array.isArray(subItem.objective_data) &&
                                        subItem.objective_data.length > 0
                                );
                            })
                            .map((category) => {
                                const isExpanded = expandedIds.has(category.id);
                                return (
                                    <Box key={category.id} className={`${classes.lv1} lv1`}>
                                        <Box
                                            className={`${classes.lv1Header} lv1-header`}
                                            onClick={() => toggleCategory(category.id)}
                                        >
                                            <Box
                                                className={classes.expandIcon}
                                                style={{
                                                    transform: isExpanded
                                                        ? 'rotate(90deg)'
                                                        : 'rotate(0deg)',
                                                }}
                                            >
                                                <img
                                                    src={icons?.altArrowRight}
                                                    alt='arrow right'
                                                    width='100%'
                                                    height='100%'
                                                />
                                            </Box>
                                            <Typography className={`${classes.lv1Title} lv1-title`}>
                                                {category.name}
                                            </Typography>
                                            <Box className={classes.count}>
                                                {(() => {
                                                    // Nếu không có type_data, hiển thị objective_count của chính nó
                                                    if (!category?.type_data?.length) {
                                                        return category?.objective_count;
                                                    }
                                                    // Nếu có type_data, tính tổng objective_count của tất cả children
                                                    return category.type_data.reduce(
                                                        (total, child) => {
                                                            return total + child?.objective_count;
                                                        },
                                                        0
                                                    );
                                                })()}
                                            </Box>
                                        </Box>

                                        {/* Hiển thị children hoặc objective_data */}
                                        <Collapse
                                            in={isExpanded}
                                            timeout='auto'
                                            unmountOnExit
                                            className={classes.collapseLv2}
                                        >
                                            {/* Nếu có type_data, hiển thị children */}
                                            {category?.type_data?.length > 0 && 
                                                category.type_data
                                                    .filter(
                                                        (subItem) =>
                                                            Array.isArray(subItem.objective_data) &&
                                                            subItem.objective_data.length > 0
                                                    )
                                                    .map((subItem) => {
                                                        const isLv2Expanded = expandedLv2Ids.has(
                                                            subItem.id
                                                        );
                                                        return (
                                                            <Box
                                                                key={subItem.id}
                                                                className={classes.subLv2}
                                                            >
                                                                <Box
                                                                    className={classes.subLv2Header}
                                                                    onClick={() =>
                                                                        toggleSubCategory(
                                                                            subItem.id
                                                                        )
                                                                    }
                                                                >
                                                                    <Box
                                                                        className={
                                                                            classes.subLv2ExpandIcon
                                                                        }
                                                                        style={{
                                                                            transform: isLv2Expanded
                                                                                ? 'rotate(90deg)'
                                                                                : 'rotate(0deg)',
                                                                        }}
                                                                    >
                                                                        <img
                                                                            src={
                                                                                icons?.altArrowRight
                                                                            }
                                                                            alt='arrow right'
                                                                            width='100%'
                                                                            height='100%'
                                                                        />
                                                                    </Box>
                                                                    <Typography
                                                                        className={
                                                                            classes.subLv2Title
                                                                        }
                                                                    >
                                                                        {subItem.name}
                                                                    </Typography>
                                                                    <Box
                                                                        className={
                                                                            classes.subLv2Count
                                                                        }
                                                                    >
                                                                        {subItem?.objective_count}
                                                                    </Box>
                                                                </Box>

                                                                {Array.isArray(
                                                                    subItem.objective_data
                                                                ) &&
                                                                    subItem.objective_data.length >
                                                                        0 && (
                                                                        <Collapse
                                                                            in={isLv2Expanded}
                                                                            timeout='auto'
                                                                            unmountOnExit
                                                                        >
                                                                            {subItem.objective_data.map(
                                                                                (obj) => (
                                                                                    <Box
                                                                                        key={obj.id}
                                                                                        className={
                                                                                            classes.lv3Item
                                                                                        }
                                                                                    >
                                                                                        <span>
                                                                                            {
                                                                                                obj.year_objective_code
                                                                                            }
                                                                                        </span>
                                                                                        <span>
                                                                                            -
                                                                                        </span>
                                                                                        <span>
                                                                                            {
                                                                                                obj.year_objective_name
                                                                                            }
                                                                                        </span>
                                                                                    </Box>
                                                                                )
                                                                            )}
                                                                        </Collapse>
                                                                    )}
                                                            </Box>
                                                        );
                                                    })}

                                            {/* Nếu không có type_data nhưng có objective_data, hiển thị objective_data như children */}
                                            {(!category?.type_data?.length || category.type_data.length === 0) && 
                                             Array.isArray(category.objective_data) && 
                                             category.objective_data.length > 0 &&
                                                category.objective_data.map((obj) => (
                                                    <Box
                                                        key={obj.id}
                                                        className={classes.subLv2}
                                                    >
                                                        <Box className={classes.subLv2Header}>
                                                            <Typography className={classes.subLv2Title}>
                                                                {obj.year_objective_code} - {obj.year_objective_name}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                ))}
                                        </Collapse>
                                    </Box>
                                );
                            })}
                </Box>
            </DialogContent>
        </Dialog>
    );
}
