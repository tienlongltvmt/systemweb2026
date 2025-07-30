import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import closeActiveIcon from '@assets/icon/configuration/calendar-remove.svg';
import { styles } from './styles';

const styleButtonCloseActive = {
    background: '#CC3D3D',
    fontSize: '14px',
    lineHeight: '17px',
    fontFamily: 'Helvetica Neue',
    color: '#FFFFFF',
    width: '100%',
    height: 36,
    padding: 10,
    display: 'flex',
    justifyContent: 'center',
    alignsItem: 'center',
    border: 'none',
    outline: 'none',
    borderRadius: '4px',
    gap: '8px',
};
const CloseActiveButton = () => {
    return <Box>
        <Button style={styleButtonCloseActive}
            startIcon={<img src={closeActiveIcon} alt="create" />}
        >
            <Typography>Bỏ hiệu lực</Typography>
        </Button>
    </Box>;
};

export default CloseActiveButton;