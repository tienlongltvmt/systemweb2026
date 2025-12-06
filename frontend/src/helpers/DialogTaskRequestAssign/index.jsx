/**
 */

import {
    Box, Dialog,
    DialogActions, DialogContent,
    DialogTitle, Divider, IconButton, Typography, Paper, CircularProgress
} from '@material-ui/core';
import { withStyles } from '@material-ui/core/styles';
import CloseIcon from '@material-ui/icons/Close';
import * as React from 'react';
import Draggable from 'react-draggable';
import { compose } from 'redux';
import styles from './styles';
import clsx from 'clsx';
import Button from '@newCommon/Button';

const stylePopListFile = {
    title: {
      fontSize: 14,
      lineHeight: '16px',
      width: '100%',
    },
    dialogTitle: {
        padding: 8,
    },
    wrapperTitle: {
        backgroundColor: 'white',
        borderRadiusTopRight: 20,
        borderRadiusTopLeft: 20,
    },
    wrapperContent: {
      paddingTop: 12
    }
  
  }
const PaperComponent = (props) => {

    return (
        <Draggable
            handle="#draggable-dialog-title"
            cancel={'[class*="MuiDialogContent-root"]'}
        >
            <Paper {...props}/>
        </Draggable>
    );
};
function DialogTaskRequestAssign(props) {
    const {
        classes, openDialog, onCloseDialog, handleSubmit, onClickSave,actionBottom,
        reset, dialogTitle, children, isDialogSize,actionExit, closeDialog,actionOnlySave,onClickAdd,
        onClickLeft,bottomLeftTitle,bottomRightTitle, componentChild, noDialogHeader,getStatisticalDetail,onClickRight,
        isDisableSubmit, isDraggable, actionWithoutSubmit,handleRating,styleButtonLeft,styleButtonRight,styleReRating,
        rating,titleReRating,height,width,loading,loadingNode,styleCustom,handleClearData, type, hidebutton, titleCancel, styleCancel, isPopUpRating, maxWidth, hideOverFlowY, onBackdropClick,
    } = props;
    
    const handleCloseDialog = () => {
        onCloseDialog();
        // reset();
        handleClearData && handleClearData();
    };
    
    const defaultWidthHeight = {minWidth:width,minHeight:height}
    return (
        <Dialog
            maxWidth={isDialogSize ? 'xs' : 'xl'}
            // aria-labelledby="dialogAdd"
            open={openDialog}
            onBackdropClick={onBackdropClick || handleCloseDialog}
            className={isDialogSize ? classes.boxDialogS : classes.boxDialog}
            scroll='paper'
            PaperComponent={PaperComponent}
            aria-labelledby="scroll-dialog-title"
            aria-describedby="scroll-dialog-description"
            sx={{
                '& .MuiPaper-root': {
                    maxWidth: maxWidth ? maxWidth : ''
                },
                '& form': {
                  overflowY: 'auto'
                }
            }}
            PaperProps={{
                style: {
                    overflow: hideOverFlowY ? 'hidden' : 'visible',
                },
            }}
        >
            {
                loading ? <>
                 <Box
                style={styleCustom ? {...styleCustom,...defaultWidthHeight } : {...styleDefault,...defaultWidthHeight}}
                >
                    <CircularProgress style={{ zIndex: 10000 }} />
                    <Typography>
                    Đang xử lý dữ liệu vui lòng đợi trong giây lát...
                    </Typography>
                    {loadingNode}
                </Box>
                </>:
                <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e)=>{
                    if (e.key === 'Enter') e.preventDefault();
                }}
                style={defaultWidthHeight}
                className={classes.scrollCtrl}
            >
                <DialogTitle 
                    id='draggable-dialog-title' 
                    style={type==='file' ? stylePopListFile?.wrapperTitle : { cursor: 'move'}}
                >
                    { !noDialogHeader ? (
                        <Box display="flex" 
                        className={classes.dialogTitle} 
                        style={type==='file' ? stylePopListFile?.dialogTitle : {}} 
                        >
                            <Box 
                            className={classes.title} 
                            style={type==='file' ? stylePopListFile?.title : {}}
                            >
                              {dialogTitle}
                            </Box>
                        </Box>
                    ) : null}
                </DialogTitle>
                {!noDialogHeader && (
                    <Box className={classes.closeBox} onClick={handleCloseDialog}>
                        <IconButton  className={classes.dialogButtonClose}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                )}
                {/* <Divider className={classes.dividerLine} /> */}
                { componentChild }
                <DialogContent 
                  style={type==='file' ? stylePopListFile?.wrapperContent : {}} 
                >
                    {children}
                </DialogContent>
                <DialogActions className={clsx(classes.dialogActionStyle, 
                    { [classes.dialogActionRatingStyle]: isPopUpRating})}>
                    { actionExit &&
                        ( <Button
                            onClick={onCloseDialog}
                            className={classes.submit}
                        >
                            <Box  className={classes.actionNotice}>
                                Thoát
                            </Box>
                        </Button>)
                    }
                    {
                        actionBottom && ( 
                            <Box>
                                { !hidebutton &&
                                <Button
                                    onClick={onClickLeft}
                                    className={classes.cancel}
                                    style={styleButtonLeft}
                                >
                                    <Box className={classes.actionNotice}>
                                        {bottomLeftTitle}
                                    </Box>
                                </Button>
                                }
                                {
                                  <Button
                                    variant='outline'
                                    onClick={handleRating ? handleRating : handleCloseDialog}
                                    className={classes.cancel}
                                    style={styleReRating}
                                >
                                    <Box className={classes.actionNotice}>
                                        {titleReRating}
                                    </Box>
                                </Button>
                                }
                                <Button
                                    type={!onClickRight ? 'submit' : 'button'}
                                    onClickRight={onClickRight ? onClickRight : null}
                                    className={classes.submitActionBottom}
                                    disabled={isDisableSubmit}
                                    style={styleButtonRight}
                                >
                                    <Box  className={classes.actionNotice}>
                                        {bottomRightTitle}
                                    </Box>
                                </Button>
                            </Box>
                        )
                    }
                    { actionOnlySave &&
                        ( <Button
                            type='submit'
                            className={[
                                classes.submit,
                                isDisableSubmit && classes.disableButton
                            ]}
                            disabled={isDisableSubmit}
                        >
                            <Box  className={classes.actionNotice}>
                                {bottomRightTitle}
                            </Box>
                        </Button>)
                    }
                    {
                        actionWithoutSubmit && ( 
                            <Box>
                                <Button
                                    onClick={onClickLeft}
                                    className={classes.submitActionBottom}
                                >
                                    <Box className={classes.actionNotice}>
                                        {bottomLeftTitle}
                                    </Box>
                                </Button>
                                <Button
                                    className={classes.cancel}
                                    onClick={onCloseDialog}
                                >
                                    <Box  className={classes.actionNotice}>
                                        {bottomRightTitle}
                                    </Box>
                                </Button>
                            </Box>
                        )
                    }
                </DialogActions>
            </form>
            }
            
        </Dialog>
    );
}
export default compose(
    withStyles(styles),
)(React.memo(DialogTaskRequestAssign));


const styleDefault = 
{
  display: 'flex',
  justifyContent: 'center',
  width: '100%',
  height: 200,
  alignItems: 'center',
  flexDirection: 'column',
  gap: '24px',
}
