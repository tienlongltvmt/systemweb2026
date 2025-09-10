import { colors } from '@constants/colors';
import { makeStyles } from '@material-ui/styles';

export default makeStyles((theme) => ({
  dialogPaper: {
    boxShadow: '0px 12px 60px 0px #0000001A',
    overflow: 'hidden',
    '&.MuiDialog-paper': {
      borderRadius: '20px',
      width: '100%',
      margin: '16px',
      animation: '$dialogSlideIn 0.3s ease-out'
    },
    '& .dialog-title': {
      fontWeight: 600,
      fontSize: '24px !important',
      lineHeight: '120%',
      minHeight: '24px',
      letterSpacing: '0px',
      color: `${colors.systemBlack} !important`,
      margin: '4px 0 !important'
    },
  },
  dialogPaperXs: {
    '&.MuiDialog-paper': {
      maxWidth: '375px'
    }
  },
  dialogPaperSm: {
    '&.MuiDialog-paper': {
      maxWidth: '500px'
    }
  },
  dialogPaperMd: {
    '&.MuiDialog-paper': {
      maxWidth: '650px'
    }
  },
  dialogPaperLg: {
    '&.MuiDialog-paper': {
      maxWidth: '900px'
    }
  },
  dialogPaperXl: {
    '&.MuiDialog-paper': {
      maxWidth: '1200px'
    }
  },
  dialogPaperAuto: {
    '&.MuiDialog-paper': {
      maxWidth: 'fit-content'
    }
  },
  dialogTitle: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    '& .MuiTypography-root': {
      fontSize: '18px',
      fontWeight: 600,
      color: '#1a1a1a'
    },
    '&:hover': {
      cursor: 'pointer',
      color: '#1a1a1a'
    }
  },
  dialogContent: {
    padding: '0 0 16px 0 !important',
    '& .MuiTypography-root': {
      fontSize: '14px',
      color: '#666',
      lineHeight: 1.5
    }
  },
  dialogActions: {
    padding: '16px 0 28px 0 !important',
    gap: '12px',
    justifyContent: 'center !important'
  },
  iconContainer: {
    display: 'flex',
    alignItems: 'center',
    flexDirection: 'column',
    justifyContent: 'center',
    '& .dialog-icon': {
      fontSize: '48px',
      color: 'var(--icon-color, #ffa726)',
      filter: 'drop-shadow(0 2px 8px rgba(255, 167, 38, 0.3))'
    }
  },
  messageContainer: {
    textAlign: 'center',
    '& .dialog-message': {
      fontSize: '14px',
      color: '#666',
      lineHeight: 1.5
    }
  },
  closeButton: {
    padding: '0 !important',
    '& svg': {
      width: 30,
      height: 30
    }
  },
  // Animation
  '@keyframes dialogSlideIn': {
    from: {
      opacity: 0,
      transform: 'scale(0.9) translateY(-20px)'
    },
    to: {
      opacity: 1,
      transform: 'scale(1) translateY(0)'
    }
  },
  dialogRoot: {
    '& .MuiDialog-paper': {
      animation: '$dialogSlideIn 0.3s ease-out'
    }
  },
  nameDialog: {
    fontWeight: 600,
    fontSize: '24px',
    lineHeight: '120%',
    letterSpacing: '0px',
    color: colors.systemBlack
    
  },
  // Responsive
  '@media (max-width: 600px)': {
    dialogPaper: {
      '&.MuiDialog-paper': {
        margin: '16px',
        maxWidth: 'calc(100vw - 32px) !important'
      }
    }
  }
}));
