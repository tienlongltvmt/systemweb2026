import React from 'react';
import { Box } from '@material-ui/core';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function ActionWorkReportList(props) {
    const { title, handAddNew, onOpenPlanReport } = props;

    return (
        <Box className='header-action'>
            <h2 className='block-title'>{title}</h2>

            <Box className='action-ctrl' style={{ display: 'flex', gap: 12 }}>
                {/* <ButtonContainer
                    onClick={onOpenPlanReport}
                    styleTitle={{ fontWeight: 500, fontSize: '16px', color: '#005FAF' }}
                    style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '50px',
                        padding: '10px 24px',
                        height: 'auto',
                        border: '1px solid #005FAF',
                    }}
                    title='Báo cáo kế hoạch'
                /> */}
                <ButtonContainer
                    onClick={handAddNew}
                    styleTitle={{ fontWeight: 500, fontSize: '16px', color: '#fff' }}
                    style={{
                        backgroundColor: '#005FAF',
                        borderRadius: '50px',
                        padding: '10px 24px',
                        height: 'auto',
                    }}
                    title='Thêm mới'
                />
            </Box>
        </Box>
    );
}
