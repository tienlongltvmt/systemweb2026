import React, {} from 'react';
import { Box } from "@material-ui/core";
import TypographySystem from '@newCommon/Typography';

export default function Header({title}) {
    return (
        <Box className='page-title'>
            <TypographySystem variant="h1" tag="h1">
                {title}
            </TypographySystem>
        </Box>
    )
}