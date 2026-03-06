import { commonApi } from '@services/apis/common';

/**
 * Gọi API lấy dữ liệu báo cáo kế hoạch theo kỳ kế hoạch + đơn vị
 * Endpoint: /api/v2/common/kpi.report.month.main/get_month_report
 */
export const fetchPlanReportRaw = async ({ login, monthly_period_id, department_id }) => {
    const response = await commonApi({
        data: {
            login,
            params: {
                monthly_period_id,
                department_id,
            },
        },
        key: 'kpi.report.month.main',
        method: 'get_month_report',
    });

    const result = response?.data?.result;
    if (!result || result.RESULT !== 'SUCCESS') {
        const message = result?.MESSAGE || 'Không thể tải dữ liệu báo cáo kế hoạch';
        throw new Error(message);
    }

    return result.DATA || {};
};

/**
 * Kiểm tra điều kiện đủ báo cáo hiệu lực cho kỳ kế hoạch
 * Rule:
 *  - Nếu tồn tại ít nhất 1 kỳ báo cáo thuộc kỳ kế hoạch:
 *      + trạng thái khác "Hiệu lực" (approve/active)
 *      + HOẶC chưa khai báo
 *    => Không cho xem báo cáo kế hoạch
 */
export const validatePlanReport = (data) => {
    const reportList = Array.isArray(data?.report_list) ? data.report_list : [];

    if (reportList.length === 0) {
        return {
            isValid: false,
            message: 'Chưa có đủ báo cáo theo kỳ báo cáo',
        };
    }

    const isEffectiveState = (stateRaw) => {
        if (!stateRaw) return false;
        const state = String(stateRaw).toLowerCase();
        // Chấp nhận cả mã trạng thái và label hiển thị
        return state === 'approve' || state === 'active' || state === 'hiệu lực';
    };

    // Nếu BE không trả trạng thái cho các kỳ báo cáo, coi như đã pass validate
    const itemsWithState = reportList.filter((item) => {
        const state =
            item.report_state ||
            item.state ||
            item.status ||
            item.report_status;
        return state != null && state !== '';
    });

    if (itemsWithState.length === 0) {
        return {
            isValid: true,
            message: '',
        };
    }

    const hasInvalid = itemsWithState.some((item) => {
        const state =
            item.report_state ||
            item.state ||
            item.status ||
            item.report_status;

        // Chưa có trạng thái hoặc không phải hiệu lực -> coi là thiếu / không đủ điều kiện
        return !isEffectiveState(state);
    });

    if (hasInvalid) {
        return {
            isValid: false,
            message: 'Chưa có đủ báo cáo theo kỳ báo cáo',
        };
    }

    return {
        isValid: true,
        message: '',
    };
};

/**
 * Helper: Lấy sequence của kỳ báo cáo để xác định "mới nhất"
 */
const getReportSequence = (item) => {
    if (!item) return 0;
    if (item.report_period_sequence?.sequence != null) return Number(item.report_period_sequence.sequence) || 0;
    if (item.report_period_sequence != null) return Number(item.report_period_sequence) || 0;
    if (item.report_period_id?.sequence != null) return Number(item.report_period_id.sequence) || 0;
    if (item.report_period_id?.id != null) return Number(item.report_period_id.id) || 0;
    if (item.sequence != null) return Number(item.sequence) || 0;
    return 0;
};

/**
 * Gom công việc:
 *  - Lấy toàn bộ công việc của tất cả kỳ báo cáo hiệu lực trong kỳ kế hoạch
 *  - Group theo objective_month_item_id
 *  - Deduplicate theo request_id.id
 *  - Tiến độ lấy theo kỳ báo cáo mới nhất (sequence lớn nhất)
 */
export const aggregateTasks = (data) => {
    const requestsData = data?.requests_data || {};
    const sections = [];

    if (Array.isArray(requestsData)) {
        sections.push(requestsData);
    } else {
        ['prev_period', 'current_period', 'next_period'].forEach((key) => {
            if (Array.isArray(requestsData[key])) {
                sections.push(requestsData[key]);
            }
        });
    }

    const allItems = [];
    sections.forEach((list) => {
        list.forEach((item) => {
            allItems.push(item);
        });
    });

    if (allItems.length === 0) {
        return {
            objectives: [],
            tasks: [],
        };
    }

    // Deduplicate theo request_id, ưu tiên kỳ có sequence lớn nhất
    const taskMap = new Map();

    // Helper: chuẩn hóa parent_id để TreeTable nhận đúng (id phải là number, giữ name_request cho virtual parent)
    const normalizeParentId = (raw) => {
        if (!raw) return { id: 0 };
        if (typeof raw === 'number') return { id: Number(raw) || 0 };
        const pid = raw.id != null ? Number(raw.id) : 0;
        if (!pid) return { id: 0 };
        return {
            id: pid,
            name_request: raw.name_request || raw.name || '',
        };
    };

    allItems.forEach((item) => {
        const request = item.request_id || {};
        const requestId = request.id != null ? Number(request.id) : (typeof item.request_id === 'number' ? item.request_id : null);
        if (requestId == null) return;

        const seq = getReportSequence(item);
        const existing = taskMap.get(requestId);
        if (existing && existing._sequence >= seq) return;

        const objective = item.objective_month_item_id || {};
        const objectiveId = objective.id != null ? Number(objective.id) : (typeof item.objective_month_item_id === 'number' ? item.objective_month_item_id : null);

        const progressRaw = request.request_progress ?? request.progress ?? item.progress ?? 0;
        const progress = typeof progressRaw === 'string'
            ? progressRaw
            : `${Number(progressRaw || 0)}%`;

        const task = {
            id: requestId,
            requestId,
            name: request.name_request || request.name || '',
            code: request.code || request.name || '',
            assignee: request.user_id?.name || '',
            assigneeId: request.user_id?.id != null ? request.user_id.id : null,
            deadline: request.deadline_date || null,
            complete_date: request.employee_actual_complete_date || null,
            result: request.expect_work_result || '',
            progress,
            estimatedTime: request.job_standard ?? '0',
            actualTime: request.actual_standard ?? '0',
            note: item.note || '',
            objectiveId,
            objectiveCode: objective.code || '',
            objectiveName: objective.name || '',
            kpi_id: request.kpi_id?.id != null ? request.kpi_id.id : null,
            type: request.type || 'task',
            state: request.state || {},
            unplanned: request.unplanned || false,
            parent_id: normalizeParentId(request.parent_id),
            _sequence: seq,
        };

        taskMap.set(requestId, task);
    });

    const tasks = Array.from(taskMap.values()).sort((a, b) => {
        if (a.objectiveId !== b.objectiveId) {
            return (a.objectiveId || 0) - (b.objectiveId || 0);
        }
        return (b._sequence || 0) - (a._sequence || 0);
    });

    const objectiveMap = new Map();
    tasks.forEach((task) => {
        if (task.objectiveId == null) return;
        if (!objectiveMap.has(task.objectiveId)) {
            objectiveMap.set(task.objectiveId, {
                id: task.objectiveId,
                code: task.objectiveCode,
                name: task.objectiveName,
            });
        }
    });

    const objectives = Array.from(objectiveMap.values());

    return {
        objectives,
        tasks,
    };
};

