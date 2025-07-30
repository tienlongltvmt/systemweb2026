import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectOptionFilters from '@components/Jobs/ListRequestCheck/SelectOptionFilters';
import { Box, Grid } from '@material-ui/core';
import { commonFormDataApi } from '@services/apis/common';
import { t } from 'i18next';
import React, { memo, useState } from 'react';

const Action = (props) => {
    const { getValues, setError } = props;
    const [exporting, setExporting] = useState(false);
    const handleClick = () => {};
    const onExport = async () => {
        const { period_id, compare_period_id } = getValues();
        if (!compare_period_id || !period_id) {
            !compare_period_id &&
                setError('compare_period_id', { message: 'chon_ky_danh_gia_truoc' });
            !period_id && setError('period_id', { message: 'chon_ky_danh_gia' });
            return;
        }

        // data submit
        const data = new FormData();
        period_id &&
            data.append(
                'params',
                JSON.stringify({
                    filter_conditions: {
                        period_id: period_id?.id,
                        compare_period_id: compare_period_id?.id,
                    },
                })
            );

        setExporting(true);
        const res = await commonFormDataApi({
            data,
            key: 'download/voc.assessment.ranking',
            method: 'export_assessment_comparison',
        });
        if (res) {
            const url = window.URL.createObjectURL(new Blob([res.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.setAttribute('download', `${t('bao_cao_danh_gia')}.xlsx`); //or any other extension
            document.body.appendChild(link);
            link.click();
        }
        setExporting(false);
    };
    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
                <ButtonContainer
                    onClick={onExport}
                    style={{
                        backgroundColor: 'rgb(247, 194, 69)',
                        width: 150,
                        color: 'rgb(255, 255, 255)',
                        fontWeight: 500,
                        fontSize: '14px',
                    }}
                    title={t('xuat_file_excel')}
                    isLoading={exporting}
                />
            </Box>
            <Box>
                <Grid>
                    <SelectOptionFilters {...props}>
                        <ButtonOutLine
                            onClick={handleClick}
                            style={{ fontWeight: 500, fontSize: '14px' }}
                            title={t('hien_thi_cot')}
                        />
                    </SelectOptionFilters>
                </Grid>
            </Box>
        </Box>
    );
};

export default memo(Action);
