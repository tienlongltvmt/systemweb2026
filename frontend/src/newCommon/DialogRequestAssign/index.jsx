import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Box
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import Button from '../Button';
import useStyles from './styles';

/**
 * CommonDialog Component
 * 
 * @param {Object} props
 * @param {boolean} props.open - Trạng thái mở/đóng dialog
 * @param {Function} props.onClose - Callback khi đóng dialog
 * @param {string} props.title - Tiêu đề dialog
 * @param {string} props.message - Nội dung chính của dialog
 * @param {React.ReactNode} props.icon - Icon hiển thị (có thể là MUI Icon hoặc custom icon)
 * @param {string} props.iconColor - Màu của icon
 * @param {string} props.maxWidth - Kích thước tối đa của dialog (xs, sm, md, lg, xl)
 * @param {string} props.contentPadding - Padding của content
 * @param {string} props.actionsPadding - Padding của actions
 * @param {Object} props.primaryButton - Cấu hình nút chính
 * @param {Object} props.secondaryButton - Cấu hình nút phụ
 * @param {boolean} props.reverseActions - Đảo vị trí nút (primary nằm bên trái, secondary bên phải)
 * @param {boolean} props.showCloseButton - Hiển thị nút đóng
 * @param {boolean} props.disableBackdropClick - Vô hiệu hóa click backdrop để đóng
 * @param {boolean} props.disableEscapeKeyDown - Vô hiệu hóa phím ESC để đóng
 * @param {React.ReactNode} props.children - Nội dung tùy chỉnh thay thế message
 * @param {string} props.appendStyle - CSS class bổ sung
 * @param {string} props.appendDialogContentStyle - CSS class bổ sung cho dialogContent
 * @param {string} props.appendPaperStyle - CSS class bổ sung cho paper
 * @param {string} props.nameDialog - Tên dialog
 * @param {string} props.paddingTitle - Padding của title
 * @param {Object} props.titleStyle - Style động cho dialog-title
 */
const DialogRequestAssign = ({
  open = false,
  onClose,
  title = 'Thông báo',
  message,
  icon,
  iconColor = '#ffa726',
  maxWidth,
  contentPadding = '10px 24px 16px 24px',
  actionsPadding = '0',
  nameDialog = '',
  paddingTitle = '',
  titleStyle = {},
  primaryButton,
  secondaryButton,
  reverseActions = false,   // ✅ thêm prop mới
  showCloseButton = true,
  disableBackdropClick = false,
  disableEscapeKeyDown = false,
  children,
  appendStyle,
  appendDialogContentStyle,
  appendPaperStyle,
}) => {
  const classes = useStyles();

  const handleClose = (event, reason) => {
    if (reason === 'backdropClick' && disableBackdropClick) {
      return;
    }
    if (reason === 'escapeKeyDown' && disableEscapeKeyDown) {
      return;
    }
    onClose?.();
  };

  const handlePrimaryClick = () => {
    primaryButton?.onClick?.();
  };

  const handleSecondaryClick = () => {
    secondaryButton?.onClick?.();
  };

  // Mapping variant từ Material-UI sang Button component
  const mapVariant = (variant) => {
    switch (variant) {
      case 'contained':
        return 'fill';
      case 'outlined':
        return 'outline';
      case 'outline':
        return 'outline';
      case 'text':
        return 'text';
      default:
        return 'fill';
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth}
      disableBackdropClick={disableBackdropClick}
      disableEscapeKeyDown={disableEscapeKeyDown}
      className={`${classes.dialogRoot} ${appendStyle || ''}`}
      classes={{
        paper: `${classes.dialogPaper} ${appendPaperStyle || ''} ${
          maxWidth === 'xs' ? classes.dialogPaperXs :
          maxWidth === 'sm' ? classes.dialogPaperSm :
          maxWidth === 'sm2' ? classes.dialogPaperSm2 :
          maxWidth === 'md' ? classes.dialogPaperMd :
          maxWidth === 'lg' ? classes.dialogPaperLg :
          maxWidth === 'xl' ? classes.dialogPaperXl :
          classes.dialogPaperAuto
        }`
      }}
    >
      <DialogTitle
        className={classes.dialogTitle}
        style={{ padding: paddingTitle ? paddingTitle : '13.4px 24px' }}
      >
        <p className={classes.nameDialog}>{nameDialog}</p>
        {showCloseButton && (
          <IconButton
            aria-label="close"
            onClick={handleClose}
            className={classes.closeButton}
          >
            <CloseIcon style={{ color: '#929BA6' }} />
          </IconButton>
        )}
      </DialogTitle>

      <DialogContent
        className={`${classes.dialogContent} ${appendDialogContentStyle || ''}`}
        style={{ padding: contentPadding }}
      >
        <Box className={classes.iconContainer}>
          {icon && <img src={icon} alt="" />}
          {title && (
            <Typography className="dialog-title" style={titleStyle}>
              {title}
            </Typography>
          )}
        </Box>

        {children ? (
          children
        ) : (
          <Box className={classes.messageContainer}>
            <Typography className="dialog-title" style={titleStyle}>
              {title}
            </Typography>
            {message && (
              <Typography className="dialog-message">{message}</Typography>
            )}
          </Box>
        )}
      </DialogContent>

      {(primaryButton || secondaryButton) && (
        <DialogActions
          className={classes.dialogActions}
          style={{ padding: actionsPadding }}
        >
          {reverseActions ? (
            <>
              {primaryButton && (
                <Button
                  width={primaryButton.width || '120px'}
                  height={primaryButton.height || '48px'}
                  size={primaryButton.size || 'xlarge'}
                  variant={mapVariant(primaryButton.variant)}
                  onClick={handlePrimaryClick}
                  disabled={primaryButton.disabled}
                >
                  {primaryButton.text}
                </Button>
              )}
              {secondaryButton && (
                <Button
                  width={secondaryButton.width || '120px'}
                  height={secondaryButton.height || '48px'}
                  size={secondaryButton.size || 'xlarge'}
                  variant={mapVariant(secondaryButton.variant)}
                  onClick={handleSecondaryClick}
                  disabled={secondaryButton.disabled}
                >
                  {secondaryButton.text}
                </Button>
              )}
            </>
          ) : (
            <>
              {secondaryButton && (
                <Button
                  width={secondaryButton.width || '120px'}
                  height={secondaryButton.height || '48px'}
                  size={secondaryButton.size || 'xlarge'}
                  variant={mapVariant(secondaryButton.variant)}
                  onClick={handleSecondaryClick}
                  disabled={secondaryButton.disabled}
                >
                  {secondaryButton.text}
                </Button>
              )}
              {primaryButton && (
                <Button
                  width={primaryButton.width || '120px'}
                  height={primaryButton.height || '48px'}
                  size={primaryButton.size || 'xlarge'}
                  variant={mapVariant(primaryButton.variant)}
                  onClick={handlePrimaryClick}
                  disabled={primaryButton.disabled}
                >
                  {primaryButton.text}
                </Button>
              )}
            </>
          )}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default DialogRequestAssign;
