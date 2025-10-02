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

export default function FilterVersions(props) {
    const { dataTargetSubmenu, componentType } = props;
    const {
        formState: { errors },
        handleSubmit,
        setValue,
        getValues,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const cloneData = useSelector((state) => state?.targetList?.cloneData);

    useEffect(() => {
        if (cloneData || detailData || targetObjectCaseAdd || dataTargetSubmenu) {
            if (componentType === COMPONENT_TYPE.COPPY) {
                setValue('target', cloneData?.year);
                setValue('oldVersion', cloneData?.version);
                setValue('cloneVersion', componentType === COMPONENT_TYPE.COPPY ? cloneData?.version : '');
            }
            if ([COMPONENT_TYPE.DETAIL, COMPONENT_TYPE.EDIT].includes(componentType)) {
                 setValue('target', detailData?.year);
                setValue('oldVersion', detailData?.version);
            }
            if (componentType === COMPONENT_TYPE.CREATE) {
                 setValue('target', targetObjectCaseAdd?.year);
                setValue('oldVersion', targetObjectCaseAdd?.version);
            }
            if (componentType === COMPONENT_TYPE.TARGET_SUBMENU) {
                 setValue('target', dataTargetSubmenu?.year);
                setValue('oldVersion', dataTargetSubmenu?.version);
            }
        }
    }, [cloneData, detailData, targetObjectCaseAdd, dataTargetSubmenu]);

    return (
        <Box className='filter-versions'>
            <Box className='wrapper-filter'>
                {/* <Box display={'flex'} flexDirection={'column'} style={{ gap: 2 }}>
                    <Typography style={{ color: '#151515' }}>Năm kế hoạch</Typography>
                    <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 500 }}>
                        {localCloneData?.year}
                    </Typography>
                </Box> */}
                <DatePickerHelper
                        title='Năm kế hoạch'
                        control={control}
                        name='target'
                        error=''
                        disabled={true}
                        FormatDateConfig='YYYY'
                        labelMarginBottom={8}
                        defaultValue={new Date(getValues('target'), 0, 1)}
                        onlyYearPicker
                        isShowIcon={true}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: '8px',
                            paddingLeft: '12px',
                        }}
                        styleTitle={{
                            fontWeight: 500,
                            color: '#151515',
                            lineHeight: 1.5,
                        }}
                    />

                 <TextFieldDefault
                    title='Version sao chép'
                    control={control}
                    name='cloneVersion'
                    defaultValue={getValues('cloneVersion')}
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
                    title='Mã version'
                    control={control}
                    name='oldVersion'
                    defaultValue={getValues('oldVersion')}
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
                    error={''}
                    disabled
                />
            </Box>

            {/* <Box className='wrapper-filter'>
                    <DatePickerHelper
                        title='Năm kế hoạch'
                        control={control}
                        name='planningYear'
                        error=''
                        disabled={disabled}
                        FormatDateConfig='YYYY'
                        labelMarginBottom={8}
                        defaultValue={new Date(currentYear, 0, 1)}
                        onlyYearPicker
                        handleChangeDate={handlePlanningYearChange}
                        isShowIcon={true}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: '8px',
                            paddingLeft: '12px',
                        }}
                        styleTitle={{
                            fontWeight: 500,
                            color: '#151515',
                            lineHeight: 1.5,
                        }}
                    />

                    <SelectFieldSearch
                        name='oldVersion'
                        error=''
                        control={control}
                        label='Version cũ'
                        placeholder='Chọn version'
                        isDisable={disabled}
                        value={oldVersion}
                        setValue={handleOldVersionChange}
                        dataOption={[]}
                        labelMarginBottom={8}
                    />

                    <InputSearchComponent
                        name='codeVersion'
                        error=''
                        control={control}
                        title='Mã version'
                        value={codeVersion}
                        setValue={setCodeVersion}
                        dataOption={[]}
                        labelMarginBottom={8}
                        disabled
                        require
                        showSearchIcon={false}
                    />
                </Box> */}
        </Box>
    );
}
