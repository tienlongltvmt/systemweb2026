import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';

export default makeStyles((theme) => ({
  root: {
    marginTop: 16,
    display: 'flex',
    flexDirection: 'column',
    gap: 13,
  },
  boxContainerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    paddingBottom: 20,
    borderBottom: `1px solid ${colors.otherBorderC1}`,
  },
  containerItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  titleItem: {
    flexBasis: '45%',
    fontWeight: 400,
    fontSize: '14px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.brandThirdC900,
  },
  valueItem: {
    flexBasis: '55%',
    fontWeight: 400,
    fontSize: '16px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.systemBlack,
  },
  gridContainer: {
    background: colors.white,
    padding: 16,
    borderRadius: 16,
    marginTop: 16
  },
  totalBudget: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    margin: '8px 0'
  },
  totalBudgetTitle: {
    fontWeight: 500,
    fontSize: '16px',
    lineHeight: '150%',
    letterSpacing: '0px',
    color: colors.systemBlack,
  },
  totalBudgetValue: {
    fontWeight: 600,
    fontSize: '24px',
    lineHeight: '120%',
    letterSpacing: '0px',
    color: colors.systemBlack,
  },
  totalBudgetFinalValue: {
    fontWeight: 600,
    fontSize: 24,
    lineHeight: '120%',
    color: colors.systemBlack
  }
}));
