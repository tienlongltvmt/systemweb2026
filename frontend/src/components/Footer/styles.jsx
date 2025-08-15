import { colors } from '@constants/colors';
import { fade, makeStyles, Theme } from '@material-ui/core/styles';
export default makeStyles((theme) => ({
    footer: {
        width: '100%',
        height: 100,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: `1px solid ${colors.brandMainC200}`,
        backgroundColor: colors.white
    },
    footerListIcon: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 14
    },
    footerText: {
      fontSize: 16,
      fontWeight: 400,
      color: colors.systemBlack,
      lineHeight: '150%'
    },
    footerTextLink: {
      color: colors.brandSecondC1000,
    }
}));
