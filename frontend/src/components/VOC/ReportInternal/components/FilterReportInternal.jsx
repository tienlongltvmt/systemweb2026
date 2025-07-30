import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import PreiodSelection from '@components/VOC/GroupAssessment/CreateGroupAssessment/PreiodSelection';
import { Box, Grid } from '@material-ui/core';
import { t } from 'i18next';
import React from 'react';
import SelectGroupAssessment from './SelectGroupAssessment';
import { get } from 'lodash';

export const categoriesReport = [
    { id: 'internal', value: 'internal', label: 'danh_gia_noi_bo' },
    { id: 'cross', value: 'cross', label: 'danh_gia_cheo' },
    { id: 'all', value: 'all', label: 'danh_gia_tong' },
];

const FilterReportInternal = (props) => {
    const { control, watch, setValue, getValues, formState } = props;

    React.useEffect(() => {
        const subscription = watch((value, { name }) => {
            if (name === 'assessment_type' && !value?.assessment_type) {
                setValue(name, categoriesReport[0]);
            }
        });
        return () => subscription.unsubscribe();
    }, [watch]);

    console.log(formState.errors, 'formState.errors');
    return (
        <Box>
            <Grid
                container
                style={{
                    flexWrap: 'wrap',
                    display: 'flex',
                    gap: 12,
                }}
            >
                <Box width={220}>
                    <SelectFieldSearch
                        name='assessment_type'
                        error=''
                        label={t('loai_bao_cao')}
                        placeholder={t('loai_bao_cao')}
                        dataOption={categoriesReport}
                        control={control}
                        value={watch('assessment_type')}
                    />
                </Box>
                <Box width={220}>
                    <PreiodSelection
                        require={false}
                        control={control}
                        value={getValues('period_id')}
                        errors={get(formState.errors, 'period_id', '')}
                    />
                </Box>
                <Box width={220}>
                    <PreiodSelection
                        name='compare_period_id'
                        label={t('ky_danh_gia_truoc')}
                        placeholder={t('ky_danh_gia_truoc')}
                        require={false}
                        control={control}
                        value={getValues('compare_period_id')}
                        errors={get(formState.errors, 'compare_period_id', '')}
                    />
                </Box>
                {watch('period_id') && (
                    <Box width={220}>
                        <SelectGroupAssessment period={watch('period_id')} control={control} />
                    </Box>
                )}
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 150,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title={t('tim_kiem')}
                        type='submit'
                    />
                </Box>
            </Grid>
        </Box>
    );
};

export default FilterReportInternal;