/**
 * Lấy giá trị KPI mới nhất cho từng KPI
 * Rule:
 *  - Với mỗi KPI, lấy giá trị cập nhật mới nhất (không theo snapshot)
 *  - Ưu tiên trường: progress -> actual_amount -> value
 */
export const aggregateKPI = (kpiDataRaw) => {
    if (!kpiDataRaw) {
        return {
            groups: [],
            kpis: [],
        };
    }

    const groups = [];
    const allItems = [];

    const pushGroup = (items, groupId) => {
        if (!Array.isArray(items) || items.length === 0) return;
        groups.push(groupId);
        items.forEach((item) => {
            allItems.push({
                ...item,
                _groupId: groupId,
            });
        });
    };

    if (Array.isArray(kpiDataRaw.professional)) pushGroup(kpiDataRaw.professional, 'professional');
    if (Array.isArray(kpiDataRaw.personal)) pushGroup(kpiDataRaw.personal, 'personal');
    if (Array.isArray(kpiDataRaw.management)) pushGroup(kpiDataRaw.management, 'management');
    if (Array.isArray(kpiDataRaw)) {
        // Trường hợp API trả về list phẳng
        pushGroup(kpiDataRaw, 'mixed');
    }

    if (allItems.length === 0) {
        return {
            groups: [],
            kpis: [],
        };
    }

    const kpiMap = new Map();

    allItems.forEach((item) => {
        const id = item.id != null ? item.id : (item.kpi_id != null ? item.kpi_id : null);
        if (id == null) return;

        const seq = getReportSequence(item);
        const existing = kpiMap.get(id);
        if (existing && existing._sequence >= seq) return;

        const valueRaw =
            item.progress ??
            item.actual_amount ??
            item.actualValue ??
            item.value ??
            null;

        const kpi = {
            id,
            name: item.name || item.kpi_name || '',
            unit: item.uom?.name || item.unit || '',
            value: valueRaw,
            groupId: item._groupId,
            _sequence: seq,
        };

        kpiMap.set(id, kpi);
    });

    const kpis = Array.from(kpiMap.values()).sort((a, b) => (a.id || 0) - (b.id || 0));

    return {
        groups: Array.from(new Set(groups)),
        kpis,
    };
};

/**
 * Build dữ liệu hoàn chỉnh cho UI xem báo cáo kế hoạch
 * Output:
 * {
 *   reportPeriods,
 *   objectives,
 *   tasks,
 *   kpis
 * }
 */
export const buildPlanReportView = async ({ login, monthly_period_id, department_id }) => {
    const raw = await fetchPlanReportRaw({ login, monthly_period_id, department_id });

    const validation = validatePlanReport(raw);
    if (!validation.isValid) {
        const error = new Error(validation.message || 'Chưa có đủ báo cáo theo kỳ báo cáo');
        error.code = 'PLAN_REPORT_INVALID';
        throw error;
    }

    // Danh sách Báo cáo tuần - dùng report_list[index].id để redirect sang department-report
    const reportList = Array.isArray(raw.report_list) ? raw.report_list : [];
    const reportPeriods = reportList.map((item, index) => {
        const rp = item.report_period_id || {};
        return {
            reportId: item.id,
            description: rp.description || rp.name || String(rp.code || ''),
            sequence: rp.sequence ?? index,
        };
    }).sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

    const { objectives, tasks } = aggregateTasks(raw);
    const kpiAgg = aggregateKPI(raw.kpi_data);

    return {
        reportPeriods,
        objectives,
        tasks,
        kpis: kpiAgg.kpis,
        kpiData: raw.kpi_data || {},
        kpi_professional_percent: raw.kpi_professional_percent ?? 75,
        kpi_personal_percent: raw.kpi_personal_percent ?? 0,
        kpi_management_percent: raw.kpi_management_percent ?? 25,
        total_kpi_report_percent:
            raw.total_kpi_report_percent ??
            raw.check_response_data?.total_kpi_report_percent ??
            null,
        assigned_standard_percentage:
            raw.assigned_standard_percentage ??
            raw.check_response_data?.assigned_standard_percentage ??
            null,
        actual_efficiency_percentage:
            raw.actual_efficiency_percentage ??
            raw.check_response_data?.actual_efficiency_percentage ??
            null,
    };
};

