import React from 'react';
import {
    Dialog, DialogTitle as MuiDialogTitle, DialogActions,DialogContent ,
    Button, Typography , IconButton
} from '@material-ui/core';
import { withStyles } from '@material-ui/styles';
import { Close as CloseIcon } from '@material-ui/icons';

import useStyles from './styles';

const DialogTitle = (props) => {
    const { title, classes, onClose, ...other } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography className={classes.titleStyle}>{title}</Typography>
            {onClose ? (
                <IconButton aria-label="close" className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
};

const DialogCustom = (props) => {
    const {visibleDialog,closeDialog, dialogTitle,openRating, children,hiddenActions} = props;
    const classes = useStyles();
  
    return (
        <Dialog
            onClose={closeDialog}
            aria-labelledby="customized-dialog-title"
            open={visibleDialog}
            fullWidth
        >
            <DialogTitle id="customized-dialog-title"
                onClose={closeDialog} title={dialogTitle}
                classes={classes}
            />
            <DialogContent>
                {children} 
            </DialogContent>
            {   !hiddenActions&&
            <DialogActions className={classes.containerActions}>
                <Button autoFocus onClick={closeDialog}
                    className={classes.buttonExit}>
                    <Typography className={classes?.txtExit}>Thoát</Typography>
                </Button>
            </DialogActions>
            }
        </Dialog>
    );
};
export default DialogCustom;
