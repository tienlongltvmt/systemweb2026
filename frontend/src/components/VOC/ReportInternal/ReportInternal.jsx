import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { toastFail, toastNoti } from '@commons/utils';
import { useHandleColumnTable } from '@hook/useHandleColumnTable';
import { yupResolver } from '@hookform/resolvers/yup';
import { commonApi } from '@services/apis/common';
import { t } from 'i18next';
import React, { useEffect, useReducer, useState } from 'react';
import { useForm } from 'react-hook-form';
import Action from './components/Action';
import { cols } from './components/cols';
import FilterReportInternal, { categoriesReport } from './components/FilterReportInternal';
import ToolBarHeadTable from './components/ToolBarHeadTable';
import validate from './validate';

const ReportInternal = () => {
    const methods = useForm({ resolver: yupResolver(validate) });
    const [dataSource, setDataSource] = useState([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useReducer((prev, aft) => ({ ...prev, ...aft }), {
        page: 1,
        limit: 20,
        total: 0,
    });

    const { columns, activeCols, setActiveCols } = useHandleColumnTable(cols);

    const onSearch = () => {
        if (pagination.page !== 1) {
            setPagination({ page: 1 });
            getDataReport(pagination.limit, 1);
            return;
        }
        getDataReport();
    };

    const prepareData = () => {
        const { assessment_type, compare_period_id, gr_ranking_id, period_id } = methods.getValues();
        return {
            assessment_type: assessment_type?.value || 'internal',
            gr_ranking_id: gr_ranking_id?.id || undefined,
            assessment_period_id: period_id?.id || undefined,
            compare_period_id: compare_period_id?.id || undefined,
        };
    };
    const getDataReport = async (limit, page) => {
        setLoading(true);
        const data = prepareData();
        const payload = {
            data: {
                params: {
                    limit: limit ?? pagination.limit,
                    page: page ?? pagination.page,
                    filter_conditions: {
                        ...data,
                    },
                },
            },
            key: 'voc.assessment.ranking',
            method: 'get_report_internal_assessment_ranking',
        };

        const res = await commonApi(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource(res?.data?.result?.DATA?.records || []);
            setPagination({ total: res?.data?.result?.DATA?.total_records || 0 });
        } else {
            toastFail(res?.data?.result?.MESSAGE);
        }
        setLoading(false);
    };

    const onChangePagination = ({ limit, page }) => {
        const { compare_period_id, assessment_period_id } = prepareData();

        if (!compare_period_id || !assessment_period_id) {
            !compare_period_id &&
                methods.setError('compare_period_id', { message: 'chon_ky_danh_gia_truoc' });
            !assessment_period_id && methods.setError('period_id', { message: 'chon_ky_danh_gia' });
            return;
        }
        setPagination({ limit, page });
        getDataReport(limit, page);
    };

    useEffect(() => {
        // getDataReport();
        methods.setValue('assessment_type', categoriesReport[0]);
    }, []);

    return (
        <PageComponent
            showHeader
            headerTitle={t('tong_hop_bao_cao_danh_gia')}
            showFilter
            filter={<FilterReportInternal {...methods} />}
            showGroupButtonAction
            groupButtonAction={
                <Action
                    filterOptions={cols}
                    setChecked={setActiveCols}
                    checked={activeCols}
                    {...methods}
                />
            }
            showFooter
            footer={<CustomizePagination {...pagination} onChange={onChangePagination} />}
            onClickSave={onSearch}
            handleSubmit={methods?.handleSubmit}
        >
            <CustomizedTable
                columns={columns}
                isLoading={loading}
                dataSource={dataSource}
                isHasCheckbox={false}
                defaultCollapse={true}
                customToolBar={<ToolBarHeadTable {...methods} />}
            />
        </PageComponent>
    );
};

export default ReportInternal;
