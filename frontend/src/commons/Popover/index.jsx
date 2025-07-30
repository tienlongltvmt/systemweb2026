import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Popover from '@material-ui/core/Popover';
import Typography from '@material-ui/core/Typography';
import Button from '@material-ui/core/Button';

const useStyles = makeStyles((theme) => ({
    typography: {
        padding: theme.spacing(2),
    },
    popover: {
        marginTop: 5,
        '&::before': {
            content: '',
            position: 'absolute',
            top: '-20px',
            right: '5px',
            borderBottom: '10px solid black',
            borderRight: '10px solid transparent',
            borderLeft: '10px solid transparent',
            borderTop: '10px solid transparent',
            zIndex: 10
        }
    }
}));

export default function SimplePopover(props) {
    const classes = useStyles();
    const { id, open, children, anchorEl, setAnchorEl } = props;

    const handleClose = () => {
        setAnchorEl(null);
    };

    return (
        <div>
            {children}
            <Popover
                className={classes.popover}
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
            >
                <Typography className={classes.typography}>The content of the Popover.</Typography>
            </Popover>
        </div>
    );
}