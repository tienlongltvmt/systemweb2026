import React from 'react';
import { Box } from '@material-ui/core';
import TypographySystem from '@newCommon/Typography';
import BoxStatus from '@helpers/BoxStatus';

export default function Header({ title, status }) {
    return (
        <Box className='page-title'>
            <TypographySystem variant="h1" tag="h1">
                {title}
            </TypographySystem>
            {status && (
                <Box style={{ marginTop: '12px', display: 'flex', gap: 16 }}>
                    <BoxStatus status={status} />
                </Box>
            )}
        </Box>
    );
}