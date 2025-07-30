import { Box, Grid, Typography } from '@material-ui/core';
import React from 'react';
import { useTranslation } from 'react-i18next';

const InfoDetailView = (props) => {
    const { dataEdit } = props;
    const { t } = useTranslation();
    const showNameCode = (item) => {
        return item?.label;
    };
    const showNameCodeDepartment = (data = []) => {
        if (data?.length <= 0) return '';
        return data?.map((i) => showNameCode(i)).join(', ');
    };
    return (
        <Box>
            <Grid container spacing={1}>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>{t('ten_lop')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {dataEdit?.name || ''}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>{t('loai_lop')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {showNameCode(dataEdit?.category_type) || ''}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>{t('ky_danh_gia')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {showNameCode(dataEdit?.period_id) || ''}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>{t('cap_don_vi')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {dataEdit?.org_level || ''}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>{t('don_vi')}:</Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {showNameCodeDepartment(dataEdit?.org_department_ids)}
                        </Typography>
                    </Box>
                </Grid>
                <Grid item md={6} xs={12}>
                    <Box style={{ display: 'flex' }}>
                        <Typography style={{ flexBasis: '40%' }}>
                            {t('so_thang_hoat_dong')}:
                        </Typography>
                        <Typography style={{ fontWeight: 500, flexBasis: '60%' }}>
                            {dataEdit?.active_month
                                ? `${dataEdit?.active_month} ${t('thang')}`
                                : `0 ${t('thang')}`}{' '}
                        </Typography>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default InfoDetailView;
