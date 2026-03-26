import React, { useEffect, useMemo, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { makeStyles } from '@material-ui/styles';
import CommonDialog from '@newCommon/Dialog';
import Checkbox from '@newCommon/Checkbox';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';

import { getAllObjectivePlanMonthMainApi } from '@services/apis/planListApi';

const useDialogAppendStyles = makeStyles(() => ({
    dialogRootAppend: {
        '& .MuiDialogActions-root': {
            justifyContent: 'flex-end !important',
        },
    },
    /** Rộng hơn preset xl (1200px) để lưới nhiều cột tháng */
    dialogPaperWide: {
        '&.MuiDialog-paper': {
            maxWidth: 'min(1440px, calc(100vw - 32px)) !important',
            width: '100%',
        },
    },
}));

function getId(value) {
    if (value == null) return null;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
        const n = Number(value);
        return Number.isNaN(n) ? null : n;
    }
    if (typeof value === 'object') {
        if (typeof value?.id !== 'undefined') return getId(value.id);
    }
    return null;
}

/**
 * API get_all_objective: DATA = [
 *   { monthly_period_id: { id, sequence, code, description, start_date, ... }, objectives: [{ id, code, name, obj_year_item_id }] },
 * ]
 */
function buildMonthColumns(periodBlocks, currentMonthlyPeriodId) {
    const curPid = getId(currentMonthlyPeriodId);

    const periods = (Array.isArray(periodBlocks) ? periodBlocks : []).map((block) => {
        const mp = block?.monthly_period_id || {};
        const pid = getId(mp);
        const sequence = mp.sequence != null ? Number(mp.sequence) : 0;
        const startDate = mp.start_date ? String(mp.start_date) : '';
        const periodLabel = mp.description || mp.code || (pid != null ? `Kỳ ${pid}` : '');
        const objectives = Array.isArray(block?.objectives) ? block.objectives : [];
        return { pid, sequence, startDate, periodLabel, objectives };
    });

    periods.sort((a, b) => {
        if (a.sequence !== b.sequence) return a.sequence - b.sequence;
        return a.startDate.localeCompare(b.startDate);
    });

    return periods.map((p) => ({
        monthlyPeriodId: p.pid,
        periodLabel: p.periodLabel,
        sequence: p.sequence,
        isCurrentPeriod: curPid != null && p.pid === curPid,
        items: p.objectives
            .map((obj) => {
                const objectiveMonthItemId = getId(obj?.id);
                if (objectiveMonthItemId == null) return null;
                const name = (obj?.name || '').trim() || obj?.code || `Mục tiêu ${objectiveMonthItemId}`;
                return { objectiveMonthItemId, name };
            })
            .filter(Boolean),
    }));
}

const COL_WIDTH = 220;
const HEADER_BG = '#E8EEF4';
const BORDER_COL = '#D5DDE8';

function ObjectiveCard({
    name,
    checked,
    disabled,
    onToggle,
}) {
    const isVisualSelected = checked;

    return (
        <Box
            onClick={(e) => {
                e.stopPropagation();
                if (!disabled) onToggle(!checked);
            }}
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 8,
                padding: '10px 12px',
                borderRadius: 10,
                border: `1px solid ${isVisualSelected ? '#005FAF' : '#E0E4EA'}`,
                backgroundColor: isVisualSelected ? 'rgba(0, 95, 175, 0.08)' : '#FAFBFC',
                cursor: disabled ? 'default' : 'pointer',
                marginBottom: 8,
                minHeight: 44,
                opacity: disabled && !checked ? 0.85 : 1,
            }}
        >
            <Typography
                style={{
                    flex: 1,
                    fontSize: 13,
                    fontWeight: 500,
                    color: '#151515',
                    lineHeight: 1.35,
                    wordBreak: 'break-word',
                }}
            >
                {name}
            </Typography>
            <Box style={{ flexShrink: 0, paddingTop: 2 }} onClick={(e) => e.stopPropagation()}>
                <Checkbox
                    checked={checked}
                    disabled={disabled}
                    showLabel={false}
                    onChange={(e) => {
                        e.stopPropagation();
                        if (!disabled) onToggle(e.target.checked);
                    }}
                />
            </Box>
        </Box>
    );
}

