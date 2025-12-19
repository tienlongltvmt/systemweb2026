import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 65px',
        paddingLeft: 370,
        // height: 60,
        padding: '28px 0px',
        paddingRight: 24,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
        // borderTop: '1px solid #e3e3e3',
    },
    checkboxFooter: {
        display: 'flex',
        gap: 9,
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    boxTextFiled: {
        '& .MuiTextField-root': {
            display: 'flex',
            alignItems: 'center',
            border: 'none',
            borderBottom: '1px solid gray',
            borderRadius: 0,
            background: '#F7F8FD',
            boxShadow: 'inset 0px -1px 0px rgb(0 0 0 / 25%)',
        },
    },
    filedAttributes: {
        display: 'flex',
        width: '100%',
    },
    listInfomationAttributes: {
        display: 'flex',
        flexWrap: 'wrap',
    },
    disabled: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: 'rgba(0, 0, 0, 0.38) !important',
        },
    },

    "@media ((max-width:768px) and (min-width: 426px))": { 
        footer: {
        zIndex: 100,
        position: 'fixed',
        width: '100%',
        bottom: 0,
        left: 0,
        padding: '18px 65px',
        paddingLeft: '129px !important',
        height: 60,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    },
    checkedCustom: {
        '& .MuiTypography-body1': {
            fontSize: 14,
            fontWeight: 400,
            color: '#000000',
        },
    },
}));
