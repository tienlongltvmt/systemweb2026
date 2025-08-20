import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

const useStyles = makeStyles((theme) => ({
  breadcrumbContainer: {
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px',
    padding: '12px 0',
  },
  breadcrumbItem: {
    fontSize: '16px',
    fontWeight: 500,
    lineHeight: '150%',
    color: colors.brandMainC1000_2,
  },
  activeItem: {
    color: colors.brandSecondC1000,
  },
  separator: {
    color: colors.darkGray,
    fontSize: '14px',
    fontWeight: 400,
    margin: '0 4px',
  },
  '@media (max-width: 1024px)': {
    breadcrumbContainer: {
      display: 'none',
    },
  }
}));

export default useStyles;
