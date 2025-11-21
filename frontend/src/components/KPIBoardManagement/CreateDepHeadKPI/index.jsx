import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import Footer from './Footer';
import { useLocation } from 'react-router-dom';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import { createDivisionAssignApi, updateDivisionAssignApi, submitProfileApi, getDivisionAssignDetailApi } from '@services/apis/kpiListApi';
import { toastSuccess, toastFail } from '@commons/utils';
import { useDispatch } from "react-redux";
import { updateDetailAction } from "@services/actions/kpiList";
import * as settingCommonAction from '@services/actions/settingCommon';

import './index.scss';

export default function CreateDepHeadKPI() {
    const tableRef = useRef(null);
    const headerRef = useRef(null);
    const location = useLocation();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const dispatch = useDispatch();

    const query = new URLSearchParams(location.search);
    const hook = query.get('hook');
    const state = query.get('state');
    const [detailData, setDetailData] = useState(null);

    const isDetail = hook === "detail";
    let title = '';
    switch (hook) {
        case 'add':
            title = 'Thêm mới bảng giao KPI khối';
            break;
        case 'edit':
            title = 'Chỉnh sửa bảng giao KPI khối';
            break;
        case 'detail':
            title = 'Chi tiết bảng giao KPI khối';
            break;
        case 'copy':
            title = 'Sao chép bảng giao KPI khối';
            break;
        default:
            title = 'Thêm mới bảng giao KPI khối';
            break;
    }

    // Gọi API lấy detail data khi ở chế độ edit/detail/copy
    useEffect(() => {
        const assignId = query.get('id');
        if (!assignId) return;
        if (!(hook === 'edit' || hook === 'detail' || hook === 'copy')) return;

        const req = {
            login: userInfo?.login,
            id: Number(assignId),
        };

        getDivisionAssignDetailApi(req)
            .then((res) => {
                const data = res?.data?.result?.DATA;
                if (data) {
                    setDetailData(data);
                    dispatch(updateDetailAction(data));
                }
            })
            .catch((e) => {
                console.log('error', e);
            });
    }, [hook, location.search]);

    const handleSaveDraft = async () => {
        if (!(tableRef.current && tableRef.current.getData)) return;
        const data = await tableRef.current.getData();
        if (!data) return;
        const okPlanning = headerRef.current?.validatePlanning?.() ?? true;
        const okNumbers = tableRef.current?.validateNumbers?.() ?? true;
        if (!okPlanning || !okNumbers) return;
        const { rows, meta } = data;
        const isInvalidPlanning =
            !Number.isFinite(Number(meta?.year)) ||
            !Number.isFinite(Number(meta?.month)) ||
            Number(meta?.year) <= 0 ||
            Number(meta?.month) <= 0;
        if (isInvalidPlanning) {
            toastFail('Vui lòng chọn Kỳ lập bảng giao.');
            return;
        }
        const hasInvalidNumber = rows.some(
            (r) => !(Number(r.weight) > 0)
        );
        if (hasInvalidNumber) {
            toastFail('Vui lòng nhập Trọng số > 0 cho tất cả dòng.');
            return;
        }
        const items = rows.map((row) => ({
            kpi_id: Number(row.itemId),
            objective_month_item_id: Number(row.objectiveMonthItemId),
            department_id: Number(meta?.department_id),
            kpi_plan_id: row.kpiPlanId ? Number(row.kpiPlanId) : null,
            assign_ratio: Number(row.weight) || 0,
            assign_amount: Number(row.target) || 0,
        }));
        const req = {
            login: userInfo?.login,
            params: {
                data: {
                    year: Number(meta?.year),
                    month: Number(meta?.month),
                    department_id: Number(meta?.department_id),
                    items,
                },
            },
        };
        try {
            const res = await createDivisionAssignApi(req);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Lưu nháp bảng giao KPI thành công!');
                const newId = res?.data?.result?.DATA?.id;
                if (Number.isFinite(Number(newId))) {
                    history.push(`${PATH_ROUTE.createDepartmentHeadKPI}?id=${newId}&hook=detail&state=draft`);
                } else {
                    history.push(PATH_ROUTE.kpiBoardDepartmentHead);
                }
            } else {
                toastFail('Lưu nháp bảng giao KPI thất bại!');
            }
        } catch (e) {
            toastFail('Lưu nháp bảng giao KPI thất bại!');
        }
    };

    const handleSubmit = async () => {
        const assignId = Number(query.get('id'));
        if (!Number.isFinite(assignId)) return;

        // Trình hiệu lực khi đang ở trang chi tiết và trạng thái nháp
        if (hook === 'detail' && state === 'draft') {
            const reqSubmit = {
                login: userInfo?.login,
                id: assignId,
            };
            try {
                const res = await submitProfileApi(reqSubmit);
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess('Trình hiệu lực thành công!');
                    history.push(`${PATH_ROUTE.detailRequestNew}/${res?.data?.result?.DATA}`);
                } else {
                    toastFail('Trình hiệu lực thất bại!');
                }
            } catch (e) {
                toastFail('Trình hiệu lực thất bại!');
            }
            return;
        }

        // Gửi cập nhật khi ở chế độ chỉnh sửa
        if (!(tableRef.current && tableRef.current.getData)) return;
        const data = await tableRef.current.getData();
        if (!data) return;
        const okPlanning = headerRef.current?.validatePlanning?.() ?? true;
        const okNumbers = tableRef.current?.validateNumbers?.() ?? true;
        if (!okPlanning || !okNumbers) return;
        const { rows, meta } = data;
        const isInvalidPlanning =
            !Number.isFinite(Number(meta?.year)) ||
            !Number.isFinite(Number(meta?.month)) ||
            Number(meta?.year) <= 0 ||
            Number(meta?.month) <= 0;
        if (isInvalidPlanning) {
            toastFail('Chọn Kỳ lập bảng giao.');
            return;
        }
        const hasInvalidNumber = rows.some(
            (r) => !(Number(r.weight) > 0)
        );
        if (hasInvalidNumber) {
            toastFail('Nhập Trọng số > 0 cho tất cả dòng.');
            return;
        }
        const items = rows.map((row) => ({
            item_id: Number(row.divisionItemId ?? row.itemId),
            kpi_plan_id: row.kpiPlanId ? Number(row.kpiPlanId) : null,
            assign_ratio: Number(row.weight) || 0,
            assign_amount: Number(row.target) || 0,
        }));
        const reqUpdate = {
            login: userInfo?.login,
            id: assignId,
            params: {
                items_data: items,
            },
        };
        try {
            const res = await updateDivisionAssignApi(reqUpdate);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Cập nhật bảng giao KPI thành công!');
                history.push(PATH_ROUTE.kpiBoardDepartmentHead);
            } else {
                toastFail('Cập nhật bảng giao KPI thất bại!');
            }
        } catch (e) {
            toastFail('Cập nhật bảng giao KPI thất bại!');
        }
    };

    const handleCancelBack = () => {
        history.push(PATH_ROUTE.kpiBoardDepartmentHead);
    };

    const handleEdit = () => {
        const q = new URLSearchParams(location.search);
        q.set('hook', 'edit');
        history.push(`${location.pathname}?${q.toString()}`);
    };

    // Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Bảng giao KPI đơn vị', path: PATH_ROUTE.kpiBoardDepartmentHead },
                { label: title },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, title]);

    return (
        <MainLayout>
            <Box className='create-personal-kpi'>
                <Header ref={headerRef} title={title} detailData={detailData} isDetail={isDetail} />
                <Typography
                    style={{
                        fontSize: 16,
                        fontWeight: 600,
                        color: '#151515',
                        marginBottom: '8px',
                    }}
                >
                    Khai báo bảng giao
                </Typography>

                <Box className='wrap-rounded'>
                    <DeclareDeliveryTable ref={tableRef} detailData={detailData} />

                    <Footer
                        onSaveDraft={handleSaveDraft}
                        onSubmit={handleSubmit}
                        onCancel={handleCancelBack}
                        onEdit={handleEdit}
                        hook={hook}
                        state={state}
                    />
                </Box>
            </Box>
        </MainLayout>
    );
}
