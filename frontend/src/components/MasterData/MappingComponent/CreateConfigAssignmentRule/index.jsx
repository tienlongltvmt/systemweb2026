import React, { useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Box, Typography } from '@material-ui/core';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import MainLayout from '@commons/MainLayout';
import GeneralInformation from './GeneralInformation';
import AdditionalInformation from './AdditionalInformation';
import Footer from './Footer';
import useCreateAssignmentRule from './useCreateAssignmentRule';
import { toastSuccess, toastFail } from '@commons/utils';
import './index.scss';

export default function CreateConfigAssignmentRule() {
    const dispatch = useDispatch();
    // State để disable nút lưu khi đang gửi
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Định mức - Quy tắc giao việc', path: PATH_ROUTE.mapping },
                { label: 'Khai báo', path: PATH_ROUTE.createMapping },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const generalRef = useRef(null);
    const additionalRef = useRef(null);

    // Import logic thêm mới (nếu cần validate, truyền validate schema vào hook)
    const createRule = useCreateAssignmentRule();

    // Hàm xử lý lưu
    const handleSaveForm = async () => {
        if (saving) return;
        setSaving(true);
        try {
            // Lấy dữ liệu từ 2 form con
            const generalValues = generalRef.current?.getValues?.() || {};
            const additionalValues = additionalRef.current?.getValues?.() || {};
            console.log(generalValues, additionalValues, {
                type_id: generalValues?.functionTask?.id,
                category_id: [generalValues?.workType?.id],
                assignment_code_id: generalValues?.codeTask,
                department_id: generalValues?.unit?.id,
                sla_normal: +additionalValues?.performanceRating || 0,
                sla_emergency: +additionalValues?.timeLimit || 0,
                attribute_ids: generalValues?.attribute_ids || [],
                attribute_value_ids: generalValues?.attribute_value_ids || [],
                admin: false, // hoặc lấy từ UI nếu có
            });
            return;
            // Gom dữ liệu đúng format API
            const param = {
                login: createRule?.userInfo?.login || '',
                params: {
                    values: {
                        type_id: generalValues?.functionTask?.id,
                        category_id: [generalValues?.workType?.id],
                        assignment_code_id: generalValues?.codeTask,
                        department_id: generalValues?.unit?.id,
                        sla_normal: +additionalValues?.performanceRating || 0,
                        sla_emergency: +additionalValues?.timeLimit || 0,
                        attribute_ids: generalValues?.attribute_ids || [],
                        attribute_value_ids: generalValues?.attribute_value_ids || [],
                        admin: false, // hoặc lấy từ UI nếu có
                    },
                },
            };

            // type_id: topic?.id,
            // category_id: [typeWork?.id],
            // assignment_code_id: code?.id,
            // department_id: unit?.id,
            // sla_normal: +slaNormal,
            // sla_emergency: +slaUrgent,
            // attribute_ids: listPropertys.map(val => val?.propertyName?.id),
            // attribute_value_ids: listPropertys.flatMap(val =>
            //     Array.isArray(val?.propertyValue)
            //         ? val.propertyValue.map(v => v.id)
            //         : []
            // ),
            // admin: isAdmin

            // Gọi API tạo mới
            await createRule.handleAction(
                (res) => {
                    toastSuccess('Tạo mới quy tắc giao việc thành công!');
                },
                (err) => {
                    toastFail('Đã có lỗi xảy ra khi tạo mới quy tắc giao việc');
                }
            )({ ...param });
        } catch (e) {
            toastFail('Đã có lỗi xảy ra khi tạo mới quy tắc giao việc');
        } finally {
            setSaving(false);
        }
    };

    return (
        <MainLayout>
            <Typography
                component={'h1'}
                style={{
                    color: '#151515',
                    fontWeight: 600,
                    fontSize: '24px',
                    marginBottom: 40,
                }}
            >
                Khai báo Định mức - Quy tắc giao việc
            </Typography>

            <Box className='layout-ctrl'>
                <GeneralInformation ref={generalRef} />
                <AdditionalInformation ref={additionalRef} />
            </Box>

            <Footer handleSave={handleSaveForm} saving={saving} />
        </MainLayout>
    );
}
