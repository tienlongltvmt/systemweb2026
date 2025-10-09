import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
  root: {
    '& .MuiPaper-root': {
      borderBottomLeftRadius: '16px !important',
      borderBottomRightRadius: '16px !important',
      borderTopLeftRadius: '16px !important',
      borderTopRightRadius: '16px !important',
      padding: '16px',
      backgroundColor: '#F8F8F8',
      boxShadow: 'unset'
    },
    '& .MuiButtonBase-root': {
      minHeight: 'unset',
      padding: 0
    },
    '& .MuiButtonBase-root.Mui-expanded': {
      minHeight: 'unset',
      padding: 0
    },
    '& .MuiAccordionSummary-content': {
      margin: 0,
      padding: 0
    },
    '& .MuiAccordionSummary-content.Mui-expanded': {
      minHeight: 'unset !important',
      padding: 0,
      margin: 0
    },
    '& .MuiAccordionSummary-content .MuiTypography-root': {
      fontSize: '16px',
      fontWeight: '400',
      color: colors.systemBlack,
      lineHeight: '150%',
    },
    '& .MuiAccordionDetails-root': {
      padding: 0
    }
  }
}));