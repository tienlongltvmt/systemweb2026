import React from 'react';
import { Box } from '@material-ui/core';
const TabElementCustom = ({ valueTab, index, children }) => {
    const isHidden = valueTab !== index ? 'none' : '';
    return <Box style={{ display: isHidden }}>{children}</Box>;
};

export default TabElementCustom;
