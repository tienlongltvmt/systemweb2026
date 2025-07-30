import React, { useState } from 'react';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { Box } from '@material-ui/core';
import { useTranslation } from 'react-i18next';

const style = {
    fontDamily: 'Roboto',
    fontWeight: 600,
    fontSize: 14,
    lineHeight: '20px',
    borderRadius: 8,
    height: 36,
};

const ActionButtonReportRating = (props) => {
    const { handExportExcell, handleViewReport, isLoadingView, isLoadingExport } = props;
    const { t } = useTranslation();

    return (
        <Box style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ButtonContainer
                onClick={handleViewReport}
                isLoading={isLoadingView}
                style={{
                    ...style,
                    width: 'fit-content',
                    backgroundColor: '#D8D8D8',
                    color: '#343434',
                }}
                title={t('xem_bao_cao')}
            ></ButtonContainer>
            <ButtonContainer
                isLoading={isLoadingExport}
                onClick={handExportExcell}
                style={{
                    ...style,

                    width: 'fit-content',

                    backgroundColor: '#007FFF',
                    color: '#343434',
                }}
                title={t('xuat_excel')}
            ></ButtonContainer>
        </Box>
    );
};

export default ActionButtonReportRating;
