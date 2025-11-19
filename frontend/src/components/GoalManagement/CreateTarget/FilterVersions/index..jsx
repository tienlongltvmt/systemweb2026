import React, { useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { useSelector } from 'react-redux';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { TextFieldDefault } from '@helpers/index';
import { convertDataListDescription, convertDataListDescriptionYear, convertDataListDetail } from '@constants/shared';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';

export default function FilterVersions(props) {
    const { dataTargetSubmenu, componentType, objectiveData, departmentInfo } = props;
    const {
        formState: { errors },
        handleSubmit,
        setValue,
        getValues,
        control,
        watch,
    } = useForm({
        resolver: yupResolver({}),
    });

    const detailData = useSelector((state) => state?.targetList?.detailData);
    const year = watch('target');

    useEffect(() => {
        if ( detailData || dataTargetSubmenu) {
            if (componentType === COMPONENT_TYPE.TARGET_SUBMENU) {
                setValue('target', dataTargetSubmenu?.year);
                setValue('oldVersion', dataTargetSubmenu?.version);
            }
            
            // Set Phiên bản sao chép từ old_version_id
            if (detailData?.old_version_id?.version) {
                setValue('cloneVersion', detailData.old_version_id.version);
            }
            
            // Set Mã phiên bản
            if (detailData?.version) {
                setValue('oldVersion', detailData.version);
            }
            
            setValue('target', detailData?.year);
        }
    }, [detailData, dataTargetSubmenu]);

    // Set giá trị cho Kỳ năm và Đơn vị từ objectiveData hoặc detailData
    useEffect(() => {
        const sourceData = objectiveData || detailData;
        
        if (sourceData) {
            // Set Mã phiên bản từ objectiveData hoặc detailData
            if (sourceData.version) {
                setValue('oldVersion', sourceData.version);
            }
            
            // Set Phiên bản sao chép - CHỈ từ detailData.old_version_id.version
            if (detailData?.old_version_id?.version) {
                setValue('cloneVersion', detailData.old_version_id.version);
            } else {
                setValue('cloneVersion', ''); // Để trống nếu không có
            }
            
            // Set Kỳ năm - chỉ pick field cần thiết
            if (detailData?.yearly_period_id && typeof detailData.yearly_period_id === 'object') {
                const termObj = {
                    id: detailData.yearly_period_id.id,
                    value: detailData.yearly_period_id.id,
                    label: detailData.yearly_period_id.description || detailData.yearly_period_id.code || detailData.yearly_period_id.year,
                };
                setValue('term', termObj);
            } else if (sourceData.yearly_period_id) {
                // Ưu tiên lấy description theo thứ tự:
                // 1. departmentInfo.yearly_period_description (từ popup chọn kỳ năm)
                // 2. detailData.yearly_period_id.description (từ API)
                // 3. Fallback: sourceData.year, detailData.year, hoặc "Kỳ {ID}"
                let yearLabel;
                if (departmentInfo?.yearly_period_description) {
                    yearLabel = departmentInfo.yearly_period_description;
                } else if (detailData?.yearly_period_id && typeof detailData.yearly_period_id === 'object') {
                    yearLabel = detailData.yearly_period_id.description || detailData.yearly_period_id.code || detailData.yearly_period_id.year;
                } else {
                    yearLabel = sourceData.yearly_period_name 
                        || sourceData.year 
                        || detailData?.year 
                        || `${sourceData.yearly_period_id}`;
                }
                
                const termValue = { 
                    id: sourceData.yearly_period_id,
                    value: sourceData.yearly_period_id,
                    label: yearLabel,
                };
                setValue('term', termValue);
            }
            
            // Set Đơn vị - chỉ pick field cần thiết theo format [code] - name
            if (sourceData.department_id) {
                let unitValue;
                if (typeof sourceData.department_id === 'object') {
                    // Nếu department_id là object, tạo label từ code và name
                    const deptCode = sourceData.department_id.code || '';
                    const deptName = sourceData.department_id.name || '';
                    const label = deptCode && deptName 
                        ? `[${deptCode}] - ${deptName}`
                        : sourceData.department_id.label || deptName || deptCode || `ID: ${sourceData.department_id.id}`;
                    
                    unitValue = {
                        id: sourceData.department_id.id,
                        value: sourceData.department_id.id,
                        label: label,
                    };
                } else {
                    // Nếu department_id là number/string, tạo label từ department_code và department_name
                    unitValue = { 
                        id: sourceData.department_id,
                        value: sourceData.department_id,
                        label: sourceData.department_code && sourceData.department_name 
                            ? `[${sourceData.department_code}] - ${sourceData.department_name}`
                            : sourceData.department_name || sourceData.department_code || `ID: ${sourceData.department_id}`,
                    };
                }
                setValue('unit', unitValue);
            }
        }
    }, [objectiveData, detailData]);

    return (
        <Box className='filter-versions'>
            <Box className='wrapper-filter'>
                <SelectWithPagination
                    name='term'
                    control={control}
                    label='Kỳ năm'
                    isDisable={true}
                    labelMarginBottom={8}
                    value={watch('term') || null}
                    apiConfig={{
                        key: 'kpi.masterdata.yearly.period',
                        method: 'get_list',
                        transformData: (response) => {
                            const records = response?.data?.result?.DATA.records || [];
                            return convertDataListDescriptionYear(records);
                        },
                        buildParams: (page, limit, search) => ({
                            limit: limit,
                            page: page,
                            filter_conditions: {
                                keyword: search ? search : ''
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                    }}
                />

                <TextFieldDefault
                    title='Phiên bản sao chép'
                    control={control}
                    name='cloneVersion'
                    value={watch('cloneVersion') || ''}
                    labelMarginBottom={8}
                    customTitleStyle={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                    }}
                    textFieldStyle={{
                        border: '1px solid #E3E3E3',
                        borderRadius: 8,
                        padding: '0px 12px',
                    }}
                    titleWrapperStyle={{ marginBottom: 8 }}
                    disabled
                />

                <TextFieldDefault
                    title='Mã phiên bản'
                    control={control}
                    name='oldVersion'
                    value={watch('oldVersion') || objectiveData?.version || ''}
                    labelMarginBottom={8}
                    customTitleStyle={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                    }}
                    textFieldStyle={{
                        border: '1px solid #E3E3E3',
                        borderRadius: 8,
                        padding: '0px 12px',
                    }}
                    titleWrapperStyle={{ marginBottom: 8 }}
                    disabled
                />
                <SelectWithPagination
                    name='unit'
                    control={control}
                    label='Đơn vị'
                    placeholder='Tất cả'
                    labelMarginBottom={8}
                    isDisable={true}
                    value={watch('unit') || null}
                    filter_conditions={{
                        hierarchy: true,
                    }}
                    apiConfig={{
                        key: 'hr.department',
                        method: 'get_contact_department_list',
                        transformData: (response) => {
                            const { data = {} } = response;
                            const dataDepartment = data?.result?.DATA?.records || [];
                            return convertDataListDetail(dataDepartment);
                        },
                        buildParams: (page, limit, search) => ({
                            limit,
                            page,
                            filter_conditions : {
                                keyword: search ? search : '',
                                org_level: 3
                            }
                        }),
                        errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                    }}
                />
            </Box>
        </Box>
    );
}
