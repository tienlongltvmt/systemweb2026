import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import useStyles from './styles';
import PropTypes from 'prop-types';
import { CircularProgress, IconButton } from '@material-ui/core';
import { Close as CloseIcon } from '@material-ui/icons';

export default function DiaLogHelper(props) {
  const classes = useStyles();
  const {
    title,
    visible,
    content,
    closed,
    submit,
    footer,
    width,
    children,
    height,
    style,
    loadingNode,
    loading,
    className,
    styleCustom,
    handleSubmit,
    onClickSave,
    ...rest
  } = props;
  return (
    <Modal open={visible} onClose={closed} className={className}>
       <form  
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(onClickSave)}
                onKeyPress={(e)=>{
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
      <Box
        className={classes.rootPopup}
        style={{ width: width, minHeight: height }}
      >
        {loading === true ? (
          <Box
          style={styleCustom ? styleCustom :styleDefault}
          >
            <CircularProgress style={{ zIndex: 10000 }} />
            <Typography>
              Đang xử lý dữ liệu vui lòng đợi trong giây lát...
            </Typography>
            {loadingNode}
          </Box>
        ) : (
          <>
            {children}
            <IconButton aria-label="close" className={classes.closeButton} onClick={closed}>
                    <CloseIcon />
            </IconButton>
            <p className={classes.titlePopup}>{title}</p>
            {content}
            {footer}
          </>
        )}
      </Box>
      </form>
    </Modal>
  );
}

DiaLogHelper.propTypes = {
  styleCustom:PropTypes.object,
  title: PropTypes.string,
  visible: PropTypes.bool,
  closed: PropTypes.func,
  submit: PropTypes.func,
  children: PropTypes.node || PropTypes.string,
  loadingNode: PropTypes.node || PropTypes.string,
  footer: PropTypes.node,
  widthElement: PropTypes.string | PropTypes.number,
  content: PropTypes.node || PropTypes.string,
  handleSubmit:PropTypes.func,
  onClickSave:PropTypes.func
};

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
