import { MenuItem, Popover, Typography } from '@material-ui/core';
import * as React from 'react';
import { memo } from 'react';
import { compose } from 'redux';
import useStyles from './styles';

function PopoverComponent(props) {
    const {
        handleClosePopover, dataPopover, handlePopover, stylePopover, propsPopover, anchorElAdd,
    } = props;

    const classes = useStyles();
    return (
        <Popover
            id={anchorElAdd ? 'alo' : undefined}
            open={!!anchorElAdd}
            anchorEl={anchorElAdd}
            onClose={handleClosePopover}
            anchorOrigin={{
                vertical: 'center',
                horizontal: 'left',
            }}
            transformOrigin={{
                vertical: 'center',
                horizontal: 'right',
            }}
            elevation={0}
            style={stylePopover}
            // className={classes.container}
            {...propsPopover}
        >
            {/* {dataPopover && dataPopover.map((item) => (
                <MenuItem
                    style={{ justifyContent: 'flex-end', minWidth: 100 }}
                    key={item.id}
                    onClick={handlePopover ? handlePopover(item) : null}
                    className={stylePopover}
                >
                    <Typography>{item.name}</Typography>
                </MenuItem>
            ))} */}
        </Popover>
    );
}

export default compose(
    memo,
)(PopoverComponent);
