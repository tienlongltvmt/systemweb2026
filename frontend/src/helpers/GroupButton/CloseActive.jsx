import { Box, Button, Typography } from '@material-ui/core';
import React from 'react';
import closeActiveIcon from '@assets/icon/configuration/calendar-remove.svg';
import { styles } from './styles';
import ButtonActions from '@helpers/ButtonAction';

const CloseActiveButton = (props) => {

    const {iconCloseActive,onClick,title} = props
    return <Box>
        <Button style={styleButtonCloseActive}
            startIcon={<img src={closeActiveIcon} alt="create" />}
        >
            <Typography></Typography>
        </Button>
        <ButtonActions
        onClick={onClick}
        style={styles.buttonRemove}
        icon={iconCloseActive ? iconCloseActive : closeActiveIcon}
        title={title? title : 'Bỏ hiệu lực'} 
        titleStyles={styles.titleCloseActive}
      />
    </Box>;
};

export default CloseActiveButton;