export default function PopupSelectObjectives(props) {
    const {
        open,
        onClose,
        onConfirm,
        kpiObjectiveMainId,
        currentMonthlyPeriodId,
        initialSelectedAdditionalObjectiveIds = [],
        lockedObjectiveMainIds = [],
    } = props;

    const dialogAppendClasses = useDialogAppendStyles();
    const userInfo = getUserInfoAruze();

    const [loading, setLoading] = useState(false);
    const [periodBlocks, setPeriodBlocks] = useState([]);

    const [selectedIds, setSelectedIds] = useState(new Set());
    const lockedSet = useMemo(() => {
        const ids = Array.isArray(lockedObjectiveMainIds) ? lockedObjectiveMainIds : [];
        return new Set(ids.map((x) => getId(x)).filter((x) => x != null));
    }, [lockedObjectiveMainIds]);

    const monthColumns = useMemo(
        () => buildMonthColumns(periodBlocks, currentMonthlyPeriodId),
        [periodBlocks, currentMonthlyPeriodId]
    );

    useEffect(() => {
        if (!open) return;
        const initial = Array.isArray(initialSelectedAdditionalObjectiveIds)
            ? initialSelectedAdditionalObjectiveIds
            : [];
        setSelectedIds(new Set([...initial.map((x) => getId(x)).filter((x) => x != null), ...Array.from(lockedSet)]));
        setPeriodBlocks([]);

        const fetchData = async () => {
            if (!kpiObjectiveMainId) return;
            setLoading(true);
            try {
                const response = await getAllObjectivePlanMonthMainApi({
                    login: userInfo?.login,
                    params: {
                        kpi_objective_main_id: getId(kpiObjectiveMainId),
                    },
                });
                const apiData = response?.data?.result?.DATA;
                const list = Array.isArray(apiData) ? apiData : [];
                setPeriodBlocks(list);
            } catch (e) {
                console.error('[PopupSelectObjectives] fetch error', e);
                toastFail('Đã có lỗi khi lấy danh sách mục tiêu');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [open, kpiObjectiveMainId, userInfo?.login, initialSelectedAdditionalObjectiveIds, lockedSet]);

    const handleToggle = (objectiveMonthItemId, checked) => {
        if (objectiveMonthItemId == null) return;
        if (lockedSet.has(getId(objectiveMonthItemId))) return;
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (checked) next.add(objectiveMonthItemId);
            else next.delete(objectiveMonthItemId);
            return next;
        });
    };

    const handleConfirm = () => {
        const selectedIdsList = Array.from(selectedIds)
            .map((x) => Number(x))
            .filter((x) => !Number.isNaN(x));

        // Thu thập đầy đủ thông tin của các objectives mới chọn (loại trừ locked/kỳ hiện tại)
        // để parent có thể thêm trực tiếp vào tree mà không cần đợi API refetch.
        const newlySelectedFull = [];
        for (const block of periodBlocks) {
            if (!Array.isArray(block?.objectives)) continue;
            for (const obj of block.objectives) {
                const objId = getId(obj?.id);
                if (objId == null) continue;
                if (!selectedIdsList.includes(objId)) continue;
                if (lockedSet.has(objId)) continue; // đã có trong tree → không cần thêm
                newlySelectedFull.push({
                    objectiveMonthItemId: objId,
                    code: obj.code || '',
                    name: obj.name || '',
                    obj_year_item_id: obj.obj_year_item_id || null,
                    monthly_period_id: block.monthly_period_id || null,
                });
            }
        }

        onConfirm && onConfirm(selectedIdsList, newlySelectedFull);
        onClose && onClose();
    };

    const hasColumns = monthColumns.length > 0;

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Chọn mục tiêu'
            title=''
            maxWidth='xl'
            appendStyle={dialogAppendClasses.dialogRootAppend}
            appendPaperStyle={dialogAppendClasses.dialogPaperWide}
            paddingTitle='20px 24px 12px 24px'
            contentPadding='0 24px 20px 24px'
            actionsPadding='0 24px 24px 24px'
            primaryButton={{
                text: 'Đồng ý',
                variant: 'contained',
                onClick: handleConfirm,
                width: '128px',
                disabled: loading || !kpiObjectiveMainId,
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'text',
                onClick: onClose,
                width: 'auto',
            }}
        >
            <Box>
                <Typography
                    style={{
                        fontSize: 14,
                        fontStyle: 'italic',
                        color: '#5C6470',
                        marginBottom: 16,
                        lineHeight: 1.4,
                    }}
                >
                    Chọn mục tiêu tháng và tiếp tục
                </Typography>

                <Box
                    style={{
                        position: 'relative',
                        borderRadius: 12,
                        border: `1px solid ${BORDER_COL}`,
                        overflow: 'hidden',
                        background: '#fff',
                    }}
                >
                    {loading && (
                        <Box
                            style={{
                                position: 'absolute',
                                inset: 0,
                                zIndex: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                background: 'rgba(255,255,255,0.7)',
                            }}
                        >
                            <Typography style={{ color: '#005FAF', fontWeight: 500 }}>Đang tải...</Typography>
                        </Box>
                    )}

                    <Box
                        style={{
                            overflowX: 'auto',
                            overflowY: 'hidden',
                            WebkitOverflowScrolling: 'touch',
                            maxHeight: 'min(52vh, 520px)',
                        }}
                    >
                        <Box
                            style={{
                                display: 'flex',
                                flexDirection: 'row',
                                alignItems: 'stretch',
                                minWidth: 'min-content',
                            }}
                        >
                            {hasColumns ? (
                                monthColumns.map((col, colIdx) => (
                                    <Box
                                        key={col.monthlyPeriodId ?? `col-${colIdx}`}
                                        style={{
                                            // Ít cột: tự giãn để lấp đầy khoảng trống bên phải.
                                            // Nhiều cột: giữ minWidth để vẫn scroll ngang.
                                            flex: `1 0 ${COL_WIDTH}px`,
                                            minWidth: COL_WIDTH,
                                            borderRight:
                                                colIdx < monthColumns.length - 1 ? `1px solid ${BORDER_COL}` : 'none',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            background: '#fff',
                                        }}
                                    >
                                        <Box
                                            style={{
                                                background: HEADER_BG,
                                                padding: '10px 12px',
                                                textAlign: 'center',
                                                borderBottom: `1px solid ${BORDER_COL}`,
                                                fontWeight: 600,
                                                fontSize: 14,
                                                color: '#1a1a1a',
                                            }}
                                        >
                                            {col.periodLabel}
                                        </Box>
                                        <Box
                                            style={{
                                                padding: '10px 10px 0',
                                                overflowY: 'auto',
                                                maxHeight: 'calc(min(52vh, 520px) - 48px)',
                                                flex: 1,
                                            }}
                                        >
                                            {col.items.map((row) => {
                                                const id = row.objectiveMonthItemId;
                                                const locked = lockedSet.has(getId(id));
                                                const isCurrent = col.isCurrentPeriod;
                                                const checked =
                                                    isCurrent || selectedIds.has(id) || locked;

                                                return (
                                                    <ObjectiveCard
                                                        key={id}
                                                        name={row.name}
                                                        checked={checked}
                                                        disabled={isCurrent || locked}
                                                        onToggle={(next) => handleToggle(id, next)}
                                                    />
                                                );
                                            })}
                                        </Box>
                                    </Box>
                                ))
                            ) : (
                                <Box style={{ padding: 24, minWidth: 280 }}>
                                    <Typography style={{ color: '#929BA6', fontSize: 14 }}>
                                        {loading ? ' ' : 'Không có dữ liệu mục tiêu theo tháng.'}
                                    </Typography>
                                </Box>
                            )}
                        </Box>
                    </Box>
                </Box>
            </Box>
        </CommonDialog>
    );
}
