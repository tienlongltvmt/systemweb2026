import React from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@material-ui/core';
import ImpactComponent from '@newCommon/ImpactComponent';

const SideBarSchedule = ({ dataDetail }) => {
    const { t } = useTranslation();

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
            <Box style={{ marginTop: '20px' }}>
                <Typography style={{ fontWeight: 400, fontSize: '14x', color: '#64768B' }}>
                    {t('phan_loai_thong_tin')}
                </Typography>
                <ImpactComponent
                    type={dataDetail?.default_impact}
                    password={dataDetail?.request_password}
                    isShowPasswordArea={false}
                />
            </Box>
            {dataDetail?.attributes?.length > 0 && (
                <hr style={{ height: 1, color: '#E5E5E5', marginLeft: 0, width: '100%', marginTop: '20px', marginBottom: '20px' }} />
            )}
            {dataDetail?.attributes?.map((item) => (
                <Box key={item?.id} style={{ marginTop: '20px' }}>
                    <Typography style={{ fontWeight: 400, fontSize: '14px', color: '#64768B' }}>
                        {item?.name}:
                    </Typography>
                    <Typography style={{ fontWeight: 400, fontSize: '14px', color: '#151515', marginTop: '8px' }}>
                        {item?.attribute_value?.name}
                    </Typography>
                </Box>
            ))}
        </Box>
    );
};

export default SideBarSchedule;
