import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';
const styleBoxStatus = {
    borderRadius: '20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px 8px',
    height: 25,
    fontSize: '14px',
    lineHeight: '16px',
    background: 'rgba(160, 160, 160, 0.16)',
};
export default makeStyles((theme) => ({
    root: {
        marginBottom: 64,
        height: 'calc(100vh - 128px)',
        padding: '16px 0',
    },
    footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 16px',
        paddingLeft: 288,
        height: 60,
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    main: {
        display: 'flex',
        // flexDirection:'column',
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    titleName: {
        color: '#000000',
        fontSize: 14,
        fontWeight: 400,
        marginBottom: 8,
    },
    headerSearchTitle: {
        fontSize: 20,
        fontWeight: '400',
        color: colors?.black,
        marginBottom: 8,
    },
    boxSelect: {
        '& .MuiFormControlLabel-label': { color: '#343434 !important' },
    },
}));
