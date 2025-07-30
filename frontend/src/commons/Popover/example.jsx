import React from 'react';
import CustomizedPopper from '@commons/Popover';
import ButtonContainer from '@commons/Button/ButtonContainer';

const ExamplePopover = props => {
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (

        <CustomizedPopper id={id} open={open} anchorEl={anchorEl} setAnchorEl={setAnchorEl} >
            <ButtonContainer title='fhahfhf' onClick={handleClick}></ButtonContainer>
        </CustomizedPopper >
    );
}; 
export default ExamplePopover;