import React from 'react';
import { Box } from '@material-ui/core';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function ActionPerformanceList(props) {
    const { title, handAddNew } = props;
    return (
        <Box className='header-action'>
            <h2 className='block-title'>{title}</h2>

            <Box className='action-ctrl'>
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
