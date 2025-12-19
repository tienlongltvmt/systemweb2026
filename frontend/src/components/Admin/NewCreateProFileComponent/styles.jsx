import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';
import FONT_CONST from '@constants/fontSize';
const styleBoxStatus = {
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '6px 12px',
    fontSize: '14px',
    lineHeight: '1.5',
    background: 'rgba(160, 160, 160, 0.16)',
};
export default makeStyles((theme) => ({
    rootTitle: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: '12px',
    },
    rootTitleEdit: {
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        marginBottom: 12
    },
    rootStatus: {
        display: 'flex',
        alignItems: 'center',
        gap: 24,
    },
    rootStatusEdit: {
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        marginBottom: 12
    },
    headingStatus: {
        color: '#FFFFFF',
        ...styleBoxStatus,
    },
    headingNameRequest: {
        color: '#151515',
        fontSize: '16px',
        fontWeight: 400,
        lineHeight: '1.5',
    },
    heading: {
        fontWeight: 600,
        color: '#000000',
        fontSize: 24,
        width: 'fit-content',
        maxWidth: '751px',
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
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0px -2px 16px rgba(141, 141, 147, 0.1)',
        background: '#ffffff',
    },
    checkboxFooter: {
        display: 'flex',
        gap: 9,
        '& .MuiFormControlLabel-root': {
          marginLeft: 85
        }
    },
    groupButton: {
        display: 'flex',
        gap: 16,
        alignItems: 'center',
    },
    boxMargin: {
        '& .MuiTextField-root': {
            display: 'flex',
            alignItems: 'center',
            borderRadius: 10,
            background: '#FFFFFF',
            border: '1px solid #D8D8D8',
            height: 36,
            '& .MuiInputBase-root': {
                height: 36,
            },
            '&::placeholder': {
                fontWeight: 400,
                fontSize: 14,
                lineHeight: '16px',
                color: '#646464',
            },
        },
    },
    btnAdd: {
        border: '1px solid #007FFF',
        boxSizing: 'border-box',
        borderRadius: '4px',
        height: 36,
        width: 120,

        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',

        fontSize: '14px',
        lineHeight: '16px',
        textAlign: 'center',
        color: '#007FFF',
    },
    divBtn: {
        display: 'flex',
        gap: 16,
    },
    divNoData: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        lineHeight: '22px',
        color: '#000',
        fontWeight: 'bold',
    },
    '@media(max-width:500px)': {
        rootTitle: {
            flexDirection: 'column',
            alignItems: 'unset',
            justifyContent: 'unset',
            '& .MuiBox-root': {
                width: '100% !important',
                justifyContent: 'unset',
            },
            '& .MuiGrid-root': {
                justifyContent: 'start !important',
            },
        },
    },
    wrapElm: {
        display: 'flex',
        gap: '12px',
    },
    wLeft: {
        flex: '1',
    },
    wRight: {
        width: '325px',
        alignSelf: 'end',
    },
    eLine: {
        display: 'block',
        width: '1px',
        height: '16px',
        background: '#E3E3E3',
    },
    wrapLollower: {
        display: 'flex',
        alignItems: 'center',
        gap: '11px',
    },
    wrapAvatar: {},
    textFollower: {
        fontSize: '14px',
        lineHeight: '1.5',
        color: '#151515',
    },
}));
