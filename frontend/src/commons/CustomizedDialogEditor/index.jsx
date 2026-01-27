import React from 'react';
import { withStyles } from '@material-ui/core/styles';
import Dialog from '@material-ui/core/Dialog';
import MuiDialogTitle from '@material-ui/core/DialogTitle';
import MuiDialogContent from '@material-ui/core/DialogContent';
import MuiDialogActions from '@material-ui/core/DialogActions';
import IconButton from '@material-ui/core/IconButton';
import CloseIcon from '@material-ui/icons/Close';
import Typography from '@material-ui/core/Typography';
import useStyles from './styles';
import { Box, Paper } from '@material-ui/core';

import Draggable from 'react-draggable';

function PaperComponent(props) {
    return (
        <Draggable handle='#draggable-dialog-title' cancel={'[class*="MuiDialogContent-root"]'}>
            <Paper {...props} />
        </Draggable>
    );
}

const styles = (theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(2),
        background: '#F5F5F5',
    },
    closeButton: {
        position: 'absolute',
        right: theme.spacing(1),
        top: theme.spacing(1),
        color: theme.palette.grey[500],
    },
    '@media(max-width:900px)': {
        closeButton: {
            display: 'none',
        },
    },
});

const DialogTitle = withStyles(styles)((props) => {
    const { children, classes, onClose, ...other } = props;
    return (
        <MuiDialogTitle disableTypography className={classes.root} {...other}>
            <Typography
                variant='h6'
                style={{
                    fontSize: 20,
                    color: '#343434',
                    fontWeight: 'bold',
                    lineHeight: '32px',
                }}
            >
                {children}
            </Typography>
            {onClose ? (
                <IconButton aria-label='close' className={classes.closeButton} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            ) : null}
        </MuiDialogTitle>
    );
});

const DialogContent = withStyles((theme) => ({
    root: {
        padding: theme.spacing(2),
        '& >  div': {
            justifyContent: 'flex-start !important',
        },
        maxHeight: '80vh',
        overflowX: 'hidden',
    },
}))(MuiDialogContent);

const DialogActions = withStyles((theme) => ({
    root: {
        margin: 0,
        padding: theme.spacing(1),
    },
}))(MuiDialogActions);

export default function CustomizedDialogEditor(props) {
    const {
        open,
        setOpen,
        title,
        content,
        action,
        handleSubmit,
        onClickSave,
        closeDialog,
        TransitionComponent,
        maxWidth = 'md',
    } = props;
    const classes = useStyles();
    const handleClose = () => {
        setOpen && setOpen(false);
        closeDialog && closeDialog();
    };

    return (
        <Dialog
            classes={{ paperScrollPaper: classes.paperScrollPaper }}
            onClose={handleClose}
            aria-labelledby='draggable-dialog-title'
            open={open}
            maxWidth={maxWidth}
            fullWidth
            PaperComponent={PaperComponent}
            TransitionComponent={TransitionComponent}
        >
            <DialogTitle
                onClose={handleClose}
                style={{ cursor: 'move' }}
                id='draggable-dialog-title'
            >
                {title}
            </DialogTitle>
            <DialogContent>{content}</DialogContent>
            <DialogActions>{action}</DialogActions>
        </Dialog>
    );
}
