import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@material-ui/core';
import ImpactComponent from './impactComponent';

const SideBarSchedule = ({ dataDetail }) => {
    const { t } = useTranslation();
    console.log('dataDetail, ', dataDetail);

    return (
        <Box className=''>
            <Typography
                style={{
                    fontWeight: 600,
                    fontSize: '20px',
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#151515',
                }}
            >
                {t('thong_tin_bo_sung_cms')}
            </Typography>
            <Box style={{ marginTop: '23px' }}>
                <Typography style={{ fontWeight: 400, fontSize: '14x', color: '#64768B' }}>
                    {t('phan_loai_thong_tin')}
                </Typography>
                <ImpactComponent type='3' password='khanh ne' />
            </Box>
        </Box>
    );
};

export default SideBarSchedule;
